export const instant = false;

import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Bot,
  Box,
  Coins,
  ExternalLink,
  Flame,
  Gift,
  Image as ImageIcon,
  Radio,
  Send,
  ShieldCheck,
  Trophy,
  User,
  Users,
} from "lucide-react";
import { getLatestPackages } from "@/lib/queries/packages";
import { getPinnedBots } from "@/lib/queries/bots";
import PackageCard from "@/components/PackageCard";

const sections = [
  {
    href: "/matches",
    title: "المباريات",
    description: "تابع مباريات اليوم والغد أول بأول مع التفاصيل والتوقيتات والتحليل.",
    icon: Trophy,
  },
  {
    href: "/packages",
    title: "البكجات",
    description: "أقوى البكجات المختارة بعناية والمحدثة يومياً مباشرة من المنصة.",
    icon: Box,
  },
  {
    href: "/our-packages",
    title: "معرض بكجاتنا",
    description: "شوف نتائج بكجاتنا الرابحة وشاركنا إعجابك وتعليقك.",
    icon: ImageIcon,
  },
  {
    href: "/bots",
    title: "البوتات",
    description: "أدوات وبوتات تيليغرام سريعة لتسهيل التحليل والخدمات.",
    icon: Bot,
  },
  {
    href: "/weekly-challenge",
    title: "تحدي التوقعات",
    description: "توقع نتيجة مباراة اليوم، اجمع النقاط وتصدّر قائمة المنافسة.",
    icon: Award,
  },
  {
    href: "/jackpot",
    title: "جاكبوت التوقعات",
    description: "تابع رصيد صندوق الجاكبوت وترتيب أصحاب النقاط أولاً بأول.",
    icon: Coins,
  },
  {
    href: "/wheel",
    title: "عجلة الجوائز",
    description: "دوّر عجلة الحظ باستخدام كودك الخاص واربح جوائز فورية.",
    icon: Gift,
  },
];

const telegramLinks = [
  {
    title: "القناة الرسمية",
    handle: "@AshrafTek_Ichancy1",
    href: "https://t.me/AshrafTek_Ichancy1",
    icon: Send,
  },
  {
    title: "كروب المناقشة",
    handle: "@AshrafTek_Ichancy2",
    href: "https://t.me/AshrafTek_Ichancy2",
    icon: Users,
  },
  {
    title: "قناة البث المباشر",
    handle: "@AshrafTek_Live",
    href: "https://t.me/AshrafTek_Live",
    icon: Radio,
  },
  {
    title: "التواصل الشخصي",
    handle: "@AshrafTek_Ichancy",
    href: "https://t.me/AshrafTek_Ichancy",
    icon: User,
  },
];

