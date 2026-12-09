import { Suspense } from "react";
import MatchesClient from "./MatchesClient";

export const instant = false;

export default function MatchesPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-12 text-center">
          <p className="text-[var(--text-secondary)]">جاري تحميل المباريات...</p>
        </div>
      }
    >
      <MatchesClient />
    </Suspense>
  );
}