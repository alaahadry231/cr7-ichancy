import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { requireAdminSession } from "@/lib/admin-auth";

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const users = await sql`
      SELECT
        u.id,
        u.telegram_id,
        u.username,
        u.first_name,
        u.photo_url,
        u.created_at,
        u.updated_at,
        COUNT(p.id)::int AS predictions_count,
        COALESCE(SUM(p.points_earned), 0)::int AS total_points
      FROM challenge_users u
      LEFT JOIN challenge_predictions p ON p.user_id = u.id
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `;

    return NextResponse.json({ users });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "تعذر جلب قائمة المستخدمين" },
      { status: 500 }
    );
  }
}
