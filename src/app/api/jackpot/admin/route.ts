import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getAdminSession, getJackpotSettings, getJackpotTotal } from "@/lib/jackpot";

export async function GET() {
  const isAdmin = await getAdminSession();
  if (!isAdmin) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const [settings, totalAmount, deposits] = await Promise.all([
      getJackpotSettings(),
      getJackpotTotal(),
      sql`
        SELECT id, telegram_id, user_name, username, payment_method, amount,
               transaction_ref, status, telegram_message_id, created_at, reviewed_at
        FROM jackpot_deposits
        ORDER BY created_at DESC
        LIMIT 100
      `,
    ]);

    return NextResponse.json({ settings, totalAmount, deposits });
  } catch (err) {
    console.error("GET /api/jackpot/admin error:", err);
    return NextResponse.json({ error: "تعذر تحميل البيانات" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const isAdmin = await getAdminSession();
  if (!isAdmin) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const isVisible = Boolean(body.is_visible);
    const shamCashCodes = Array.isArray(body.sham_cash_codes)
      ? body.sham_cash_codes.map((x: unknown) => String(x).trim()).filter(Boolean).slice(0, 2)
      : [];
    const syriatelCashCodes = Array.isArray(body.syriatel_cash_codes)
      ? body.syriatel_cash_codes.map((x: unknown) => String(x).trim()).filter(Boolean).slice(0, 2)
      : [];

    await sql`
      UPDATE jackpot_settings
      SET
        is_visible = ${isVisible},
        sham_cash_codes = ${JSON.stringify(shamCashCodes)},
        syriatel_cash_codes = ${JSON.stringify(syriatelCashCodes)},
        updated_at = NOW()
      WHERE id = 1
    `;

    return NextResponse.json({
      success: true,
      settings: {
        is_visible: isVisible,
        sham_cash_codes: shamCashCodes,
        syriatel_cash_codes: syriatelCashCodes,
      },
    });
  } catch (err) {
    console.error("PUT /api/jackpot/admin error:", err);
    return NextResponse.json({ error: "تعذر حفظ الإعدادات" }, { status: 500 });
  }
}