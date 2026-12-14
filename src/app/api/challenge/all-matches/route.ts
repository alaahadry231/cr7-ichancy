import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET() {
  try {
    const matches = await sql`
      SELECT * FROM challenge_matches ORDER BY match_time DESC
    `;
    return NextResponse.json({ matches });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}