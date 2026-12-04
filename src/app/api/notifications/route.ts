import { NextResponse } from 'next/server';
import { getActiveNotifications } from '@/lib/queries/notifications';

export async function GET() {
  try {
    const notifications = await getActiveNotifications(5);
    return NextResponse.json({ notifications });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}