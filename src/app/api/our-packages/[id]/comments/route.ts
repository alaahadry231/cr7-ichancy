import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { sql } from "@/lib/db";
import { decrypt } from "@/lib/auth";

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
    let authorName = String(body?.authorName || "").trim();
    const content = String(body?.content || "").trim();
    let authorAvatar: string | null = null;

    try {
      const cookieStore = await cookies();
      const challengeToken = cookieStore.get("challenge_session")?.value;
      if (challengeToken) {
        const payload = await decrypt(challengeToken);
        if (payload) {
          if (!authorName && (payload.firstName || payload.username)) {
            authorName = String(payload.firstName || payload.username);
          }
          if (payload.photoUrl) {
            authorAvatar = String(payload.photoUrl);
          }
        }
      }
    } catch {
      // تجاهل
    }

    if (!authorName || authorName.length > 60) {
      return NextResponse.json(
        { error: "يرجى كتابة الاسم (بحد أقصى 60 حرف)" },
        { status: 400 }
      );
    }

    if (!content || content.length > 500) {
      return NextResponse.json(
        { error: "يرجى كتابة التعليق (بحد أقصى 500 حرف)" },
        { status: 400 }
      );
    }

    const inserted = await sql`
      INSERT INTO our_packages_comments (post_id, author_name, author_avatar, content)
      VALUES (${postId}, ${authorName}, ${authorAvatar}, ${content})
      RETURNING id, post_id, author_name, author_avatar, content, created_at
    `;

    return NextResponse.json({ comment: inserted[0] });
  } catch (error) {
    console.error("POST /api/our-packages/[id]/comments error:", error);
    return NextResponse.json(
      { error: "تعذر إضافة التعليق" },
      { status: 500 }
    );
  }
}
