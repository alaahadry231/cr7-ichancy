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

  const botToken = process.env.TELEGRAM_CHANNEL_BOT_TOKEN;
  const channelId = process.env.TELEGRAM_CHANNEL_ID;
  if (!botToken || !channelId) {
    return NextResponse.json(
      { error: "إعدادات قناة تيليغرام غير مكتملة في السيرفر" },
      { status: 500 }
    );
  }

  try {
    const matchId = Number((await params).id);
    if (!matchId) {
      return NextResponse.json({ error: "معرف المباراة غير صالح" }, { status: 400 });
    }

    const matches = await sql`
      SELECT * FROM challenge_matches WHERE id = ${matchId}::int LIMIT 1
    `;
    if (matches.length === 0) {
      return NextResponse.json({ error: "المباراة غير موجودة" }, { status: 404 });
    }

    const m = matches[0];
    const origin = new URL(request.url).origin;
    const challengeUrl = `${origin}/weekly-challenge`;

    const kickoffStr = new Date(m.match_time).toLocaleString("ar-EG", {
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const caption = [
      `🔥 **تحدي التوقعات اليومي – مباراة جديدة!** ⚽`,
      ``,
      `🏆 **البطولة:** ${m.competition || "مباراة التحدي"}`,
      `⚔️ **المواجهة:** ${m.home_team} 🆚 ${m.away_team}`,
      `🕒 **موعد الانطلاق:** ${kickoffStr}`,
      `⏳ **إغلاق التوقع:** قبل المباراة بـ 15 دقيقة`,
      ``,
      `**نظام النقاط:**`,
      `✅ **5 نقاط:** توقع النتيجة بالضبط`,
      `✅ **نقطتان (2):** توقع الفائز أو التعادل الصحيح`,
      ``,
      `👇 سجّل دخولك بتيليغرام وحط توقعك الآن!`,
    ].join("\n");

    const replyMarkup = {
      inline_keyboard: [[{ text: "⚽ توقع الآن", url: challengeUrl }]],
    };

    // محاولة توليد وإرسال صورة البطاقة عبر sendPhoto
    const imgRes = await fetch(`${origin}/api/challenge/share-image?matchId=${matchId}`);
    if (imgRes.ok) {
      const imgBuffer = await imgRes.arrayBuffer();
      const formData = new FormData();
      formData.append("chat_id", channelId);
      formData.append("caption", caption);
      formData.append("parse_mode", "Markdown");
      formData.append("reply_markup", JSON.stringify(replyMarkup));
      formData.append(
        "photo",
        new Blob([imgBuffer], { type: "image/png" }),
        `match-${matchId}.png`
      );

      const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendPhoto`, {
        method: "POST",
        body: formData,
      });
      const tgData = await tgRes.json();

      if (tgData.ok) {
        return NextResponse.json({ success: true });
      }
    }

    // خطة بديلة: إرسال نص فقط إذا تعذر إرسال الصورة
    const fallbackRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: channelId,
        text: caption,
        parse_mode: "Markdown",
        reply_markup: replyMarkup,
      }),
    });
    const fallbackData = await fallbackRes.json();

    if (!fallbackData.ok) {
      return NextResponse.json(
        { error: fallbackData.description || "فشل الإرسال إلى قناة تيليغرام" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "حدث خطأ أثناء المشاركة" },
      { status: 500 }
    );
  }
}
