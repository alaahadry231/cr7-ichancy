import { NextResponse } from "next/server";
import crypto from "crypto";

export async function GET() {
  const clientId = process.env.TELEGRAM_OIDC_CLIENT_ID;
  const redirectUri = "https://cr7-ichancy.vercel.app/api/challenge/callback";

  if (!clientId) {
    return NextResponse.json({ error: "OIDC not configured" }, { status: 500 });
  }

  // 1. توليد state عشوائي (للحماية من CSRF)
  const state = crypto.randomBytes(16).toString("hex");

  // 2. توليد PKCE code_verifier و code_challenge
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = crypto
    .createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");

  // 3. تخزين state و code_verifier في كوكيز مؤقتة (لازم نتحقق منهم في الـ callback)
  const response = NextResponse.redirect(
    `https://oauth.telegram.org/auth?` +
      `client_id=${clientId}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `response_type=code&` +
      `scope=openid%20profile&` +
      `state=${state}&` +
      `code_challenge=${codeChallenge}&` +
      `code_challenge_method=S256`
  );

  // تخزين state و code_verifier في كوكيز (HttpOnly)
  response.cookies.set("challenge_oidc_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600, // 10 دقائق
  });

  response.cookies.set("challenge_oidc_verifier", codeVerifier, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });

  return response;
}