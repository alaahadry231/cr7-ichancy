import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { sql } from "@/lib/db";
import { decrypt } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const visitorId = searchParams.get("visitorId") || "";

    // جلب بيانات المستخدم إذا مسجل بتلغرام (لتعبئة الاسم تلقائياً بالتعليق)
    let currentUser: { name: string; avatar: string | null } | null = null;
    try {
      const cookieStore = await cookies();
      const challengeToken = cookieStore.get("challenge_session")?.value;
      if (challengeToken) {
        const payload = await decrypt(challengeToken);
        if (payload?.firstName || payload?.username) {
          currentUser = {
            name: String(payload.firstName || payload.username),
            avatar: payload.photoUrl ? String(payload.photoUrl) : null,
          };
        }
      }
    } catch {
      // تجاهل في حال عدم وجود جلسة
    }

    const posts = await sql`
      SELECT
        p.id,
        p.image_url,
        p.caption,
        p.created_at,
        COUNT(DISTINCT l.id)::int AS likes_count,
        BOOL_OR(l.visitor_id = ${visitorId}) AS liked_by_me
      FROM our_packages_posts p
      LEFT JOIN our_packages_likes l ON l.post_id = p.id
      GROUP BY p.id
      ORDER BY p.created_at DESC
    `;

    const comments = await sql`
      SELECT id, post_id, author_name, author_avatar, content, created_at
      FROM our_packages_comments
      ORDER BY created_at ASC
    `;

    const commentsByPost = new Map<number, typeof comments>();
    for (const comment of comments) {
      const pid = Number(comment.post_id);
      if (!commentsByPost.has(pid)) commentsByPost.set(pid, []);
      commentsByPost.get(pid)!.push(comment);
    }

    const formattedPosts = posts.map((post: any) => ({
      id: Number(post.id),
      image_url: post.image_url,
      caption: post.caption,
      created_at: post.created_at,
      likes_count: Number(post.likes_count || 0),
      liked_by_me: Boolean(post.liked_by_me),
      comments: commentsByPost.get(Number(post.id)) || [],
    }));

    return NextResponse.json({ posts: formattedPosts, currentUser });
  } catch (error) {
    console.error("GET /api/our-packages error:", error);
    return NextResponse.json(
      { error: "تعذر تحميل المنشورات" },
      { status: 500 }
    );
  }
}
