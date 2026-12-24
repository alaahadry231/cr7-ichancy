import Link from "next/link";
import { Wrench } from "lucide-react";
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
        className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 text-center"
        dir="rtl"
      >
        <div className="w-full rounded-3xl border border-amber-500/40 bg-gradient-to-b from-[#2d0b10] to-[#140507] p-8 shadow-2xl">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-400">
            <Wrench className="h-7 w-7" />
          </div>
          <h1 className="mb-2 text-2xl font-black text-amber-400">
            جاكبوت التوقعات قيد التجهيز
          </h1>
          <p className="mb-6 text-sm leading-relaxed text-neutral-300">
            صفحة جاكبوت التوقعات مغلقة مؤقتاً للصيانة والتجهيز. ترقبوا إطلاقها قريباً!
          </p>
          <Link
            href="/"
            className="inline-block rounded-xl bg-[#dc2626] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#b91c1c]"
          >
            العودة للرئيسية
          </Link>
        </div>
      </main>
    );
  }

  return <JackpotClient isHiddenPreview={!settings.is_visible && isAdmin} />;
}