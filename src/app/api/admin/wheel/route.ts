import crypto from "crypto";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { sql } from "@/lib/db";
import { decrypt } from "@/lib/auth";

async function isAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;
  if (!token) return false;
  const session = await decrypt(token);
  return session?.role === "admin";
}

function generateCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const part = (len: number) =>
    Array.from(crypto.randomBytes(len))
      .map((b) => chars[b % chars.length])
      .join("");
  return `CR7-${part(4)}-${part(4)}`;
}

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    let isEnabled = true;
    try {
      const statusRows = await sql`
        SELECT is_enabled FROM wheel_status WHERE id = 1 LIMIT 1
      `;
      if (statusRows.length > 0) {
        isEnabled = Boolean(statusRows[0].is_enabled);
      }
    } catch {
      isEnabled = true;
    }

    const settings = await sql`
      SELECT id, prize_amount, label, weight, color, sort_order
      FROM wheel_settings
      ORDER BY sort_order ASC
    `;
    const codes = await sql`
      SELECT
        id, code, note, is_used, used_at, prize_won, prize_label,
        winner_telegram_id, winner_name, winner_username, winner_photo_url,
        is_claimed, created_at
      FROM wheel_codes
      ORDER BY is_used ASC, COALESCE(used_at, created_at) DESC
      LIMIT 200
    `;
    return NextResponse.json({ isEnabled, settings, codes });
  } catch (error) {
    console.error("GET /api/admin/wheel error:", error);
    return NextResponse.json({ error: "خطأ في الخادم" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const count = Math.min(50, Math.max(1, Number(body?.count || 1)));
    const note = String(body?.note || "").trim().slice(0, 120);

    const created: string[] = [];
    for (let i = 0; i < count; i++) {
      const code = generateCode();
      await sql`
        INSERT INTO wheel_codes (code, note)
        VALUES (${code}, ${note})
        ON CONFLICT (code) DO NOTHING
      `;
      created.push(code);
    }

    return NextResponse.json({ success: true, created });
  } catch (error) {
    console.error("POST /api/admin/wheel error:", error);
    return NextResponse.json({ error: "تعذر توليد الأكواد" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const items = Array.isArray(body?.settings) ? body.settings : [];
    for (const item of items) {
      const id = Number(item.id);
      const weight = Math.max(0, Number(item.weight || 0));
      if (Number.isInteger(id) && id > 0) {
        await sql`
          UPDATE wheel_settings SET weight = ${weight} WHERE id = ${id}
        `;
      }
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PUT /api/admin/wheel error:", error);
    return NextResponse.json({ error: "تعذر حفظ النسب" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const isEnabled = Boolean(body?.isEnabled);

    await sql`
      INSERT INTO wheel_status (id, is_enabled, updated_at)
      VALUES (1, ${isEnabled}, NOW())
      ON CONFLICT (id)
      DO UPDATE SET is_enabled = ${isEnabled}, updated_at = NOW()
    `;

    return NextResponse.json({ success: true, isEnabled });
  } catch (error) {
    console.error("PATCH /api/admin/wheel error:", error);
    return NextResponse.json({ error: "تعذر تحديث حالة الصفحة" }, { status: 500 });
  }
}