import { Suspense } from "react";
import AnalysisClient from "./AnalysisClient";

export const instant = false;

export default function AnalysisPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-12 text-center">
          <p className="text-[var(--text-secondary)]">جاري تحميل التحليل...</p>
        </div>
      }
    >
      <AnalysisClient params={params} />
    </Suspense>
  );
}