import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const { matchId, homeTeam, awayTeam } = await request.json();

    await sql`
      INSERT INTO analysis_clicks (match_id, home_team, away_team)
      VALUES (${matchId}, ${homeTeam}, ${awayTeam})
    `;

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}