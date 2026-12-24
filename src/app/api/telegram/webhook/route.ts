import { NextRequest, NextResponse } from "next/server";
import { ImageResponse } from "next/og";
import React from "react";
import { put } from "@vercel/blob";
import sharp from "sharp";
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

function parseJackpotCommand(text: string): {
  total: number;
  first: string;
  second: string;
  third: string;
} | null {
  const cleaned = text.replace(/^\/jackpot(?:@\w+)?\s*/i, "").trim();
  if (!cleaned) return null;

  const parts = cleaned.includes("|")
    ? cleaned.split("|").map((p) => p.trim()).filter(Boolean)
    : cleaned.split(/\s+/).filter(Boolean);

  if (parts.length < 4) return null;
  const total = Number(parts[0].replace(/,/g, ""));
  if (!Number.isFinite(total) || total <= 0) return null;

  return {
    total: Math.round(total),
    first: parts[1],
    second: parts[2],
    third: parts[3],
  };
}

async function renderJackpotOverlay(
  total: number,
  first: string,
  second: string,
  third: string
): Promise<Buffer> {
  const prize1 = Math.round(total * 0.5);
  const prize2 = Math.round(total * 0.3);
  const prize3 = total - prize1 - prize2;

  const h = React.createElement;

  const overlay = h(
    "div",
    {
      style: {
        width: "1344px",
        height: "756px",
        display: "flex",
        position: "relative",
        backgroundColor: "transparent",
      },
    },
    // الشارة العلوية للمبلغ الإجمالي
    h(
      "div",
      {
        style: {
          position: "absolute",
          left: "496px",
          top: "272px",
          width: "350px",
          height: "46px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#FCE59B",
          fontSize: "26px",
          fontWeight: 700,
          textShadow: "0 2px 6px rgba(0,0,0,0.9)",
        },
      },
      `TOTAL: ${formatSyp(total)} SYP`
    ),
    // المركز الأول (الوسط - ذهبي 50%)
    h(
      "div",
      {
        style: {
          position: "absolute",
          left: "576px",
          top: "620px",
          width: "190px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "4px",
        },
      },
      h(
        "div",
        {
          style: {
            color: "#FFFDF7",
            fontSize: "25px",
            fontWeight: 700,
            textShadow: "0 2px 6px rgba(0,0,0,0.95)",
          },
        },
        `#1 ${first}`
      ),
      h(
        "div",
        {
          style: {
            color: "#F8D27C",
            fontSize: "21px",
            fontWeight: 700,
            textShadow: "0 2px 6px rgba(0,0,0,0.95)",
          },
        },
        `${formatSyp(prize1)} SYP`
      )
    ),
    // المركز الثاني (اليسار - فضي 30%)
    h(
      "div",
      {
        style: {
          position: "absolute",
          left: "408px",
          top: "638px",
          width: "170px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "3px",
        },
      },
      h(
        "div",
        {
          style: {
            color: "#F5F7FA",
            fontSize: "20px",
            fontWeight: 700,
            textShadow: "0 2px 5px rgba(0,0,0,0.95)",
          },
        },
        `#2 ${second}`
      ),
      h(
        "div",
        {
          style: {
            color: "#E9D49C",
            fontSize: "18px",
            fontWeight: 700,
            textShadow: "0 2px 5px rgba(0,0,0,0.95)",
          },
        },
        `${formatSyp(prize2)} SYP`
      )
    ),
    // المركز الثالث (اليمين - برونزي 20%)
    h(
      "div",
      {
        style: {
          position: "absolute",
          left: "767px",
          top: "640px",
          width: "170px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "3px",
        },
      },
      h(
        "div",
        {
          style: {
            color: "#F5F7FA",
            fontSize: "20px",
            fontWeight: 700,
            textShadow: "0 2px 5px rgba(0,0,0,0.95)",
          },
        },
        `#3 ${third}`
      ),
      h(
        "div",
        {
          style: {
            color: "#E9C98E",
            fontSize: "18px",
            fontWeight: 700,
            textShadow: "0 2px 5px rgba(0,0,0,0.95)",
          },
        },
        `${formatSyp(prize3)} SYP`
      )
    )
  );

  const imgResponse = new ImageResponse(overlay, {
    width: 1344,
    height: 756,
  });

  return Buffer.from(await imgResponse.arrayBuffer());
}

