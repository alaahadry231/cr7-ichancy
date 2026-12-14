import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET() {
  try {
    // جلب أقرب مباراة لم تبدأ بعد
    const matches = await sql`
      SELECT * FROM challenge_matches
      WHERE match_time > NOW()
      ORDER BY match_time ASC
      LIMIT 1
    `;

    if (matches.length === 0) {
      return NextResponse.json({ match: null });
    }

    return NextResponse.json({ match: matches[0] });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}