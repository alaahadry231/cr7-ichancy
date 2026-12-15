export const instant = false;

import { redirect } from "next/navigation";
import { requireAdminSession } from "@/lib/admin-auth";
import ChallengeAdminClient from "./ChallengeAdminClient";

export default async function AdminChallengePage() {
  const admin = await requireAdminSession();
  if (!admin) {
    redirect("/admin/login");
  }

  return <ChallengeAdminClient />;
}
