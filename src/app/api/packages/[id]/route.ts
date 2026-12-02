import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const pkgId = Number((await params).id);
    const packages = await sql`
      SELECT p.*, COALESCE(json_agg(pi.* ORDER BY pi.sort_order) FILTER (WHERE pi.id IS NOT NULL), '[]') as images
      FROM packages p
      LEFT JOIN package_images pi ON p.id = pi.package_id
      WHERE p.id = ${pkgId}
      GROUP BY p.id
    `;
    
    if (packages.length === 0) {
      return NextResponse.json({ error: 'Package not found' }, { status: 404 });
    }
    
    return NextResponse.json({ package: packages[0] });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}