import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getChallengeSession } from "@/lib/challenge-auth";

const LOCK_BEFORE_MS = 15 * 60 * 1000; // 15 دقيقة قبل المباراة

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
    const lockTimeMs = new Date(match.match_time).getTime() - LOCK_BEFORE_MS;

    if (match.status !== "pending" || Date.now() >= lockTimeMs) {
      return NextResponse.json(
        { error: "تم إغلاق التوقعات (يُغلق التوقع قبل انطلاق المباراة بـ 15 دقيقة)" },
        { status: 403 }
      );
    }

    // منع تعديل التوقع إذا كان مسجلاً مسبقاً
    const existing = await sql`
      SELECT id FROM challenge_predictions
      WHERE match_id = ${matchId} AND user_id = ${session.userId}
      LIMIT 1
    `;

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "لقد قمت بتثبيت توقعك مسبقاً لهذه المباراة ولا يمكن تعديله" },
        { status: 409 }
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
