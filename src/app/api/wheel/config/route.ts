import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { sql } from "@/lib/db";
import { decrypt } from "@/lib/auth";

export async function GET() {
  try {
    const prizes = await sql`
      SELECT prize_amount, label, color, sort_order
      FROM wheel_settings
      ORDER BY sort_order ASC
    `;

    let user: {
      telegramId: string;
      name: string;
      username: string | null;
      photoUrl: string | null;
    } | null = null;

    try {
      const cookieStore = await cookies();
      const token = cookieStore.get("challenge_session")?.value;
      if (token) {
        const payload = await decrypt(token);
        if (payload) {
          const telegramId = String(
            payload.telegramId ?? payload.telegram_id ?? payload.sub ?? payload.userId ?? ""
          );
          const name = String(
            payload.firstName ?? payload.first_name ?? payload.name ?? payload.username ?? "مستخدم تيليغرام"
          );
          const username = payload.username ? String(payload.username) : null;
          const photoUrl = payload.photoUrl ?? payload.photo_url ? String(payload.photoUrl ?? payload.photo_url) : null;
          if (telegramId || username) {
            user = { telegramId, name, username, photoUrl };
          }
        }
      }
    } catch {
      // المستخدم غير مسجل دخول
    }

    return NextResponse.json({ prizes, user });
  } catch (error) {
    console.error("GET /api/wheel/config error:", error);
    return NextResponse.json({ error: "تعذر تحميل بيانات العجلة" }, { status: 500 });
  }
}