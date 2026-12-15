import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { requireAdminSession } from "@/lib/admin-auth";

export async function GET(
  _request: Request,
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

    const predictions = await sql`
      SELECT
        p.id,
        p.predicted_home,
        p.predicted_away,
        p.points_earned,
        p.created_at,
        u.first_name,
        u.username,
        u.telegram_id
      FROM challenge_predictions p
      INNER JOIN challenge_users u ON u.id = p.user_id
      WHERE p.match_id = ${matchId}::int
      ORDER BY p.points_earned DESC, p.created_at ASC
    `;

    return NextResponse.json({ predictions });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "تعذر جلب التوقعات" },
      { status: 500 }
    );
  }
}
