import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getChallengeSession } from "@/lib/challenge-auth";

export async function GET() {
  try {
    const session = await getChallengeSession();
    if (!session) {
      return NextResponse.json({ user: null });
    }

    const users = await sql`
      SELECT id, telegram_id, username, first_name, photo_url
      FROM challenge_users
      WHERE id = ${session.userId}
      LIMIT 1
    `;

    if (users.length === 0) {
      return NextResponse.json({ user: null });
    }

    return NextResponse.json({ user: users[0] });
  } catch {
    return NextResponse.json({ user: null });
  }
}
