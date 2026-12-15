export const instant = false;

import { Suspense } from "react";
import WeeklyChallengeClient from "./WeeklyChallengeClient";

export default function WeeklyChallengePage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-16 text-center text-gray-400">
          جاري تحميل تحدي التوقعات...
        </div>
      }
    >
      <WeeklyChallengeClient />
    </Suspense>
  );
}
