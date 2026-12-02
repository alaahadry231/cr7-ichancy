import { Trophy, Bot, ShieldCheck, Send, Users, User } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-white mb-4">
          من <span className="text-primary">نحن</span>
        </h1>
        <p className="text-gray-400 text-lg">تعرّف على منصة CR7 ICHANCY</p>
      </div>

      <div className="bg-card border border-border rounded-2xl p-8 mb-8">
        <p className="text-gray-300 leading-relaxed text-lg mb-6">
          مرحباً بك في <span className="text-primary font-bold">CR7 ICHANCY</span>، منصتك الأولى والموثوقة لأفضل البكجات الرياضية وأحدث البوتات المعتمدة. 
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
          <a href="https://t.me/ichancycr7" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-lg transition-colors w-full sm:w-auto justify-center">
            <Send size={18} />
            قناة التلغرام
          </a>
          <a href="https://t.me/group_cr7" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-card hover:bg-card-border text-white border border-border px-6 py-3 rounded-lg transition-colors w-full sm:w-auto justify-center">
            <Users size={18} />
            كروب التلغرام
          </a>
          <a href="https://t.me/AlFares7" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-card hover:bg-card-border text-white border border-border px-6 py-3 rounded-lg transition-colors w-full sm:w-auto justify-center">
            <User size={18} />
            حساب المطور
          </a>
        </div>
      </div>
    </div>
  );
}