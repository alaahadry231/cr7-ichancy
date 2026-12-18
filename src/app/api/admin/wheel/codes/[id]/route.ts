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

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const codeId = Number(id);
    const body = await request.json();
    const isClaimed = Boolean(body?.is_claimed);

    await sql`
      UPDATE wheel_codes SET is_claimed = ${isClaimed} WHERE id = ${codeId}
    `;
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PATCH wheel code error:", error);
    return NextResponse.json({ error: "تعذر التحديث" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const codeId = Number(id);
    await sql`DELETE FROM wheel_codes WHERE id = ${codeId}`;
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE wheel code error:", error);
    return NextResponse.json({ error: "تعذر الحذف" }, { status: 500 });
  }
}