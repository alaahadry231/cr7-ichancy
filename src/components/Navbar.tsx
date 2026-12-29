"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Trophy,
  Bot,
  Home,
  Send,
  User,
  Menu,
  X,
  Calendar,
  Award,
  Image as ImageIcon,
  Gift,
  Coins,
  Shield,
} from "lucide-react";
import NotificationBell from "./NotificationBell";

const links = [
  { href: "/", label: "الرئيسية", icon: Home },
  { href: "/matches", label: "المباريات", icon: Calendar },
  { href: "/weekly-challenge", label: "التحدي", icon: Award },
  { href: "/jackpot", label: "الجاكبوت", icon: Coins },
  { href: "/wheel", label: "العجلة", icon: Gift },
  { href: "/packages", label: "البكجات", icon: Trophy },
  { href: "/our-packages", label: "بكجاتنا", icon: ImageIcon },
  { href: "/bots", label: "البوتات", icon: Bot },
  { href: "/about", label: "من نحن", icon: User },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-[100] w-full border-b border-border bg-background/85 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between gap-3 px-4">
        {/* الشعار */}
        <Link
          href="/"
          className="z-50 flex shrink-0 items-center gap-2.5"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <img
            src="/icons/icon-192.png"
            alt="AshrafTek Ichancy"
            className="h-10 w-10 rounded-full border border-primary/60 object-cover shadow-[0_0_14px_rgba(56,189,248,0.4)]"
          />
          <div className="flex flex-col leading-tight">
            <span className="font-cairo text-sm font-extrabold tracking-wide text-white sm:text-base">
              ASHRAF TEK
            </span>
            <span className="text-[11px] font-semibold text-primary">
              Ichancy
            </span>
          </div>
        </Link>

        {/* روابط التنقل - للكمبيوتر */}
        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all xl:text-sm ${
                  isActive
                    ? "border-primary/40 bg-primary/15 text-primary shadow-[0_0_12px_rgba(56,189,248,0.18)]"
                    : "border-transparent text-silver hover:bg-card hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* الإشعارات، الإدارة، والقناة - للكمبيوتر */}
        <div className="hidden shrink-0 items-center gap-2 md:flex">
          <NotificationBell />
          <Link
            href="/admin"
            title="لوحة التحكم"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-silver transition hover:border-primary/50 hover:text-primary"
          >
            <Shield size={17} />
          </Link>
          <a
            href="https://t.me/AshrafTek_Ichancy1"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-[#08121b] shadow-[0_0_16px_rgba(56,189,248,0.35)] transition hover:bg-primary-hover"
          >
            <Send size={14} />
            القناة
          </a>
        </div>

        {/* أزرار الموبايل */}
        <div className="flex items-center gap-2.5 md:hidden">
          <NotificationBell />
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="relative z-50 rounded-lg border border-border bg-card p-1.5 text-white"
            aria-label="القائمة"
          >
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* القائمة الجانبية للموبايل */}
      {isMobileMenuOpen && (
        <div className="absolute right-0 top-16 z-50 h-[calc(100vh-4rem)] w-full overflow-y-auto border-t border-border bg-background pb-20 md:hidden">
          <div className="space-y-2 p-4">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-xl border p-3 transition ${
                    isActive
                      ? "border-primary/40 bg-primary/15 text-primary"
                      : "border-transparent text-silver hover:bg-card hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  <span className="font-semibold">{link.label}</span>
                </Link>
              );
            })}

            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-border pt-4">
              <a
                href="https://t.me/AshrafTek_Ichancy1"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-[#08121b]"
              >
                <Send size={16} />
                القناة
              </a>
              <Link
                href="/admin"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 rounded-xl border border-border bg-card py-3 text-sm font-bold text-white"
              >
                <Shield size={16} />
                الإدارة
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
