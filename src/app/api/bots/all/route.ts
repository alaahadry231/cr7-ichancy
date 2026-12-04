import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET() {
  try {
    const bots = await sql`SELECT id, name FROM bots ORDER BY name ASC`;
    return NextResponse.json({ bots });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}