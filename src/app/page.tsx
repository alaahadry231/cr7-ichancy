export const instant = false;

import Link from "next/link";
import { Trophy, Bot, Calendar, BarChart3, ArrowLeft, ShieldCheck, ExternalLink } from "lucide-react";
import { getLatestPackages } from "@/lib/queries/packages";
import { getLatestBots } from "@/lib/queries/bots";
import PackageCard from "@/components/PackageCard";

export default async function Home() {
  const latestPackages = await getLatestPackages(3);
  const latestBots = await getLatestBots(3);

  return (
    <div className="flex flex-col items-center justify-center w-full">
      {/* قسم الترحيب */}
      <section className="w-full py-24 md:py-32 flex flex-col items-center text-center px-4 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 blur-[120px] rounded-full -z-10" />
        
        <h1 className="text-4xl md:text-6xl font-cairo font-extrabold text-white mb-6 leading-tight">
          أهلاً بك في <span className="text-primary">CR7 ICHANCY</span>
        </h1>
        <p className="text-lg md:text-xl text-gray-400 max-w-2xl mb-10 font-tajawal leading-relaxed">
          منصتك الأولى لأفضل البكجات الرياضية الموثوقة، أحدث البوتات المعتمدة، وتحليل مباريات اليوم بالذكاء الاصطناعي. اكتشف، توقع، واربح معنا!
        </p>

        <div className="flex flex-col sm:flex-row gap-4">
          <Link href="/matches" className="flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white px-6 py-4 rounded-xl font-bold transition-all transform hover:scale-105">
            <Calendar size={20} />
            مباريات اليوم
          </Link>
          <Link href="/packages" className="flex items-center justify-center gap-2 bg-card hover:bg-card-border text-white border border-border px-6 py-4 rounded-xl font-bold transition-all transform hover:scale-105">
            <Trophy size={20} />
            تصفح البكجات
          </Link>
          <Link href="/bots" className="flex items-center justify-center gap-2 bg-card hover:bg-card-border text-white border border-border px-6 py-4 rounded-xl font-bold transition-all transform hover:scale-105">
            <Bot size={20} />
            استكشف البوتات
          </Link>
        </div>
      </section>

      {/* قسم الميزات */}
      <section className="w-full max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-2xl md:text-3xl font-bold text-white mb-10 text-center">ليش تختارنا؟</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-card border border-border p-6 rounded-2xl flex flex-col items-center text-center hover:border-primary/50 transition-colors">
            <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-primary">
              <Calendar size={28} />
            </div>
            <h3 className="text-xl font-bold mb-2">مباريات اليوم</h3>
            <p className="text-gray-400 text-sm">تابع مباريات اليوم والغد من الدوريات الكبرى، مع النتائج والتوقيت.</p>
          </div>

          <div className="bg-card border border-border p-6 rounded-2xl flex flex-col items-center text-center hover:border-primary/50 transition-colors">
            <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-primary">
              <BarChart3 size={28} />
            </div>
            <h3 className="text-xl font-bold mb-2">تحليل بالذكاء الاصطناعي</h3>
            <p className="text-gray-400 text-sm">احصل على توقع دقيق لنتيجة المباراة، بناءً على أداء الفريقين.</p>
          </div>

          <div className="bg-card border border-border p-6 rounded-2xl flex flex-col items-center text-center hover:border-primary/50 transition-colors">
            <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-primary">
              <Trophy size={28} />
            </div>
            <h3 className="text-xl font-bold mb-2">بكجات حصرية</h3>
            <p className="text-gray-400 text-sm">أفضل البكجات الرياضية بأعلى الريتات وأفضل الخيارات.</p>
          </div>

          <div className="bg-card border border-border p-6 rounded-2xl flex flex-col items-center text-center hover:border-primary/50 transition-colors">
            <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-primary">
              <ShieldCheck size={28} />
            </div>
            <h3 className="text-xl font-bold mb-2">بوتات موثوقة</h3>
            <p className="text-gray-400 text-sm">بوتات معتمدة ومفحوصة لضمان أفضل تجربة لك.</p>
          </div>
        </div>
      </section>

      {/* أحدث البكجات */}
      <section className="w-full max-w-6xl mx-auto px-4 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-white border-r-4 border-primary pr-3">أحدث البكجات</h2>
          <Link href="/packages" className="text-primary hover:text-primary-hover flex items-center gap-1 text-sm font-medium">
            عرض الكل <ArrowLeft size={16} />
          </Link>
        </div>

        {latestPackages.length === 0 ? (
          <p className="text-gray-500">لا توجد بكجات منشورة حالياً.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {latestPackages.map((pkg: any) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        )}
      </section>

      {/* أحدث البوتات */}
      <section className="w-full max-w-6xl mx-auto px-4 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-white border-r-4 border-primary pr-3">أحدث البوتات</h2>
          <Link href="/bots" className="text-primary hover:text-primary-hover flex items-center gap-1 text-sm font-medium">
            عرض الكل <ArrowLeft size={16} />
          </Link>
        </div>

        {latestBots.length === 0 ? (
          <p className="text-gray-500">لا توجد بوتات منشورة حالياً.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {latestBots.map((bot: any) => (
              <div key={bot.id} className="bg-card border border-border rounded-xl p-5 hover:border-primary/50 transition-colors flex flex-col justify-between h-full">
                <div className="flex items-center gap-4 mb-4">
                  {bot.image_url ? (
                    <img src={bot.image_url} alt={bot.name} className="w-16 h-16 rounded-full object-cover border border-border shrink-0" />
                  ) : (
                    <div className="w-16 h-16 bg-background rounded-full flex items-center justify-center border border-border shrink-0">
                      <Bot size={32} className="text-primary" />
                    </div>
                  )}
                  <div>
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                      {bot.name}
                      {bot.is_verified && <ShieldCheck size={18} className="text-green-500" />}
                    </h3>
                    <p className="text-sm text-gray-400">{bot.is_verified ? "موثوق ومعتمد" : "غير معتمد"}</p>
                  </div>
                </div>
                <a
                  href={bot.telegram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    fetch("/api/track/bot-click", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ botId: bot.id }),
                    }).catch(() => {});
                  }}
                  className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white py-2 rounded-lg transition-colors mt-4 font-medium"
                >
                  الانتقال إلى البوت
                  <ExternalLink size={18} />
                </a>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}