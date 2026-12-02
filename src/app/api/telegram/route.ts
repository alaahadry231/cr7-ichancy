import { NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import sharp from 'sharp';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // 1. التعامل مع ضغط الأزرار (Callback Query)
    if (body.callback_query) {
      const callbackQuery = body.callback_query;
      const chatId = callbackQuery.message.chat.id;
      const messageId = callbackQuery.message.message_id;
      const data = callbackQuery.data; // اللي هو bot أو package
      
      // استخراج الـ file_id من رسالة الصورة الأصلية (اللي ضفناها في الكابشن المخفي)
      const caption = callbackQuery.message.caption;
      if (!caption || !caption.startsWith("FILE_ID:")) {
         return NextResponse.json({ ok: true });
      }
      const fileId = caption.replace("FILE_ID:", "");

      const botToken = process.env.TELEGRAM_BOT_TOKEN;
      
      // جلب الصورة
      const getFileUrl = `https://api.telegram.org/bot${botToken}/getFile?file_id=${fileId}`;
      const fileRes = await fetch(getFileUrl);
      const fileData = await fileRes.json();
      const imageUrl = `https://api.telegram.org/bot${botToken}/${fileData.result.file_path}`;
      
      const imageRes = await fetch(imageUrl);
      const imageBuffer = Buffer.from(await imageRes.arrayBuffer());

      let processedImage: Buffer;
      let replyMsg = "";

      if (data === "bot") {
        // صورة البوت: 512x512
        processedImage = await sharp(imageBuffer).resize(512, 512, { fit: 'cover' }).jpeg({ quality: 80 }).toBuffer();
        replyMsg = "🤖 تم معالجة **صورة البوت** بنجاح (512x512)";
      } else {
        // صورة البكج: نحافظ على الأبعاد، بس نضغط الجودة
        processedImage = await sharp(imageBuffer).jpeg({ quality: 80 }).toBuffer();
        replyMsg = "📦 تم معالجة **صورة البكج** بنجاح (حافظنا على أبعادها)";
      }

      // رفع الصورة
      const filename = `img-${data}-${Date.now()}.jpg`;
      const blob = await put(filename, processedImage, { access: 'public', contentType: 'image/jpeg' });

      // تعديل الرسالة الأصلية عشان نشيل الأزرار ونحط الرابط
      await fetch(`https://api.telegram.org/bot${botToken}/editMessageCaption`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          message_id: messageId,
          caption: `${replyMsg}\n\n🔗 الرابط:\n${blob.url}\n\n*(انسخ الرابط)*`,
          parse_mode: "Markdown",
          reply_markup: { inline_keyboard: [] } // إزالة الأزرار
        }),
      });

      // الرد على الضغط (عشان تختفي علامة التحميل)
      await fetch(`https://api.telegram.org/bot${botToken}/answerCallbackQuery`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ callback_query_id: callbackQuery.id }),
      });

      return NextResponse.json({ ok: true });
    }

    // 2. التعامل مع استقبال صورة جديدة
    if (body.message && body.message.photo) {
      const chatId = body.message.chat.id;
      const fileId = body.message.photo[body.message.photo.length - 1].file_id;
      const botToken = process.env.TELEGRAM_BOT_TOKEN;

      // نرسل رسالة جديدة فيها الصورة والأزرار
      await fetch(`https://api.telegram.org/bot${botToken}/sendPhoto`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          photo: fileId,
          caption: `FILE_ID:${fileId}`, // نخفي الـ id هنا عشان نستخدمه لما يضغط
          reply_markup: {
            inline_keyboard: [
              [
                { text: "📦 هذه صورة بكج", callback_data: "package" },
                { text: "🤖 هذه صورة بوت", callback_data: "bot" }
              ]
            ]
          }
        }),
      });

      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: true });
  } catch (error: any) {
    console.error("ERROR:", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}