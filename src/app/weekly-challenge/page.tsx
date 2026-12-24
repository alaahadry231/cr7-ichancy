export const instant = false;

import { Suspense } from "react";
import JackpotDepositModal from "@/components/JackpotDepositModal";
import WeeklyChallengeClient from "./WeeklyChallengeClient";

export default function WeeklyChallengePage() {
  return (
    <>
      <div className="container mx-auto px-4 pt-6 text-center" dir="rtl">
        <JackpotDepositModal />
      </div>
      <Suspense
        fallback={
          <div className="container mx-auto px-4 py-16 text-center text-gray-400">
            جاري تحميل تحدي التوقعات...
          </div>
        }
      >
        <WeeklyChallengeClient />
      </Suspense>
    </>
  );
}