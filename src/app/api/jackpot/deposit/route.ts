import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import {
  getAdminSession,
  getJackpotSettings,
  getTelegramUserSession,
  PaymentMethod,
  sendTelegramDepositNotification,
} from "@/lib/jackpot";

export async function POST(req: NextRequest) {
  try {
    const [settings, isAdmin, user] = await Promise.all([
      getJackpotSettings(),
      getAdminSession(),
      getTelegramUserSession(),
    ]);

    if (!settings.is_visible && !isAdmin) {
      return NextResponse.json({ error: "الإيداع غير متاح حالياً" }, { status: 403 });
    }

    if (!user) {
      return NextResponse.json(
        { error: "يجب تسجيل الدخول عبر تيليغرام أولاً لإرسال إيداع" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const paymentMethod: PaymentMethod | "" =
      body.payment_method === "sham_cash" || body.payment_method === "syriatel_cash"
        ? body.payment_method
        : "";
    const amount = Number(body.amount);
    const transactionRef = String(body.transaction_ref || "").trim();

    if (!paymentMethod) {
      return NextResponse.json({ error: "يرجى اختيار طريقة التحويل" }, { status: 400 });
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: "يرجى إدخال مبلغ صحيح بالليرة القديمة" }, { status: 400 });
    }
    if (transactionRef.length < 3) {
      return NextResponse.json({ error: "يرجى إدخال رقم العملية بشكل صحيح" }, { status: 400 });
    }

    const existing = await sql`
      SELECT id FROM jackpot_deposits WHERE transaction_ref = ${transactionRef} LIMIT 1
    `;
    if (existing.length > 0) {
      return NextResponse.json(
        { error: "رقم العملية مسجل مسبقاً، يرجى التحقق منه" },
        { status: 409 }
      );
    }

    const inserted = await sql`
      INSERT INTO jackpot_deposits (
        telegram_id,
        user_name,
        username,
        payment_method,
        amount,
        transaction_ref,
        status
      )
      VALUES (
        ${user.telegram_id},
        ${user.first_name},
        ${user.username},
        ${paymentMethod},
        ${Math.round(amount)},
        ${transactionRef},
        'pending'
      )
      RETURNING id
    `;

    const depositId = Number(inserted[0].id);

    const messageId = await sendTelegramDepositNotification({
      id: depositId,
      user_name: user.first_name,
      username: user.username,
      telegram_id: user.telegram_id,
      payment_method: paymentMethod,
      amount: Math.round(amount),
      transaction_ref: transactionRef,
    });

    if (messageId) {
      await sql`
        UPDATE jackpot_deposits
        SET telegram_message_id = ${messageId}
        WHERE id = ${depositId}
      `;
    }

    return NextResponse.json({
      success: true,
      id: depositId,
      message: "تم إرسال طلب الإيداع بنجاح وبانتظار موافقة الإدارة عبر تيليغرام",
    });
  } catch (err) {
    console.error("POST /api/jackpot/deposit error:", err);
    return NextResponse.json({ error: "حدث خطأ أثناء إرسال طلب الإيداع" }, { status: 500 });
  }
}