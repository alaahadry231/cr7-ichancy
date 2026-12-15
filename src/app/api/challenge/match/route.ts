import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getChallengeSession } from "@/lib/challenge-auth";

export async function GET() {
  try {
    const periods = await sql`
      SELECT id, title, start_date, end_date, is_active
      FROM challenge_periods
      WHERE is_active = TRUE
      ORDER BY id DESC
      LIMIT 1
    `;

    const activePeriod = periods[0] || null;
    if (!activePeriod) {
      return NextResponse.json({
        activePeriod: null,
        match: null,
        myPrediction: null,
        isLocked: true,
      });
    }

    // الأولوية للمباراة القادمة/النشطة، وإذا انتهت كل مباريات الدورة نعرض آخر مباراة منتهية
    let matches = await sql`
      SELECT *
      FROM challenge_matches
      WHERE period_id = ${activePeriod.id} AND status = 'pending'
      ORDER BY match_time ASC
      LIMIT 1
    `;

    if (matches.length === 0) {
      matches = await sql`
        SELECT *
        FROM challenge_matches
        WHERE period_id = ${activePeriod.id}
        ORDER BY match_time DESC
        LIMIT 1
      `;
    }

    const match = matches[0] || null;
    if (!match) {
      return NextResponse.json({
        activePeriod,
        match: null,
        myPrediction: null,
        isLocked: true,
      });
    }

    const isLocked =
      match.status === "finished" ||
      new Date(match.match_time).getTime() <= Date.now();

    let myPrediction = null;
    const session = await getChallengeSession();
    if (session) {
      const preds = await sql`
        SELECT id, predicted_home, predicted_away, points_earned, updated_at
        FROM challenge_predictions
        WHERE match_id = ${match.id} AND user_id = ${session.userId}
        LIMIT 1
      `;
      myPrediction = preds[0] || null;
    }

    return NextResponse.json({
      activePeriod,
      match,
      myPrediction,
      isLocked,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "تعذر تحميل بيانات المباراة" },
      { status: 500 }
    );
  }
}
