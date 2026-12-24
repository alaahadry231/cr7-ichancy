import Link from "next/link";
import { getAdminSession, getJackpotSettings } from "@/lib/jackpot";
import JackpotClient from "./JackpotClient";

export const instant = false;

export default async function JackpotPage() {
  const [settings, isAdmin] = await Promise.all([
    getJackpotSettings(),
    getAdminSession(),
  ]);

  if (!settings.is_visible && !isAdmin) {
    return (
      <main
        className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-4 text-center"
        dir="rtl"
      >
        <div className="rounded-3xl border border-[#4a1b22] bg-[#22090d] p-8 shadow-xl">
          <h1 className="mb-2 text-2xl font-extrabold text-amber-400">
            جاكبوت التوقعات قريباً
          </h1>
          <p className="mb-6 text-sm text-neutral-300">
            هذه الصفحة غير متاحة للمستخدمين حالياً، ترقبوا إطلاقها قريباً.
          </p>
          <Link
            href="/"
            className="inline-block rounded-xl bg-[#dc2626] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#b91c1c]"
          >
            العودة للرئيسية
          </Link>
        </div>
      </main>
    );
  }

  return <JackpotClient isHiddenPreview={!settings.is_visible && isAdmin} />;
}