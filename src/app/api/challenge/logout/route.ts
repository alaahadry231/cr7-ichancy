import { NextResponse } from "next/server";
import { CHALLENGE_COOKIE_NAME } from "@/lib/challenge-auth";

export async function POST() {
  const response = NextResponse.json({ success: true });
  response.cookies.delete(CHALLENGE_COOKIE_NAME);
  return response;
}
