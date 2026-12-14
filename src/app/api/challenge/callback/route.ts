import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { SignJWT } from "jose";
import { cookies } from "next/headers";

const secretKey = process.env.JWT_SECRET;
const key = new TextEncoder().encode(secretKey);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");

  const cookieStore = await cookies();
  const storedState = cookieStore.get("challenge_oidc_state")?.value;
  const codeVerifier = cookieStore.get("challenge_oidc_verifier")?.value;

  // 1. التحقق من state
  if (!state || !storedState || state !== storedState) {
    return NextResponse.redirect(new URL("/weekly-challenge?error=invalid_state", request.url));
  }

  if (!code || !codeVerifier) {
    return NextResponse.redirect(new URL("/weekly-challenge?error=missing_code", request.url));
  }

  try {
    // 2. تبادل الـ code بـ id_token
    const clientId = process.env.TELEGRAM_OIDC_CLIENT_ID!;
    const clientSecret = process.env.TELEGRAM_OIDC_CLIENT_SECRET!;
    const redirectUri = "https://cr7-ichancy.vercel.app/api/challenge/callback";

    const tokenRes = await fetch("https://oauth.telegram.org/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${btoa(`${clientId}:${clientSecret}`)}`,
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
        client_id: clientId,
        code_verifier: codeVerifier,
      }),
    });

    if (!tokenRes.ok) {
      console.error("TOKEN EXCHANGE ERROR:", await tokenRes.text());
      return NextResponse.redirect(new URL("/weekly-challenge?error=token_exchange_failed", request.url));
    }

    const tokenData = await tokenRes.json();
    const idToken = tokenData.id_token;

    // 3. فك تشفير id_token (بدون تحقق كامل، للتبسيط)
    // ملاحظة: للتحقق الكامل، لازم نتحقق من التوقيع باستخدام JWKS
    const payload = JSON.parse(Buffer.from(idToken.split(".")[1], "base64").toString());

    const telegramId = payload.id;
    const firstName = payload.name?.split(" ")[0] || "مستخدم";
    const lastName = payload.name?.split(" ").slice(1).join(" ") || null;
    const username = payload.preferred_username || null;
    const photoUrl = payload.picture || null;

    if (!telegramId) {
      return NextResponse.redirect(new URL("/weekly-challenge?error=no_telegram_id", request.url));
    }

    // 4. البحث عن المستخدم أو إنشاؤه
    let user = await sql`SELECT * FROM challenge_users WHERE telegram_id = ${telegramId}`;

    if (user.length === 0) {
      const newUser = await sql`
        INSERT INTO challenge_users (telegram_id, username, first_name, last_name, photo_url)
        VALUES (${telegramId}, ${username}, ${firstName}, ${lastName}, ${photoUrl})
        RETURNING *
      `;
      user = newUser;
    }

    // 5. إنشاء جلسة (JWT)
    const token = await new SignJWT({ userId: user[0].id, telegramId })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("30d")
      .sign(key);

    // 6. إرجاع المستخدم مع الجلسة
    const response = NextResponse.redirect(new URL("/weekly-challenge", request.url));
    response.cookies.set("challenge_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    // مسح كوكيز OIDC المؤقتة
    response.cookies.delete("challenge_oidc_state");
    response.cookies.delete("challenge_oidc_verifier");

    return response;
  } catch (error: any) {
    console.error("CALLBACK ERROR:", error);
    return NextResponse.redirect(new URL("/weekly-challenge?error=callback_failed", request.url));
  }
}