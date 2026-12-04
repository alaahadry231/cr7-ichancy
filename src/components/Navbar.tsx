"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Trophy, Bot, Home, Send, Users, User } from "lucide-react";
import NotificationBell from "./NotificationBell";

export default function Navbar() {
  const pathname = usePathname();

  const links = [
    { href: "/", label: "الرئيسية", icon: Home },
    { href: "/packages", label: "البكجات الرياضية", icon: Trophy },
    { href: "/bots", label: "البوتات", icon: Bot },
    { href: "/about", label: "من نحن", icon: User },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        
        {/* الشعار */}
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl font-cairo font-extrabold text-primary">
            CR7 <span className="text-foreground">ICHANCY</span>
          </span>
        </Link>

        {/* روابط التنقل */}
        <nav className="hidden md:flex items-center gap-6">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary ${
                  isActive ? "text-primary" : "text-gray-400"
                }`}
              >
                <Icon size={18} />
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* أيقونات التواصل + الإشعارات + زر لوحة التحكم */}
        <div className="flex items-center gap-3">
          {/* الجرس */}
          <NotificationBell />

          <a href="https://t.me/ichancycr7" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary transition-colors" title="قناة التلغرام">
            <Send size={20} />
          </a>
          <a href="https://t.me/group_cr7" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary transition-colors" title="كروب التلغرام">
            <Users size={20} />
          </a>
          <a href="https://t.me/AlFares7" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary transition-colors" title="حساب المطور">
            <User size={20} />
          </a>
          
          <Link 
            href="/admin" 
            className="hidden md:block text-xs text-gray-500 hover:text-primary transition-colors border border-border px-3 py-1.5 rounded-md hover:border-primary mr-2"
          >
            لوحة التحكم
          </Link>
        </div>
      </div>
    </header>
  );
}