import { Suspense } from "react";
import WeeklyChallengeClient from "./WeeklyChallengeClient";

export const instant = false;

export default function WeeklyChallengePage() {
  return (
    <Suspense fallback={<div className="container mx-auto px-4 py-12 text-center text-gray-400">جاري التحميل...</div>}>
      <WeeklyChallengeClient />
    </Suspense>
  );
}