export default async function Home() {
  const latestPackages = await getLatestPackages(3);
  const pinnedBots = await getPinnedBots(3);

  return (
    <div className="container mx-auto space-y-16 px-4 py-10" dir="rtl">
      {/* الهيرو المركزي */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-surface/90 px-6 py-14 text-center shadow-2xl md:py-20">
        <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />

        <div className="relative z-10 flex flex-col items-center">
          <div className="mb-7 rounded-full border-2 border-primary/70 p-1.5 shadow-[0_0_32px_rgba(56,189,248,0.45)]">
            <img
              src="/icons/icon-512.png"
              alt="AshrafTek Ichancy"
              className="h-32 w-32 rounded-full object-cover md:h-40 md:w-40"
            />
          </div>

          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/35 bg-primary/10 px-4 py-1.5 text-xs font-bold text-primary">
            <Flame size={14} />
            المنصة الرسمية لمتابعة المباريات والبكجات
          </div>

          <h1 className="font-cairo text-4xl font-extrabold tracking-tight text-white md:text-6xl">
            ASHRAF TEK
          </h1>
          <p className="mt-1 font-cairo text-2xl font-extrabold text-primary md:text-3xl">
            Ichancy
          </p>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-silver md:text-base">
            تابع مباريات اليوم والغد وتحليلها، أقوى البكجات اليومية ونتائجها الموثقة، بوتات تيليغرام، تحدي وجاكبوت التوقعات، وعجلة الجوائز في مكان واحد.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="https://t.me/AshrafTek_Ichancy1"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-extrabold text-[#08121b] shadow-[0_0_22px_rgba(56,189,248,0.4)] transition hover:bg-primary-hover"
            >
              <Send size={16} />
              انضم للقناة الآن
            </a>
            <Link
              href="/packages"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-6 py-3 text-sm font-bold text-white transition hover:border-primary/50 hover:text-primary"
            >
              <Box size={16} />
              تصفح البكجات
            </Link>
            <Link
              href="/matches"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-6 py-3 text-sm font-bold text-white transition hover:border-primary/50 hover:text-primary"
            >
              <Trophy size={16} />
              مباريات اليوم
            </Link>
          </div>
        </div>
      </section>

      {/* أقسام المنصة */}
      <section>
        <div className="mb-8 flex items-center gap-4">
          <h2 className="shrink-0 font-cairo text-2xl font-extrabold text-white">
            أقسام المنصة
          </h2>
          <div className="h-px flex-1 bg-gradient-to-l from-primary/70 via-primary/20 to-transparent" />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <Link
                key={section.href}
                href={section.href}
                className="group flex flex-col justify-between rounded-2xl border border-border bg-surface p-6 transition-all hover:border-primary/60 hover:bg-card hover:shadow-[0_0_20px_rgba(56,189,248,0.12)]"
              >
                <div>
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary transition group-hover:scale-105">
                    <Icon size={22} />
                  </div>
                  <h3 className="font-cairo text-lg font-bold text-white group-hover:text-primary">
                    {section.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-silver">
                    {section.description}
                  </p>
                </div>

                <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-primary">
                  تصفح القسم
                  <ArrowLeft
                    size={14}
                    className="transition-transform group-hover:-translate-x-1"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* أحدث البكجات */}
      {latestPackages.length > 0 && (
        <section>
          <div className="mb-8 flex items-center justify-between gap-4">
            <h2 className="shrink-0 font-cairo text-2xl font-extrabold text-white">
              أحدث البكجات
            </h2>
            <div className="h-px flex-1 bg-gradient-to-l from-primary/70 via-primary/20 to-transparent" />
            <Link
              href="/packages"
              className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-primary hover:text-primary-hover"
            >
              عرض الكل <ArrowLeft size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {latestPackages.map((pkg: any) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        </section>
      )}

      {/* البوتات المميزة */}
      {pinnedBots.length > 0 && (
        <section>
          <div className="mb-8 flex items-center justify-between gap-4">
            <h2 className="shrink-0 font-cairo text-2xl font-extrabold text-white">
              البوتات المميزة
            </h2>
            <div className="h-px flex-1 bg-gradient-to-l from-primary/70 via-primary/20 to-transparent" />
            <Link
              href="/bots"
              className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-primary hover:text-primary-hover"
            >
              عرض الكل <ArrowLeft size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {pinnedBots.map((bot: any) => (
              <div
                key={bot.id}
                className="flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-primary/60 hover:bg-card"
              >
                <div className="mb-4 flex items-center gap-4">
                  {bot.image_url ? (
                    <img
                      src={bot.image_url}
                      alt={bot.name}
                      className="h-16 w-16 shrink-0 rounded-full border border-border object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-border bg-background">
                      <Bot size={30} className="text-primary" />
                    </div>
                  )}
                  <div>
                    <h3 className="flex items-center gap-2 text-lg font-bold text-white">
                      {bot.name}
                      {bot.is_verified && (
                        <ShieldCheck size={18} className="text-emerald-400" />
                      )}
                    </h3>
                    <p className="text-xs text-silver">
                      {bot.is_verified ? "موثوق ومعتمد" : "غير معتمد"}
                    </p>
                  </div>
                </div>
                <a
                  href={bot.telegram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-bold text-[#08121b] transition hover:bg-primary-hover"
                >
                  الانتقال إلى البوت
                  <ExternalLink size={16} />
                </a>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* روابطنا الرسمية على تيليغرام */}
      <section>
        <div className="mb-8 flex items-center gap-4">
          <h2 className="shrink-0 font-cairo text-2xl font-extrabold text-white">
            روابطنا الرسمية على تيليغرام
          </h2>
          <div className="h-px flex-1 bg-gradient-to-l from-primary/70 via-primary/20 to-transparent" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {telegramLinks.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3.5 rounded-2xl border border-border bg-surface p-5 transition-all hover:border-primary/60 hover:bg-card"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-[#08121b]">
                  <Icon size={20} />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-cairo text-sm font-bold text-white">
                    {item.title}
                  </p>
                  <p className="truncate text-xs text-silver" dir="ltr">
                    {item.handle}
                  </p>
                </div>
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
}
