export const instant = false;

import { redirect } from "next/navigation";
import { requireAdminSession } from "@/lib/admin-auth";
import ChallengeUsersClient from "./ChallengeUsersClient";

export default async function AdminUsersPage() {
  const admin = await requireAdminSession();
  if (!admin) {
    redirect("/admin/login");
  }

  return <ChallengeUsersClient />;
}
