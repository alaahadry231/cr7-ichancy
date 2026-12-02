"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Trophy, Bot, Home } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();

  const links = [
    { href: "/", label: "الرئيسية", icon: Home },
    { href: "/packages", label: "البكجات الرياضية", icon: Trophy },
    { href: "/bots", label: "البوتات", icon: Bot },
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

        {/* زر لوحة التحكم (مخفي في الجوال حالياً) */}
        <div className="hidden md:block">
          <Link 
            href="/admin" 
            className="text-xs text-gray-500 hover:text-primary transition-colors border border-border px-3 py-1.5 rounded-md hover:border-primary"
          >
            لوحة التحكم
          </Link>
        </div>
      </div>
    </header>
  );
}