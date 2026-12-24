import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getAdminSession } from "@/lib/jackpot";

export async function POST() {
  const isAdmin = await getAdminSession();
  if (!isAdmin) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    await sql`
      UPDATE jackpot_settings
      SET fund_reset_at = NOW(), updated_at = NOW()
      WHERE id = 1
    `;
    return NextResponse.json({ success: true, totalAmount: 0 });
  } catch (err) {
    console.error("POST /api/jackpot/admin/reset error:", err);
    return NextResponse.json({ error: "تعذر تصفير الصندوق" }, { status: 500 });
  }
}