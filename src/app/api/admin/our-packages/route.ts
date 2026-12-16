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

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const posts = await sql`
      SELECT
        p.id,
        p.image_url,
        p.caption,
        p.created_at,
        COUNT(DISTINCT l.id)::int AS likes_count
      FROM our_packages_posts p
      LEFT JOIN our_packages_likes l ON l.post_id = p.id
      GROUP BY p.id
      ORDER BY p.created_at DESC
    `;

    const comments = await sql`
      SELECT id, post_id, author_name, content, created_at
      FROM our_packages_comments
      ORDER BY created_at DESC
    `;

    const commentsByPost = new Map<number, typeof comments>();
    for (const c of comments) {
      const pid = Number(c.post_id);
      if (!commentsByPost.has(pid)) commentsByPost.set(pid, []);
      commentsByPost.get(pid)!.push(c);
    }

    const data = posts.map((p: any) => ({
      id: Number(p.id),
      image_url: p.image_url,
      caption: p.caption,
      created_at: p.created_at,
      likes_count: Number(p.likes_count || 0),
      comments: commentsByPost.get(Number(p.id)) || [],
    }));

    return NextResponse.json({ posts: data });
  } catch (error) {
    console.error("GET /api/admin/our-packages error:", error);
    return NextResponse.json({ error: "خطأ في الخادم" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const imageUrl = String(body?.imageUrl || "").trim();
    const caption = String(body?.caption || "").trim();

    if (!imageUrl || (!imageUrl.startsWith("http://") && !imageUrl.startsWith("https://"))) {
      return NextResponse.json(
        { error: "يرجى إدخال رابط صورة صحيح يبدأ بـ http:// أو https://" },
        { status: 400 }
      );
    }

    const inserted = await sql`
      INSERT INTO our_packages_posts (image_url, caption)
      VALUES (${imageUrl}, ${caption})
      RETURNING id, image_url, caption, created_at
    `;

    return NextResponse.json({ post: inserted[0] });
  } catch (error) {
    console.error("POST /api/admin/our-packages error:", error);
    return NextResponse.json({ error: "تعذر نشر البكج" }, { status: 500 });
  }
}
