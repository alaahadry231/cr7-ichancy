import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { requireAdminSession } from "@/lib/admin-auth";

async function ensureActivePeriod() {
  const existing = await sql`
    SELECT * FROM challenge_periods
    WHERE is_active = TRUE
    ORDER BY id DESC
    LIMIT 1
  `;
  if (existing.length > 0) return existing[0];

  const created = await sql`
    INSERT INTO challenge_periods (title, start_date, end_date, is_active)
    VALUES ('الدورة الأولى', NOW(), NOW() + INTERVAL '10 days', TRUE)
    RETURNING *
  `;
  return created[0];
}

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const activePeriod = await ensureActivePeriod();

    const matches = await sql`
      SELECT
        m.*,
        COUNT(p.id)::int AS predictions_count
      FROM challenge_matches m
      LEFT JOIN challenge_predictions p ON p.match_id = m.id
      WHERE m.period_id = ${activePeriod.id}
      GROUP BY m.id
      ORDER BY m.match_time DESC
    `;

    const periods = await sql`
      SELECT * FROM challenge_periods
      ORDER BY id DESC
      LIMIT 10
    `;

    return NextResponse.json({ activePeriod, periods, matches });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "خطأ في الخادم" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      external_match_id,
      home_team,
      away_team,
      home_logo,
      away_logo,
      competition,
      match_time,
    } = body;

    if (!external_match_id || !home_team || !away_team || !match_time) {
      return NextResponse.json({ error: "بيانات المباراة ناقصة" }, { status: 400 });
    }

    const activePeriod = await ensureActivePeriod();

    const existing = await sql`
      SELECT id FROM challenge_matches WHERE external_match_id = ${String(external_match_id)} LIMIT 1
    `;
    if (existing.length > 0) {
      return NextResponse.json({ error: "هذه المباراة مضافة مسبقاً للتحدي" }, { status: 409 });
    }

    const inserted = await sql`
      INSERT INTO challenge_matches (
        period_id,
        external_match_id,
        home_team,
        away_team,
        home_logo,
        away_logo,
        competition,
        match_time,
        status
      )
      VALUES (
        ${activePeriod.id},
        ${String(external_match_id)},
        ${String(home_team)},
        ${String(away_team)},
        ${home_logo || null},
        ${away_logo || null},
        ${competition || null},
        ${new Date(match_time).toISOString()},
        'pending'
      )
      RETURNING *
    `;

    return NextResponse.json({ success: true, match: { ...inserted[0], predictions_count: 0 } });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "فشل إضافة المباراة" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "معرف المباراة غير صالح" }, { status: 400 });
  }

  try {
    await sql`DELETE FROM challenge_matches WHERE id = ${id}`;
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "فشل حذف المباراة" }, { status: 500 });
  }
}
