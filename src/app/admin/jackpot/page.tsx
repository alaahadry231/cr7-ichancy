import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/jackpot";
import JackpotAdminClient from "./JackpotAdminClient";

export const instant = false;

export default async function JackpotAdminPage() {
  const isAdmin = await getAdminSession();
  if (!isAdmin) {
    redirect("/login");
  }
  return <JackpotAdminClient />;
}