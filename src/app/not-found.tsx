import Link from "next/link";
import { AlertTriangle, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-6">
        <AlertTriangle size={48} />
      </div>
      <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">404</h1>
      <h2 className="text-2xl font-bold text-white mb-2">الصفحة غير موجودة</h2>
      <p className="text-gray-400 max-w-md mb-8">
        عذراً، الصفحة التي تبحث عنها غير موجودة أو تم نقلها.
      </p>
      <Link 
        href="/" 
        className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-lg font-bold transition-colors"
      >
        <Home size={20} />
        العودة للرئيسية
      </Link>
    </div>
  );
}