import { Suspense } from "react";
import MatchesTomorrowClient from "./MatchesTomorrowClient";

export const instant = false;

export default function MatchesTomorrowPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-12 text-center">
          <p className="text-[var(--text-secondary)]">جاري تحميل المباريات...</p>
        </div>
      }
    >
      <MatchesTomorrowClient />
    </Suspense>
  );
}