import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-background/80 mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-right">
            <span className="text-xl font-cairo font-extrabold text-primary">
              CR7 <span className="text-foreground">ICHANCY</span>
            </span>
            <p className="text-gray-500 text-sm mt-2">منصتك الأولى للبكجات الرياضية والبوتات المعتمدة.</p>
          </div>
          
          <div className="flex items-center gap-6 text-sm text-gray-400">
            <Link href="/" className="hover:text-primary transition-colors">الرئيسية</Link>
            <Link href="/packages" className="hover:text-primary transition-colors">البكجات</Link>
            <Link href="/bots" className="hover:text-primary transition-colors">البوتات</Link>
          </div>
        </div>
        
        <div className="border-t border-border mt-6 pt-4 text-center text-xs text-gray-500">
          © 2026 CR7 ICHANCY. جميع الحقوق محفوظة.
        </div>
      </div>
    </footer>
  );
}