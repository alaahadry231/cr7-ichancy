import Link from "next/link";
import { Send, Wrench } from "lucide-react";
import { getJackpotSettings } from "@/lib/jackpot";
import JackpotClient from "./JackpotClient";

export const instant = false;

export default async function JackpotPage() {
  const settings = await getJackpotSettings();

  if (!settings.is_visible) {
    return (
      <main
        className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 text-center"
        dir="rtl"
      >
        <div className="w-full rounded-3xl border border-primary/35 bg-surface/95 p-8 shadow-[0_0_32px_rgba(56,189,248,0.15)]">
          <div className="mb-4 inline-flex items-center rounded-full border border-primary/35 bg-primary/10 px-4 py-1 text-xs font-bold text-primary">
            AshrafTek Ichancy VIP
          </div>
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-primary/40 bg-primary/10 text-primary shadow-[0_0_20px_rgba(56,189,248,0.2)]">
            <Wrench className="h-7 w-7" />
          </div>
          <h1 className="mb-2 font-cairo text-2xl font-black text-white">
            جاكبوت التوقعات قيد التطوير
          </h1>
          <p className="mb-7 text-sm leading-relaxed text-silver">
            نعمل حالياً على تجهيز وتحديث جاكبوت التوقعات لتجربة أفضل وأكثر حماساً. ترقّبوا إطلاقه قريباً!
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="rounded-xl bg-primary px-6 py-2.5 text-sm font-extrabold text-[#08121b] shadow-[0_0_18px_rgba(56,189,248,0.35)] transition hover:bg-primary-hover"
            >
              العودة للرئيسية
            </Link>
            <a
              href="https://t.me/AshrafTek_Ichancy1"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-2.5 text-sm font-bold text-white transition hover:border-primary/50 hover:text-primary"
            >
              <Send className="h-4 w-4 text-primary" />
              تابعنا على تيليغرام
            </a>
          </div>
        </div>
      </main>
    );
  }

  return <JackpotClient isHiddenPreview={false} />;
}
