import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getChallengeSession } from "@/lib/challenge-auth";

export async function POST(request: Request) {
  const session = await getChallengeSession();
  if (!session) {
    return NextResponse.json(
      { error: "يجب تسجيل الدخول عبر تيليغرام أولاً" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const matchId = Number(body.match_id);
    const predictedHome = Number(body.predicted_home);
    const predictedAway = Number(body.predicted_away);

    if (
      !matchId ||
      !Number.isInteger(predictedHome) ||
      !Number.isInteger(predictedAway) ||
      predictedHome < 0 ||
      predictedAway < 0 ||
      predictedHome > 30 ||
      predictedAway > 30
    ) {
      return NextResponse.json(
        { error: "يرجى إدخال أرقام صحيحة للتوقع" },
        { status: 400 }
      );
    }

    const matches = await sql`
      SELECT id, match_time, status
      FROM challenge_matches
      WHERE id = ${matchId}
      LIMIT 1
    `;

    if (matches.length === 0) {
      return NextResponse.json({ error: "المباراة غير موجودة" }, { status: 404 });
    }

    const match = matches[0];
    if (
      match.status !== "pending" ||
      new Date(match.match_time).getTime() <= Date.now()
    ) {
      return NextResponse.json(
        { error: "تم إغلاق التوقعات لهذه المباراة لأنها بدأت أو انتهت" },
        { status: 403 }
      );
    }

    const saved = await sql`
      INSERT INTO challenge_predictions (
        match_id,
        user_id,
        predicted_home,
        predicted_away,
        points_earned,
        updated_at
      )
      VALUES (${matchId}, ${session.userId}, ${predictedHome}, ${predictedAway}, 0, NOW())
      ON CONFLICT (match_id, user_id) DO UPDATE SET
        predicted_home = EXCLUDED.predicted_home,
        predicted_away = EXCLUDED.predicted_away,
        updated_at = NOW()
      RETURNING id, predicted_home, predicted_away, points_earned, updated_at
    `;

    return NextResponse.json({ success: true, prediction: saved[0] });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "فشل حفظ التوقع" },
      { status: 500 }
    );
  }
}
