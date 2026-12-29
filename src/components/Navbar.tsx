"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Trophy,
  Bot,
  Home,
  Send,
  Users,
  User,
  Menu,
  X,
  Calendar,
  CalendarDays,
  Award,
  Image as ImageIcon,
  Gift,
  Coins,
} from "lucide-react";
import NotificationBell from "./NotificationBell";

export default function Navbar() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const links = [
    { href: "/", label: "الرئيسية", icon: Home },
    { href: "/matches", label: "مباريات اليوم", icon: Calendar },
    { href: "/matches/tomorrow", label: "مباريات الغد", icon: CalendarDays },
    { href: "/weekly-challenge", label: "تحدي التوقعات", icon: Award },
    { href: "/jackpot", label: "الجاكبوت", icon: Coins },
    { href: "/wheel", label: "عجلة الجوائز", icon: Gift },
    { href: "/packages", label: "البكجات الرياضية", icon: Trophy },
    { href: "/our-packages", label: "بكجاتنا", icon: ImageIcon },
    { href: "/bots", label: "البوتات", icon: Bot },
    { href: "/about", label: "من نحن", icon: User },
  ];

  const socialLinks = [
    { href: "https://t.me/AshrafTek_Ichancy1", icon: Send, label: "قناة التلغرام" },
    { href: "https://t.me/AshrafTek_Ichancy2", icon: Users, label: "كروب التلغرام" },
    { href: "https://t.me/AshrafTek_Ichancy", icon: User, label: "حساب المطور" },
  ];

  return (
    <header className="sticky top-0 z-[100] w-full border-b border-border bg-background/85 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        
        {/* الشعار الجديد */}
        <Link
          href="/"
          className="flex items-center gap-2.5 z-50"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <img
            src="/icons/icon-192.png"
            alt="AshrafTek Ichancy"
            className="w-10 h-10 rounded-full object-cover border border-amber-400/50 shadow-[0_0_12px_rgba(220,38,38,0.35)]"
          />
          <span className="text-xl md:text-2xl font-cairo font-extrabold text-primary">
            AshrafTek <span className="text-foreground">Ichancy</span>
          </span>
        </Link>

        {/* روابط التنقل - للكمبيوتر */}
        <nav className="hidden md:flex items-center gap-4">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-primary whitespace-nowrap ${
                  isActive ? "text-primary" : "text-gray-300"
                }`}
              >
                <Icon size={17} />
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* أيقونات التواصل والإشعارات - للكمبيوتر */}
        <div className="hidden md:flex items-center gap-3">
          <NotificationBell />
          {socialLinks.map((social, idx) => {
            const Icon = social.icon;
            return (
              <a
                key={idx}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-300 hover:text-primary transition-colors"
                title={social.label}
              >
                <Icon size={20} />
              </a>
            );
          })}
          <Link
            href="/admin"
            className="text-xs text-gray-300 hover:text-primary transition-colors border border-border px-3 py-1.5 rounded-md hover:border-primary mr-2"
          >
            لوحة التحكم
          </Link>
        </div>

        {/* أزرار الموبايل */}
        <div className="flex md:hidden items-center gap-3">
          <NotificationBell />
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="text-white p-1 z-50 relative"
          >
            {isMobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>

      {/* القائمة الجانبية للموبايل */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-16 right-0 w-full h-[calc(100vh-4rem)] bg-background z-50 border-t border-border overflow-y-auto pb-20">
          <div className="p-4 space-y-2">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                    isActive ? "bg-primary/15 text-primary" : "text-gray-200 hover:bg-card"
                  }`}
                >
                  <Icon size={20} />
                  <span className="font-medium">{link.label}</span>
                </Link>
              );
            })}

            <div className="border-t border-border pt-4 mt-4">
              <p className="text-sm text-gray-400 mb-3 px-3">تواصل معنا</p>
              <div className="flex gap-2 px-3">
                {socialLinks.map((social, idx) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={idx}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 bg-card border border-border rounded-lg py-3 flex items-center justify-center text-gray-300 hover:text-primary transition-colors"
                    >
                      <Icon size={20} />
                    </a>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 px-3">
              <Link
                href="/admin"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block text-center bg-card border border-border text-gray-300 py-3 rounded-lg hover:text-primary transition-colors"
              >
                لوحة التحكم
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}