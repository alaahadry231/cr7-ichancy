import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import {
  ADMIN_TELEGRAM_ID,
  answerTelegramCallback,
  editTelegramMessageText,
  formatPaymentMethodAr,
  formatSyp,
  getJackpotTotal,
  PaymentMethod,
} from "@/lib/jackpot";

export async function POST(req: NextRequest) {
  try {
    const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
    if (secret) {
      const headerSecret = req.headers.get("x-telegram-bot-api-secret-token");
      if (headerSecret !== secret) {
        return NextResponse.json({ ok: false }, { status: 403 });
      }
    }

    const update = await req.json();
    const callback = update?.callback_query;
    if (!callback) {
      return NextResponse.json({ ok: true });
    }

    const fromId = String(callback?.from?.id || "");
    const callbackId = String(callback?.id || "");
    const data = String(callback?.data || "");
    const messageId = callback?.message?.message_id as number | undefined;

    if (fromId !== String(ADMIN_TELEGRAM_ID)) {
      await answerTelegramCallback(callbackId, "هذا الإجراء متاح للإدارة فقط");
      return NextResponse.json({ ok: true });
    }

    const match = data.match(/^jp_(approve|reject):(\d+)$/);
    if (!match) {
      await answerTelegramCallback(callbackId, "إجراء غير معروف");
      return NextResponse.json({ ok: true });
    }

    const action = match[1] === "approve" ? "approved" : "rejected";
    const depositId = Number(match[2]);

    const updated = await sql`
      UPDATE jackpot_deposits
      SET status = ${action}, reviewed_at = NOW()
      WHERE id = ${depositId} AND status = 'pending'
      RETURNING id, user_name, username, payment_method, amount, transaction_ref, status
    `;

    if (!updated.length) {
      await answerTelegramCallback(callbackId, "تمت مراجعة هذا الطلب مسبقاً");
      return NextResponse.json({ ok: true });
    }

    const dep = updated[0];
    const methodLabel = formatPaymentMethodAr(dep.payment_method as PaymentMethod);
    const total = await getJackpotTotal();
    const statusHeader =
      action === "approved"
        ? "✅ *تمت الموافقة على الإيداع وإضافته للصندوق*"
        : "❌ *تم رفض طلب الإيداع*";

    const updatedText = [
      statusHeader,
      "",
      `🆔 رقم الطلب: \`#${dep.id}\``,
      `👤 المستخدم: *${String(dep.user_name).replace(/[*_`[\]]/g, "")}*${
        dep.username ? ` (@${dep.username})` : ""
      }`,
      `💳 طريقة الدفع: *${methodLabel}*`,
      `💵 المبلغ: *${formatSyp(Number(dep.amount))} ل.س قديمة*`,
      `🧾 رقم العملية: \`${dep.transaction_ref}\``,
      "",
      `🏆 إجمالي صندوق الجاكبوت الحالي: *${formatSyp(total)} ل.س قديمة*`,
    ].join("\n");

    await answerTelegramCallback(
      callbackId,
      action === "approved" ? "تمت الموافقة وإضافة المبلغ للصندوق" : "تم رفض الطلب"
    );

    if (messageId) {
      await editTelegramMessageText(messageId, updatedText);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/telegram/webhook error:", err);
    return NextResponse.json({ ok: true });
  }
}