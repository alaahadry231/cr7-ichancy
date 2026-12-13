"use client";

import { useState, useEffect } from "react";
import { Trophy, Send, ShieldCheck } from "lucide-react";

export default function WeeklyChallengeClient() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // التحقق من الجلسة الحالية
  useEffect(() => {
    fetch("/api/challenge/me")
      .then(res => res.json())
      .then(data => {
        if (data.user) setUser(data.user);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-12 text-gray-400">جاري التحميل...</div>;

  // إذا لم يسجل الدخول
  if (!user) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-2xl">
        <div className="text-center mb-12">
          <Trophy className="text-primary mx-auto mb-4" size={64} />
          <h1 className="text-4xl font-bold text-white mb-4">تحدي التوقعات الأسبوعي</h1>
          <p className="text-gray-400 text-lg mb-8">توقع نتائج المباريات، اجمع النقاط، وتصدّر لوحة الصدارة!</p>
        </div>

        <div className="bg-card border border-border rounded-2xl p-8 text-center">
          <ShieldCheck className="text-primary mx-auto mb-4" size={48} />
          <h2 className="text-xl font-bold text-white mb-2">سجل دخولك للمشاركة</h2>
          <p className="text-gray-400 mb-6">استخدم حساب تلغرام الخاص بك للدخول بضغطة واحدة.</p>
          
          <TelegramLoginButton onAuth={(userData) => {
            fetch("/api/challenge/auth", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(userData),
            })
              .then(res => res.json())
              .then(data => {
                if (data.success) setUser(data.user);
              });
          }} />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <Trophy className="text-primary mx-auto mb-4" size={48} />
        <h1 className="text-3xl font-bold text-white">تحدي التوقعات</h1>
        <p className="text-gray-400">مرحباً {user.first_name}!</p>
      </div>
      
      {/* باقي الصفحة (المباراة + التوقع + لوحة الصدارة) رح نضيفها لاحقاً */}
    </div>
  );
}

// مكون زر تسجيل الدخول بتلغرام
function TelegramLoginButton({ onAuth }: { onAuth: (user: any) => void }) {
  useEffect(() => {
    // تعريف دالة الاستقبال على window
    (window as any).onTelegramAuth = (user: any) => {
      onAuth(user);
    };

    // إنشاء سكريبت تلغرام
    const script = document.createElement("script");
    script.src = "https://telegram.org/js/telegram-widget.js?22";
    script.setAttribute("data-telegram-login", "CR7WeeklyChallengeBot"); // تأكد من اسم البوت
    script.setAttribute("data-size", "large");
    script.setAttribute("data-radius", "8");
    script.setAttribute("data-onauth", "onTelegramAuth(user)");
    script.setAttribute("data-request-access", "write");
    script.async = true;

    // إضافة السكريبت إلى الحاوية
    const container = document.getElementById("telegram-login-container");
    if (container) {
      container.innerHTML = ""; // تفريغ الحاوية قبل الإضافة
      container.appendChild(script);
    }

    // تنظيف
    return () => {
      if (container) container.innerHTML = "";
      delete (window as any).onTelegramAuth;
    };
  }, []);

  return <div id="telegram-login-container" className="flex justify-center" />;
}