export async function POST(req: NextRequest) {
  try {
    const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
    if (secret) {
      const headerSecret = req.headers.get("x-telegram-bot-api-secret-token");
      if (headerSecret !== secret) {
        return NextResponse.json({ ok: false }, { status: 403 });
      }
    }

    const body = await req.json();

    // =====================================================
    // 1) معالجة ضغطات الأزرار (Callback Query)
    // =====================================================
    if (body.callback_query) {
      const callbackQuery = body.callback_query;
      const fromId = String(callbackQuery?.from?.id || "");
      const callbackId = String(callbackQuery?.id || "");
      const data = String(callbackQuery?.data || "");
      const chatId = callbackQuery?.message?.chat?.id;
      const messageId = callbackQuery?.message?.message_id as number | undefined;

      // أ) أزرار الموافقة / الرفض لإيداعات الجاكبوت
      const jpMatch = data.match(/^jp_(approve|reject):(\d+)$/);
      if (jpMatch) {
        if (fromId !== String(ADMIN_TELEGRAM_ID)) {
          await answerTelegramCallback(callbackId, "هذا الإجراء متاح للإدارة فقط");
          return NextResponse.json({ ok: true });
        }

        const action = jpMatch[1] === "approve" ? "approved" : "rejected";
        const depositId = Number(jpMatch[2]);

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
      }

      // ب) أزرار بوت تحويل الصور لروابط (package / bot)
      const caption = callbackQuery?.message?.caption;
      if (!caption || !caption.startsWith("FILE_ID:")) {
        return NextResponse.json({ ok: true });
      }
      const fileId = caption.replace("FILE_ID:", "");
      const botToken = process.env.TELEGRAM_BOT_TOKEN;

      const fileRes = await fetch(
        `https://api.telegram.org/bot${botToken}/getFile?file_id=${fileId}`
      );
      const fileData = await fileRes.json();
      const imageUrl = `https://api.telegram.org/file/bot${botToken}/${fileData.result.file_path}`;
      const imageRes = await fetch(imageUrl);
      const imageBuffer = Buffer.from(await imageRes.arrayBuffer());

      let processedImage: Buffer;
      let replyMsg = "";

      try {
        if (data === "bot") {
          processedImage = await sharp(imageBuffer)
            .resize(512, 512, { fit: "cover" })
            .jpeg({ quality: 80 })
            .toBuffer();
          replyMsg = "🤖 تم معالجة **صورة البوت** بنجاح (512x512)";
        } else {
          processedImage = await sharp(imageBuffer)
            .rotate()
            .jpeg({ quality: 80 })
            .toBuffer();
          replyMsg = "📦 تم معالجة **صورة البكج** بنجاح (حافظنا على أبعادها)";
        }
      } catch (sharpError) {
        console.error("SHARP ERROR:", sharpError);
        processedImage = imageBuffer;
        replyMsg = "⚠️ تم رفع الصورة بدون تغيير (الصيغة غير مدعومة للمعالجة)";
      }

      const filename = `img-${data}-${Date.now()}.jpg`;
      const blob = await put(filename, processedImage, {
        access: "public",
        contentType: "image/jpeg",
      });

      await fetch(`https://api.telegram.org/bot${botToken}/editMessageCaption`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          message_id: messageId,
          caption: `${replyMsg}\n\n🔗 الرابط:\n${blob.url}\n\n*(انسخ الرابط)*`,
          parse_mode: "Markdown",
          reply_markup: { inline_keyboard: [] },
        }),
      });

      await fetch(`https://api.telegram.org/bot${botToken}/answerCallbackQuery`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ callback_query_id: callbackId }),
      });

      return NextResponse.json({ ok: true });
    }

    // =====================================================
    // 2) أمر توليد بانر الجاكبوت: /jackpot 500000 Alaa Ali Ahmad
    // =====================================================
    const messageText = body?.message?.text;
    if (typeof messageText === "string" && /^\/jackpot\b/i.test(messageText.trim())) {
      const chatId = String(body.message.chat.id);
      const fromId = String(body.message.from?.id || "");
      const botToken =
        process.env.TELEGRAM_CHANNEL_BOT_TOKEN || process.env.TELEGRAM_BOT_TOKEN;

      if (fromId !== String(ADMIN_TELEGRAM_ID)) {
        return NextResponse.json({ ok: true });
      }

      const parsed = parseJackpotCommand(messageText.trim());
      if (!parsed) {
        await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: chatId,
            text:
              "استخدم الأمر بهذا الشكل:\n/jackpot 500000 Alaa Ali Ahmad\n\nأو إذا في أسماء فيها فراغ:\n/jackpot 500000 | Alaa Al Fares | Ali | Ahmad",
          }),
        });
        return NextResponse.json({ ok: true });
      }

      const siteOrigin = new URL(req.url).origin;
      const tplRes = await fetch(`${siteOrigin}/images/jackpot-template.jpg`);
      if (!tplRes.ok) {
        await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: chatId,
            text: "⚠️ لم يتم العثور على القالب public/images/jackpot-template.jpg",
          }),
        });
        return NextResponse.json({ ok: true });
      }

      const templateBuffer = Buffer.from(await tplRes.arrayBuffer());
      const overlayPng = await renderJackpotOverlay(
        parsed.total,
        parsed.first,
        parsed.second,
        parsed.third
      );

      const finalImage = await sharp(templateBuffer)
        .resize(1344, 756)
        .composite([{ input: overlayPng, top: 0, left: 0 }])
        .jpeg({ quality: 92 })
        .toBuffer();

      const prize1 = Math.round(parsed.total * 0.5);
      const prize2 = Math.round(parsed.total * 0.3);
      const prize3 = parsed.total - prize1 - prize2;

      const form = new FormData();
      form.append("chat_id", chatId);
      form.append(
        "photo",
        new Blob([new Uint8Array(finalImage)], { type: "image/jpeg" }),
        `jackpot-${Date.now()}.jpg`
      );
      form.append(
        "caption",
        [
          `🏆 الفائزين في جاكبوت التوقعات (${formatSyp(parsed.total)} ل.س قديمة)`,
          `🥇 ${parsed.first}: ${formatSyp(prize1)} ل.س`,
          `🥈 ${parsed.second}: ${formatSyp(prize2)} ل.س`,
          `🥉 ${parsed.third}: ${formatSyp(prize3)} ل.س`,
        ].join("\n")
      );

      await fetch(`https://api.telegram.org/bot${botToken}/sendPhoto`, {
        method: "POST",
        body: form,
      });

      return NextResponse.json({ ok: true });
    }

    // =====================================================
    // 3) استقبال صورة جديدة لبوت الروابط
    // =====================================================
    if (body.message && body.message.photo) {
      const chatId = body.message.chat.id;
      const fileId = body.message.photo[body.message.photo.length - 1].file_id;
      const botToken = process.env.TELEGRAM_BOT_TOKEN;

      await fetch(`https://api.telegram.org/bot${botToken}/sendPhoto`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          photo: fileId,
          caption: `FILE_ID:${fileId}`,
          reply_markup: {
            inline_keyboard: [
              [
                { text: "📦 هذه صورة بكج", callback_data: "package" },
                { text: "🤖 هذه صورة بوت", callback_data: "bot" },
              ],
            ],
          },
        }),
      });

      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/telegram/webhook error:", err);
    return NextResponse.json({ ok: true });
  }
}
