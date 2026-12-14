import { Suspense } from "react";
import ChallengeAdminClient from "./ChallengeAdminClient";

export const instant = false;

export default function ChallengeAdminPage() {
  return (
    <Suspense fallback={<div className="text-center py-12 text-gray-400">جاري التحميل...</div>}>
      <ChallengeAdminClient />
    </Suspense>
  );
}