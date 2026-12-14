import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const { sportscoreId, homeTeam, awayTeam, competition, matchTime } = await request.json();

    if (!sportscoreId || !homeTeam || !awayTeam || !matchTime) {
      return NextResponse.json({ error: "missing_fields" }, { status: 400 });
    }

    // التحقق: هل المباراة مضافة أصلاً؟
    const existing = await sql`
      SELECT id FROM challenge_matches WHERE sportscore_id = ${sportscoreId}
    `;

    if (existing.length > 0) {
      return NextResponse.json({ error: "already_added" }, { status: 400 });
    }

    // إضافة المباراة
    await sql`
      INSERT INTO challenge_matches (sportscore_id, home_team, away_team, competition, match_time)
      VALUES (${sportscoreId}, ${homeTeam}, ${awayTeam}, ${competition || null}, ${matchTime})
    `;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("ADD CHALLENGE MATCH ERROR:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}