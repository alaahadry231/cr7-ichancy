import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
        const botId = Number((await params).id);
    const bots = await sql`
      SELECT b.*, COALESCE(json_agg(c.*) FILTER (WHERE c.id IS NOT NULL), '[]') as categories
      FROM bots b
      LEFT JOIN bot_categories bc ON b.id = bc.bot_id
      LEFT JOIN categories c ON bc.category_id = c.id
      WHERE b.id = ${botId}
      GROUP BY b.id
    `;
    
    if (bots.length === 0) {
      return NextResponse.json({ error: 'Bot not found' }, { status: 404 });
    }
    
    return NextResponse.json({ bot: bots[0] });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}