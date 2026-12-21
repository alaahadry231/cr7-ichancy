import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const page = String(body?.page || "/");
    const source = body?.source === "app" ? "app" : "web";
    const deviceId = body?.deviceId ? String(body.deviceId).slice(0, 120) : null;
    const ip = request.headers.get("x-forwarded-for") || "unknown";
    const userAgent = request.headers.get("user-agent") || "unknown";

    try {
      await sql`
        INSERT INTO site_visits (page, ip, user_agent, source, device_id)
        VALUES (${page}, ${ip}, ${userAgent}, ${source}, ${deviceId})
      `;
    } catch {
      // في حال لم تُضف الأعمدة بعد
      await sql`
        INSERT INTO site_visits (page, ip, user_agent)
        VALUES (${page}, ${ip}, ${userAgent})
      `;
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}