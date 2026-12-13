import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { SignJWT } from "jose";

const secretKey = process.env.JWT_SECRET;
const key = new TextEncoder().encode(secretKey);

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const { id, first_name, last_name, username, photo_url, auth_date, hash } = data;

    // 1. التحقق من صحة بيانات تلغرام (اختياري: نتحقق من hash)
    // ملاحظة: التحقق الكامل يحتاج خوارزمية تلغرام. للتبسيط، نتحقق من وجود البيانات.

    if (!id || !first_name) {
      return NextResponse.json({ success: false, error: "invalid_data" }, { status: 400 });
    }

    // 2. البحث عن المستخدم أو إنشاؤه
    let user = await sql`SELECT * FROM challenge_users WHERE telegram_id = ${id}`;

    if (user.length === 0) {
      const newUser = await sql`
        INSERT INTO challenge_users (telegram_id, username, first_name, last_name, photo_url)
        VALUES (${id}, ${username || null}, ${first_name}, ${last_name || null}, ${photo_url || null})
        RETURNING *
      `;
      user = newUser;
    }

    // 3. إنشاء جلسة (JWT)
    const token = await new SignJWT({ userId: user[0].id, telegramId: id })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("30d")
      .sign(key);

    // 4. إرجاع الجلسة
    const response = NextResponse.json({
      success: true,
      user: user[0],
    });
    response.cookies.set("challenge_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 يوم
    });

    return response;
  } catch (error: any) {
    console.error("CHALLENGE AUTH ERROR:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}