import { NextResponse } from "next/server";
import {
  getAdminSession,
  getJackpotLeaderboard,
  getJackpotSettings,
  getJackpotTotal,
  getTelegramUserSession,
} from "@/lib/jackpot";

export async function GET() {
  try {
    const [settings, isAdmin, user] = await Promise.all([
      getJackpotSettings(),
      getAdminSession(),
      getTelegramUserSession(),
    ]);

    if (!settings.is_visible && !isAdmin) {
      return NextResponse.json(
        {
          isVisible: false,
          isAdmin: false,
          user,
          error: "صفحة الجاكبوت غير متاحة حالياً",
        },
        { status: 403 }
      );
    }

    const [totalAmount, leaderboard] = await Promise.all([
      getJackpotTotal(),
      getJackpotLeaderboard(),
    ]);

    return NextResponse.json({
      isVisible: settings.is_visible,
      isAdmin,
      totalAmount,
      leaderboard,
      shamCashCodes: settings.sham_cash_codes,
      syriatelCashCodes: settings.syriatel_cash_codes,
      user,
    });
  } catch (err) {
    console.error("GET /api/jackpot error:", err);
    return NextResponse.json({ error: "تعذر تحميل بيانات الجاكبوت" }, { status: 500 });
  }
}