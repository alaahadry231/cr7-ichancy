import { NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import sharp from 'sharp';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // التأكد إنه في رسالة فيها صورة
    if (!body.message || !body.message.photo) {
      return NextResponse.json({ ok: true });
    }

    const chatId = body.message.chat.id;
    const fileId = body.message.photo[body.message.photo.length - 1].file_id;

    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    if (!botToken) throw new Error("TELEGRAM_BOT_TOKEN غير موجود");

    // 1. جلب مسار الصورة من تلغرام
    const getFileUrl = `https://api.telegram.org/bot${botToken}/getFile?file_id=${fileId}`;
    const fileRes = await fetch(getFileUrl);
    const fileData = await fileRes.json();
    
    if (!fileData.ok) throw new Error("فشل في جلب مسار الصورة");

    const filePath = fileData.result.file_path;
    const imageUrl = `https://api.telegram.org/file/bot${botToken}/${filePath}`;

    // 2. تحميل الصورة
    const imageRes = await fetch(imageUrl);
    const imageBuffer = Buffer.from(await imageRes.arrayBuffer());

    // 3. معالجة الصورة (ضغط وتصغير لـ 512x512)
    const processedImage = await sharp(imageBuffer)
      .resize(512, 512, { fit: 'cover' })
      .jpeg({ quality: 80 })
      .toBuffer();

    // 4. رفعها لـ Vercel Blob
    const filename = `bot-image-${Date.now()}.jpg`;
    const blob = await put(filename, processedImage, {
      access: 'public',
      contentType: 'image/jpeg',
    });

    // 5. إرسال الرابط للمستخدم
    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: `✅ تم رفع الصورة بنجاح!\n\n🔗 الرابط المباشر:\n${blob.url}\n\nانسخ الرابط وحطه في لوحة التحكم.`,
      }),
    });

    return NextResponse.json({ ok: true });
  } catch (error: any) {
    console.error("TELEGRAM BOT ERROR:", error);
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
}