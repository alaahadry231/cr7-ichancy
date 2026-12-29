import { Trophy, Bot, ShieldCheck, Send, Users, User } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-white mb-4">
          من <span className="text-primary">نحن</span>
        </h1>
        <p className="text-gray-400 text-lg">تعرّف على منصة AshrafTek Ichancy</p>
      </div>

      <div className="bg-card border border-border rounded-2xl p-8 mb-8">
        <p className="text-gray-300 leading-relaxed text-lg mb-6">
          مرحباً بك في <span className="text-primary font-bold">AshrafTek Ichancy</span>، منصتك الأولى والموثوقة لأفضل البكجات الرياضية وأحدث البوتات المعتمدة. 
          نحن نسعى دائماً لتقديم أفضل تجربة للمستخدم العربي، من خلال توفير محتوى حصري، وبوتات موثوقة، وتوقعات رياضية دقيقة.
        </p>
        <p className="text-gray-300 leading-relaxed text-lg">
          هدفنا هو أن نكون وجهتك المفضلة للربح والتوقعات الرياضية، مع ضمان الشفافية والمصداقية في كل ما نقدمه.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-card border border-border p-6 rounded-xl text-center">
          <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto mb-4">
            <Trophy size={28} />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">بكجات حصرية</h3>
          <p className="text-sm text-gray-400">أفضل البكجات الرياضية بأعلى الريتات.</p>
        </div>
        <div className="bg-card border border-border p-6 rounded-xl text-center">
          <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto mb-4">
            <ShieldCheck size={28} />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">بوتات موثوقة</h3>
          <p className="text-sm text-gray-400">بوتات معتمدة ومفحوصة لضمان أفضل تجربة.</p>
        </div>
        <div className="bg-card border border-border p-6 rounded-xl text-center">
          <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto mb-4">
            <Bot size={28} />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">تصنيفات متعددة</h3>
          <p className="text-sm text-gray-400">بوتات الليرة، الدولار، والبونصات.</p>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-8 text-center">
        <h2 className="text-2xl font-bold text-white mb-6">تواصل معنا</h2>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <a href="https://t.me/AshrafTek_Ichancy1" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-lg transition-colors w-full sm:w-auto justify-center">
            <Send size={18} />
            قناة التلغرام
          </a>
          <a href="https://t.me/AshrafTek_Ichancy2" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-card hover:bg-card-border text-white border border-border px-6 py-3 rounded-lg transition-colors w-full sm:w-auto justify-center">
            <Users size={18} />
            كروب التلغرام
          </a>
          <a href="https://t.me/AshrafTek_Ichancy" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-card hover:bg-card-border text-white border border-border px-6 py-3 rounded-lg transition-colors w-full sm:w-auto justify-center">
            <User size={18} />
            حساب المطور
          </a>
        </div>
      </div>

      {/* قسم الدعوة للتواصل */}
      <div className="bg-gradient-to-br from-[var(--primary)]/20 via-[var(--card)] to-[var(--card)] border border-[var(--primary)]/30 rounded-3xl p-8 md:p-12 text-center relative overflow-hidden mt-12">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--primary)]/20 blur-[100px] rounded-full -z-10" />
        
        <Send className="text-[var(--primary)] mx-auto mb-4" size={48} />
        
        <h2 className="text-2xl md:text-3xl font-bold text-white mb-4 leading-tight">
          عندك قناة تلغرام وعم تنزل عليها بكجات؟
        </h2>
        <p className="text-gray-300 text-base md:text-lg mb-8 max-w-2xl mx-auto leading-relaxed">
          بدك موقع احترافي متل هالموقع مع إمكانية ربط الموقع بقناة تلغرام؟ 
          ما عليك غير تتواصل معنا عن طريق تلغرام لتعرف تفاصيل أكتر.
        </p>

        <a
          href="https://t.me/AshrafTek_Ichancy"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-3 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white px-8 py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 shadow-lg shadow-[var(--primary)]/20"
        >
          <Send size={22} />
          تواصل معنا على تلغرام
        </a>
      </div>
    </div>
  );
}