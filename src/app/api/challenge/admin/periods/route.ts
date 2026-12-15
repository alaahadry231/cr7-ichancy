import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { requireAdminSession } from "@/lib/admin-auth";

export async function POST(request: Request) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const countRows = await sql`SELECT COUNT(*)::int AS total FROM challenge_periods`;
    const nextNumber = Number(countRows[0]?.total || 0) + 1;
    const title = String(body.title || `الدورة رقم ${nextNumber}`).trim();

    await sql`
      UPDATE challenge_periods
      SET is_active = FALSE, end_date = NOW()
      WHERE is_active = TRUE
    `;

    const inserted = await sql`
      INSERT INTO challenge_periods (title, start_date, end_date, is_active)
      VALUES (${title}, NOW(), NOW() + INTERVAL '10 days', TRUE)
      RETURNING *
    `;

    return NextResponse.json({ success: true, activePeriod: inserted[0] });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "فشل بدء دورة جديدة" }, { status: 500 });
  }
}
