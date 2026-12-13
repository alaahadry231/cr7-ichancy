import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";

const secretKey = process.env.JWT_SECRET;
const key = new TextEncoder().encode(secretKey);

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("challenge_session")?.value;

    if (!token) {
      return NextResponse.json({ user: null });
    }

    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    const userId = payload.userId;

    const user = await sql`SELECT * FROM challenge_users WHERE id = ${userId}`;

    if (user.length === 0) {
      return NextResponse.json({ user: null });
    }

    return NextResponse.json({ user: user[0] });
  } catch {
    return NextResponse.json({ user: null });
  }
}