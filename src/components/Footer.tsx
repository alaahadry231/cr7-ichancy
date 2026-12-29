import Link from "next/link";
import { Send, Users, User } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-background/80 mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          
          {/* معلومات الموقع */}
          <div>
            <span className="text-xl font-cairo font-extrabold text-primary">
              AshrafTek <span className="text-foreground">Ichancy</span>
            </span>
            <p className="text-gray-500 text-sm mt-3 leading-relaxed">
              منصتك الأولى للبكجات الرياضية والبوتات المعتمدة. اكتشف، جرب، واربح معنا!
            </p>
          </div>
          
          {/* روابط سريعة */}
          <div>
            <h3 className="text-white font-bold mb-4">روابط سريعة</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link href="/" className="hover:text-primary transition-colors">الرئيسية</Link></li>
              <li><Link href="/packages" className="hover:text-primary transition-colors">البكجات الرياضية</Link></li>
              <li><Link href="/bots" className="hover:text-primary transition-colors">البوتات</Link></li>
              <li><Link href="/about" className="hover:text-primary transition-colors">من نحن</Link></li>
            </ul>
          </div>

          {/* التواصل */}
          <div>
            <h3 className="text-white font-bold mb-4">تواصل معنا</h3>
            <div className="flex gap-4">
              <a href="https://t.me/AshrafTek_Ichancy1" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-card border border-border flex items-center justify-center text-gray-400 hover:text-primary hover:border-primary transition-all" title="قناة التلغرام">
                <Send size={18} />
              </a>
              <a href="https://t.me/AshrafTek_Ichancy2" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-card border border-border flex items-center justify-center text-gray-400 hover:text-primary hover:border-primary transition-all" title="كروب التلغرام">
                <Users size={18} />
              </a>
              <a href="https://t.me/AshrafTek_Ichancy" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-card border border-border flex items-center justify-center text-gray-400 hover:text-primary hover:border-primary transition-all" title="حساب المطور">
                <User size={18} />
              </a>
            </div>
          </div>
        </div>
        
        <div className="border-t border-border pt-6 text-center text-xs text-gray-500">
          © 2026 AshrafTek Ichancy. جميع الحقوق محفوظة.
        </div>
      </div>
    </footer>
  );
}