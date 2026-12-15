import { cookies } from "next/headers";
import { decrypt } from "@/lib/auth";

export async function requireAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;
  if (!token) return null;

  const payload = await decrypt(token);
  if (!payload || payload.role !== "admin") return null;

  return payload;
}
