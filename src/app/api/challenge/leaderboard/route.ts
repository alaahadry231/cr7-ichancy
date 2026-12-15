import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getChallengeSession } from "@/lib/challenge-auth";

export async function GET() {
  try {
    const periods = await sql`
      SELECT id, title, start_date, end_date
      FROM challenge_periods
      WHERE is_active = TRUE
      ORDER BY id DESC
      LIMIT 1
    `;

    const activePeriod = periods[0] || null;
    if (!activePeriod) {
      return NextResponse.json({ activePeriod: null, leaderboard: [], myHistory: [] });
    }

    const leaderboard = await sql`
      SELECT
        u.id AS user_id,
        u.first_name,
        u.username,
        u.photo_url,
        COALESCE(SUM(p.points_earned), 0)::int AS total_points,
        COUNT(p.id)::int AS predictions_count,
        COUNT(*) FILTER (WHERE p.points_earned = 5)::int AS exact_hits
      FROM challenge_users u
      INNER JOIN challenge_predictions p ON p.user_id = u.id
      INNER JOIN challenge_matches m ON m.id = p.match_id
      WHERE m.period_id = ${activePeriod.id}
      GROUP BY u.id
      ORDER BY total_points DESC, exact_hits DESC, predictions_count DESC, u.id ASC
      LIMIT 50
    `;

    let myHistory: any[] = [];
    const session = await getChallengeSession();
    if (session) {
      myHistory = await sql`
        SELECT
          m.id AS match_id,
          m.home_team,
          m.away_team,
          m.home_score,
          m.away_score,
          m.status,
          m.match_time,
          p.predicted_home,
          p.predicted_away,
          p.points_earned
        FROM challenge_predictions p
        INNER JOIN challenge_matches m ON m.id = p.match_id
        WHERE m.period_id = ${activePeriod.id} AND p.user_id = ${session.userId}
        ORDER BY m.match_time DESC
        LIMIT 15
      `;
    }

    return NextResponse.json({
      activePeriod,
      leaderboard,
      myHistory,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "تعذر تحميل لوحة المتصدرين" },
      { status: 500 }
    );
  }
}
