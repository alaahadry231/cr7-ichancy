import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const postId = Number(id);
    if (!Number.isInteger(postId) || postId <= 0) {
      return NextResponse.json({ error: "معرف غير صالح" }, { status: 400 });
    }

    const body = await request.json();
    const visitorId = String(body?.visitorId || "").trim();
    if (!visitorId || visitorId.length > 120) {
      return NextResponse.json({ error: "معرف الزائر مطلوب" }, { status: 400 });
    }

    const existing = await sql`
      SELECT id FROM our_packages_likes
      WHERE post_id = ${postId} AND visitor_id = ${visitorId}
      LIMIT 1
    `;

    let liked = false;
    if (existing.length > 0) {
      await sql`
        DELETE FROM our_packages_likes
        WHERE post_id = ${postId} AND visitor_id = ${visitorId}
      `;
      liked = false;
    } else {
      await sql`
        INSERT INTO our_packages_likes (post_id, visitor_id)
        VALUES (${postId}, ${visitorId})
        ON CONFLICT (post_id, visitor_id) DO NOTHING
      `;
      liked = true;
    }

    const countRes = await sql`
      SELECT COUNT(*)::int AS count FROM our_packages_likes
      WHERE post_id = ${postId}
    `;

    return NextResponse.json({
      liked,
      likes_count: Number(countRes[0]?.count || 0),
    });
  } catch (error) {
    console.error("POST /api/our-packages/[id]/like error:", error);
    return NextResponse.json(
      { error: "تعذر تحديث الإعجاب" },
      { status: 500 }
    );
  }
}
