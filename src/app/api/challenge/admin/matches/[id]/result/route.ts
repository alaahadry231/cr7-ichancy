import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { requireAdminSession } from "@/lib/admin-auth";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const matchId = Number((await params).id);
    if (!matchId) {
      return NextResponse.json({ error: "معرف المباراة غير صالح" }, { status: 400 });
    }

    const body = await request.json();
    const homeScore = Number(body.home_score);
    const awayScore = Number(body.away_score);

    if (
      !Number.isInteger(homeScore) ||
      !Number.isInteger(awayScore) ||
      homeScore < 0 ||
      awayScore < 0
    ) {
      return NextResponse.json({ error: "النتيجة يجب أن تكون أرقاماً صحيحة موجبة" }, { status: 400 });
    }

    const updatedMatch = await sql`
      UPDATE challenge_matches
      SET
        home_score = ${homeScore}::int,
        away_score = ${awayScore}::int,
        status = 'finished'
      WHERE id = ${matchId}::int
      RETURNING *
    `;

    if (updatedMatch.length === 0) {
      return NextResponse.json({ error: "المباراة غير موجودة" }, { status: 404 });
    }

    // حساب النقاط تلقائياً: 5 للنتيجة بالضبط، 2 لتوقع الفائز أو التعادل الصحيح، 0 غير ذلك
    await sql`
      UPDATE challenge_predictions
      SET
        points_earned = CASE
          WHEN predicted_home = ${homeScore}::int AND predicted_away = ${awayScore}::int THEN 5
          WHEN (
            (${homeScore}::int > ${awayScore}::int AND predicted_home > predicted_away)
            OR (${homeScore}::int < ${awayScore}::int AND predicted_home < predicted_away)
            OR (${homeScore}::int = ${awayScore}::int AND predicted_home = predicted_away)
          ) THEN 2
          ELSE 0
        END,
        updated_at = NOW()
      WHERE match_id = ${matchId}::int
    `;

    return NextResponse.json({ success: true, match: updatedMatch[0] });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "فشل حفظ النتيجة" }, { status: 500 });
  }
}
