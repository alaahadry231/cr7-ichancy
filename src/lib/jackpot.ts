import { cookies } from "next/headers";
import { decrypt } from "@/lib/auth";
import { getChallengeSession } from "@/lib/challenge-auth";
import { sql } from "@/lib/db";

export const ADMIN_TELEGRAM_ID = process.env.TELEGRAM_ADMIN_CHAT_ID || "7597432185";

function getBotToken(): string | undefined {
  return process.env.TELEGRAM_CHANNEL_BOT_TOKEN || process.env.TELEGRAM_BOT_TOKEN;
}

export type PaymentMethod = "sham_cash" | "syriatel_cash";
export type DepositStatus = "pending" | "approved" | "rejected";

export interface JackpotSettings {
  is_visible: boolean;
  sham_cash_codes: string[];
  syriatel_cash_codes: string[];
}

export interface JackpotLeaderboardRow {
  telegram_id: string;
  first_name: string;
  username: string | null;
  total_points: number;
  exact_hits: number;
  predictions_count: number;
}

export interface TelegramSessionUser {
  telegram_id: string;
  first_name: string;
  username: string | null;
}

export interface JackpotDepositRow {
  id: number;
  telegram_id: string;
  user_name: string;
  username: string | null;
  payment_method: PaymentMethod;
  amount: string;
  transaction_ref: string;
  status: DepositStatus;
  telegram_message_id: number | null;
  created_at: string;
  reviewed_at: string | null;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function parseCodes(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((x) => String(x).trim()).filter(Boolean).slice(0, 2);
  }
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((x) => String(x).trim()).filter(Boolean).slice(0, 2);
      }
    } catch {
      return [];
    }
  }
  return [];
}

export async function getAdminSession(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;
  if (!token) return false;
  const payload = await decrypt(token);
  return Boolean(payload && payload.role === "admin");
}

export async function getTelegramUserSession(): Promise<TelegramSessionUser | null> {
  const session = await getChallengeSession();
  if (!session) return null;
  return {
    telegram_id: session.telegramId,
    first_name: session.firstName,
    username: session.username,
  };
}

export async function getJackpotSettings(): Promise<JackpotSettings> {
  const rows = await sql`
    SELECT is_visible, sham_cash_codes, syriatel_cash_codes
    FROM jackpot_settings
    WHERE id = 1
    LIMIT 1
  `;
  if (!rows.length) {
    return {
      is_visible: false,
      sham_cash_codes: [],
      syriatel_cash_codes: [],
    };
  }
  return {
    is_visible: Boolean(rows[0].is_visible),
    sham_cash_codes: parseCodes(rows[0].sham_cash_codes),
    syriatel_cash_codes: parseCodes(rows[0].syriatel_cash_codes),
  };
}

export async function getJackpotTotal(): Promise<number> {
  const rows = await sql`
    SELECT COALESCE(SUM(d.amount), 0) AS total
    FROM jackpot_deposits d
    LEFT JOIN jackpot_settings s ON s.id = 1
    WHERE d.status = 'approved'
      AND (s.fund_reset_at IS NULL OR d.reviewed_at > s.fund_reset_at)
  `;
  return Number(rows[0]?.total || 0);
}

export async function getJackpotLeaderboard(): Promise<JackpotLeaderboardRow[]> {
  const rows = await sql`
    SELECT
      u.telegram_id,
      u.first_name,
      u.username,
      COALESCE(SUM(p.points_earned), 0)::int AS total_points,
      COUNT(CASE WHEN p.points_earned = 5 THEN 1 END)::int AS exact_hits,
      COUNT(p.id)::int AS predictions_count
    FROM challenge_users u
    INNER JOIN challenge_predictions p ON p.user_id = u.id
    INNER JOIN challenge_matches m ON m.id = p.match_id
    INNER JOIN challenge_periods cp ON cp.id = m.period_id
    WHERE cp.is_active = TRUE
    GROUP BY u.id, u.telegram_id, u.first_name, u.username
    HAVING COALESCE(SUM(p.points_earned), 0) > 0
    ORDER BY total_points DESC, exact_hits DESC, predictions_count ASC
  `;
  return rows.map((r) => ({
    telegram_id: String(r.telegram_id),
    first_name: String(r.first_name || "مشارك"),
    username: r.username ? String(r.username) : null,
    total_points: Number(r.total_points || 0),
    exact_hits: Number(r.exact_hits || 0),
    predictions_count: Number(r.predictions_count || 0),
  }));
}

export function formatPaymentMethodAr(method: PaymentMethod): string {
  return method === "sham_cash" ? "شام كاش" : "سيريتل كاش";
}

export function formatSyp(amount: number): string {
  return new Intl.NumberFormat("en-US").format(Math.round(amount));
}

export async function sendTelegramDepositNotification(deposit: {
  id: number;
  user_name: string;
  username: string | null;
  telegram_id: string;
  payment_method: PaymentMethod;
  amount: number;
  transaction_ref: string;
}): Promise<number | null> {
  const token = getBotToken();
  if (!token) {
    console.error("Telegram bot token is missing in environment variables");
    return null;
  }

  const methodLabel = formatPaymentMethodAr(deposit.payment_method);
  const usernameLine = deposit.username ? `@${escapeHtml(deposit.username)}` : "بدون يوزر";
  const text = [
    "💰 <b>طلب إيداع جديد في جاكبوت التوقعات</b>",
    "",
    `🆔 رقم الطلب: <code>#${deposit.id}</code>`,
    `👤 المستخدم: <b>${escapeHtml(deposit.user_name)}</b> (${usernameLine})`,
    `🔢 Telegram ID: <code>${escapeHtml(deposit.telegram_id)}</code>`,
    `💳 طريقة الدفع: <b>${methodLabel}</b>`,
    `💵 المبلغ: <b>${formatSyp(deposit.amount)} ل.س قديمة</b>`,
    `🧾 رقم العملية: <code>${escapeHtml(deposit.transaction_ref)}</code>`,
  ].join("\n");

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: ADMIN_TELEGRAM_ID,
      text,
      parse_mode: "HTML",
      reply_markup: {
        inline_keyboard: [
          [
            { text: "✅ موافقة وإضافة للصندوق", callback_data: `jp_approve:${deposit.id}` },
            { text: "❌ رفض", callback_data: `jp_reject:${deposit.id}` },
          ],
        ],
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error("Telegram sendMessage failed:", res.status, errText);
    return null;
  }
  const data = await res.json();
  return data?.result?.message_id ?? null;
}

export async function answerTelegramCallback(callbackQueryId: string, text: string) {
  const token = getBotToken();
  if (!token) return;
  await fetch(`https://api.telegram.org/bot${token}/answerCallbackQuery`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      callback_query_id: callbackQueryId,
      text,
      show_alert: false,
    }),
  });
}

export async function editTelegramMessageText(messageId: number, text: string) {
  const token = getBotToken();
  if (!token) return;
  const htmlText = text
    .replace(/\*([^*]+)\*/g, "<b>$1</b>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
  const res = await fetch(`https://api.telegram.org/bot${token}/editMessageText`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: ADMIN_TELEGRAM_ID,
      message_id: messageId,
      text: htmlText,
      parse_mode: "HTML",
    }),
  });
  if (!res.ok) {
    console.error("Telegram editMessageText failed:", res.status, await res.text());
  }
}