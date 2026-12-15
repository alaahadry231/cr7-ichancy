import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const CHALLENGE_COOKIE_NAME = "challenge_session";

function getSecretKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is missing");
  }
  return new TextEncoder().encode(secret);
}

export interface ChallengeSessionPayload {
  userId: number;
  telegramId: string;
  firstName: string;
  username: string | null;
  photoUrl: string | null;
}

export async function signChallengeSession(payload: ChallengeSessionPayload): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getSecretKey());
}

export async function verifyChallengeSession(token: string): Promise<ChallengeSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: ["HS256"],
    });
    if (!payload.userId || !payload.telegramId) return null;
    return {
      userId: Number(payload.userId),
      telegramId: String(payload.telegramId),
      firstName: String(payload.firstName || "مستخدم"),
      username: payload.username ? String(payload.username) : null,
      photoUrl: payload.photoUrl ? String(payload.photoUrl) : null,
    };
  } catch {
    return null;
  }
}

export async function getChallengeSession(): Promise<ChallengeSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(CHALLENGE_COOKIE_NAME)?.value;
  if (!token) return null;
  return await verifyChallengeSession(token);
}
