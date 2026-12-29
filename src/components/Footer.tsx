import Link from "next/link";
import { Radio, Send, User, Users } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-surface/80" dir="rtl">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          {/* الشعار والوصف */}
          <div>
            <div className="mb-4 flex items-center gap-3">
              <img
                src="/icons/icon-192.png"
                alt="AshrafTek Ichancy"
                className="h-12 w-12 rounded-full border border-primary/60 object-cover shadow-[0_0_16px_rgba(56,189,248,0.35)]"
              />
              <div className="flex flex-col leading-tight">
                <span className="font-cairo text-lg font-extrabold text-white">
                  ASHRAF TEK
                </span>
                <span className="text-xs font-semibold text-primary">
                  Ichancy
                </span>
              </div>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-silver">
              منصتك الشاملة للمباريات والتحليل، البكجات، البوتات المعتمدة، التحديات، والجاكبوت على تيليغرام.
            </p>
          </div>

          {/* روابط سريعة */}
          <div>
            <h3 className="mb-4 font-cairo text-base font-bold text-white">
              روابط سريعة
            </h3>
            <ul className="space-y-2.5 text-sm text-silver">
              <li>
                <Link href="/" className="transition hover:text-primary">
                  الرئيسية
                </Link>
              </li>
              <li>
                <Link href="/matches" className="transition hover:text-primary">
                  مباريات اليوم والغد
                </Link>
              </li>
              <li>
                <Link href="/packages" className="transition hover:text-primary">
                  البكجات
                </Link>
              </li>
              <li>
                <Link href="/our-packages" className="transition hover:text-primary">
                  معرض بكجاتنا
                </Link>
              </li>
              <li>
                <Link href="/bots" className="transition hover:text-primary">
                  البوتات
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition hover:text-primary">
                  من نحن
                </Link>
              </li>
            </ul>
          </div>

          {/* تواصل معنا على تيليغرام */}
          <div>
            <h3 className="mb-4 font-cairo text-base font-bold text-white">
              تواصل معنا على تيليغرام
            </h3>
            <ul className="space-y-3 text-sm text-silver">
              <li>
                <a
                  href="https://t.me/AshrafTek_Ichancy1"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition hover:text-primary"
                >
                  <Send size={16} className="text-primary" />
                  القناة الرسمية
                </a>
              </li>
              <li>
                <a
                  href="https://t.me/AshrafTek_Ichancy2"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition hover:text-primary"
                >
                  <Users size={16} className="text-primary" />
                  كروب المناقشة
                </a>
              </li>
              <li>
                <a
                  href="https://t.me/AshrafTek_Live"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition hover:text-primary"
                >
                  <Radio size={16} className="text-primary" />
                  قناة البث المباشر
                </a>
              </li>
              <li>
                <a
                  href="https://t.me/AshrafTek_Ichancy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition hover:text-primary"
                >
                  <User size={16} className="text-primary" />
                  الحساب الشخصي (@AshrafTek_Ichancy)
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-border pt-6 text-center text-xs text-muted">
          © 2026 AshrafTek Ichancy — جميع الحقوق محفوظة.
        </div>
      </div>
    </footer>
  );
}
