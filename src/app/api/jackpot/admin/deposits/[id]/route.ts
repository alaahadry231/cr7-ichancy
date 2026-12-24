import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getAdminSession, getJackpotTotal } from "@/lib/jackpot";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const isAdmin = await getAdminSession();
  if (!isAdmin) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const depositId = Number(id);
    if (!Number.isFinite(depositId)) {
      return NextResponse.json({ error: "رقم طلب غير صالح" }, { status: 400 });
    }

    const body = await req.json();
    const action =
      body.action === "approve" ? "approved" : body.action === "reject" ? "rejected" : null;
    if (!action) {
      return NextResponse.json({ error: "إجراء غير صالح" }, { status: 400 });
    }

    const updated = await sql`
      UPDATE jackpot_deposits
      SET status = ${action}, reviewed_at = NOW()
      WHERE id = ${depositId} AND status = 'pending'
      RETURNING id, status
    `;

    if (!updated.length) {
      return NextResponse.json({ error: "تمت مراجعة هذا الطلب مسبقاً" }, { status: 409 });
    }

    const totalAmount = await getJackpotTotal();
    return NextResponse.json({ success: true, status: action, totalAmount });
  } catch (err) {
    console.error("POST /api/jackpot/admin/deposits/[id] error:", err);
    return NextResponse.json({ error: "تعذر تحديث حالة الطلب" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const isAdmin = await getAdminSession();
  if (!isAdmin) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const depositId = Number(id);
    if (!Number.isFinite(depositId)) {
      return NextResponse.json({ error: "رقم طلب غير صالح" }, { status: 400 });
    }

    const deleted = await sql`
      DELETE FROM jackpot_deposits
      WHERE id = ${depositId}
      RETURNING id
    `;

    if (!deleted.length) {
      return NextResponse.json({ error: "الطلب غير موجود" }, { status: 404 });
    }

    const totalAmount = await getJackpotTotal();
    return NextResponse.json({ success: true, totalAmount });
  } catch (err) {
    console.error("DELETE /api/jackpot/admin/deposits/[id] error:", err);
    return NextResponse.json({ error: "تعذر حذف العملية" }, { status: 500 });
  }
}