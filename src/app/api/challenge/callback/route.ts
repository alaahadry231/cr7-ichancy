import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { sql } from "@/lib/db";
import { CHALLENGE_COOKIE_NAME, signChallengeSession } from "@/lib/challenge-auth";

const TELEGRAM_JWKS = createRemoteJWKSet(
  new URL("https://oauth.telegram.org/.well-known/jwks.json")
);

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = url.origin;
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const errorParam = url.searchParams.get("error");

  const failRedirect = (reason: string) =>
    NextResponse.redirect(`${origin}/weekly-challenge?auth_error=${encodeURIComponent(reason)}`);

  if (errorParam) {
    return failRedirect(errorParam);
  }

  if (!code || !state) {
    return failRedirect("missing_code_or_state");
  }

  const cookieStore = await cookies();
  const savedState = cookieStore.get("tg_oidc_state")?.value;
  const codeVerifier = cookieStore.get("tg_oidc_verifier")?.value;

  if (!savedState || savedState !== state || !codeVerifier) {
    return failRedirect("invalid_state");
  }

  const clientId = process.env.TELEGRAM_OIDC_CLIENT_ID;
  const clientSecret = process.env.TELEGRAM_OIDC_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return failRedirect("missing_oidc_env");
  }

  try {
    const redirectUri = `${origin}/api/challenge/callback`;

    const tokenRes = await fetch("https://oauth.telegram.org/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
        client_id: clientId,
        client_secret: clientSecret,
        code_verifier: codeVerifier,
      }),
    });

    if (!tokenRes.ok) {
      return failRedirect("token_exchange_failed");
    }

    const tokenData = await tokenRes.json();
    const idToken = tokenData.id_token;
    if (!idToken) {
      return failRedirect("missing_id_token");
    }

    const { payload } = await jwtVerify(idToken, TELEGRAM_JWKS, {
      audience: clientId,
    });

    const telegramIdRaw = payload.sub || payload.id;
    if (!telegramIdRaw) {
      return failRedirect("missing_telegram_id");
    }

    const telegramId = Number(telegramIdRaw);
    const firstName = String(payload.name || payload.first_name || "مستخدم تيليغرام");
    const username = payload.preferred_username
      ? String(payload.preferred_username)
      : payload.username
      ? String(payload.username)
      : null;
    const photoUrl = payload.picture ? String(payload.picture) : null;

    const users = await sql`
      INSERT INTO challenge_users (telegram_id, username, first_name, photo_url, updated_at)
      VALUES (${telegramId}, ${username}, ${firstName}, ${photoUrl}, NOW())
      ON CONFLICT (telegram_id) DO UPDATE SET
        username = EXCLUDED.username,
        first_name = EXCLUDED.first_name,
        photo_url = EXCLUDED.photo_url,
        updated_at = NOW()
      RETURNING id, telegram_id, username, first_name, photo_url
    `;

    const user = users[0];

    const sessionToken = await signChallengeSession({
      userId: Number(user.id),
      telegramId: String(user.telegram_id),
      firstName: String(user.first_name),
      username: user.username ? String(user.username) : null,
      photoUrl: user.photo_url ? String(user.photo_url) : null,
    });

    const response = NextResponse.redirect(`${origin}/weekly-challenge`);
    response.cookies.delete("tg_oidc_state");
    response.cookies.delete("tg_oidc_verifier");
    response.cookies.set(CHALLENGE_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 يوم
    });

    return response;
  } catch (err) {
    console.error("Telegram OIDC callback error:", err);
    return failRedirect("server_error");
  }
}
