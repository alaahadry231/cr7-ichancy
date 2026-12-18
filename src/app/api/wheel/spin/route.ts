import crypto from "crypto";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { sql } from "@/lib/db";
import { decrypt } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    // 0. التحقق من أن صفحة العجلة مفعّلة وليست بوضع الصيانة
    try {
      const statusRows = await sql`
        SELECT is_enabled FROM wheel_status WHERE id = 1 LIMIT 1
      `;
      if (statusRows.length > 0 && !statusRows[0].is_enabled) {
        return NextResponse.json(
          { error: "عجلة الجوائز قيد التطوير حالياً، يرجى المحاولة لاحقاً." },
          { status: 503 }
        );
      }
    } catch {
      // متابعة إذا لم يُنشأ جدول الحالة بعد
    }

    // 1. التحقق الإلزامي من تسجيل الدخول عبر تيليغرام
    const cookieStore = await cookies();
    const token = cookieStore.get("challenge_session")?.value;
    if (!token) {
      return NextResponse.json(
        { error: "يرجى تسجيل الدخول عبر تيليغرام أولاً لتتمكن من لف العجلة." },
        { status: 401 }
      );
    }

    const payload = await decrypt(token);
    if (!payload) {
      return NextResponse.json(
        { error: "انتهت صلاحية الجلسة، يرجى إعادة تسجيل الدخول عبر تيليغرام." },
        { status: 401 }
      );
    }

    const telegramId = String(
      payload.telegramId ?? payload.telegram_id ?? payload.sub ?? payload.userId ?? ""
    );
    const winnerName = String(
      payload.firstName ?? payload.first_name ?? payload.name ?? payload.username ?? "مستخدم تيليغرام"
    );
    const winnerUsername = payload.username ? String(payload.username) : null;
    const winnerPhoto =
      payload.photoUrl ?? payload.photo_url ? String(payload.photoUrl ?? payload.photo_url) : null;

    // 2. التحقق من الكود
    const body = await request.json();
    const rawCode = String(body?.code || "").trim().toUpperCase();
    if (!rawCode) {
      return NextResponse.json({ error: "يرجى إدخال كود السحب." }, { status: 400 });
    }

    // 3. جلب الجوائز ونسب الحظ من قاعدة البيانات
    const settings = await sql`
      SELECT prize_amount, label, weight, sort_order
      FROM wheel_settings
      ORDER BY sort_order ASC
    `;

    if (settings.length === 0) {
      return NextResponse.json({ error: "إعدادات العجلة غير جاهزة." }, { status: 500 });
    }

    // 4. اختيار الجائزة بأمان باستخدام crypto.randomInt
    const scaledWeights = settings.map((item: any) =>
      Math.max(0, Math.round(Number(item.weight || 0) * 100))
    );
    const totalWeight = scaledWeights.reduce((sum: number, w: number) => sum + w, 0);

    if (totalWeight <= 0) {
      return NextResponse.json({ error: "لم يتم ضبط نسب الجوائز." }, { status: 500 });
    }

    let pick = crypto.randomInt(0, totalWeight);
    let winnerIndex = scaledWeights.findIndex((w: number) => w > 0);
    for (let i = 0; i < scaledWeights.length; i++) {
      if (scaledWeights[i] <= 0) continue;
      if (pick < scaledWeights[i]) {
        winnerIndex = i;
        break;
      }
      pick -= scaledWeights[i];
    }

    const winningPrize = settings[winnerIndex];

    // 5. استهلاك الكود بشكل ذري
    const updated = await sql`
      UPDATE wheel_codes
      SET
        is_used = TRUE,
        used_at = NOW(),
        prize_won = ${Number(winningPrize.prize_amount)},
        prize_label = ${String(winningPrize.label)},
        winner_telegram_id = ${telegramId},
        winner_name = ${winnerName},
        winner_username = ${winnerUsername},
        winner_photo_url = ${winnerPhoto}
      WHERE code = ${rawCode} AND is_used = FALSE
      RETURNING id, code, prize_won, prize_label
    `;

    if (updated.length === 0) {
      const check = await sql`
        SELECT is_used FROM wheel_codes WHERE code = ${rawCode} LIMIT 1
      `;
      if (check.length === 0) {
        return NextResponse.json(
          { error: "الكود غير صحيح، تأكد منه وحاول مرة أخرى." },
          { status: 404 }
        );
      }
      return NextResponse.json({ error: "تم استخدام هذا الكود مسبقاً." }, { status: 409 });
    }

    return NextResponse.json({
      success: true,
      prizeAmount: Number(winningPrize.prize_amount),
      prizeLabel: String(winningPrize.label),
      winnerIndex,
      code: rawCode,
      winnerName,
      winnerUsername,
    });
  } catch (error) {
    console.error("POST /api/wheel/spin error:", error);
    return NextResponse.json({ error: "حدث خطأ أثناء لف العجلة." }, { status: 500 });
  }
}