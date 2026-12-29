"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Save } from "lucide-react";
import { createNotification } from "@/actions/notifications";

export default function NewNotificationPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [bots, setBots] = useState<any[]>([]);
  
  const [formData, setFormData] = useState({
    title: "",
    message: "",
    bot_id: "",
    external_url: "",
  });

  useEffect(() => {
    fetch("/api/bots/all")
      .then(res => res.json())
      .then(data => setBots(data.bots || []))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await createNotification({
      title: formData.title,
      message: formData.message,
      bot_id: formData.bot_id ? Number(formData.bot_id) : null,
      external_url: formData.external_url || null,
    });

    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push("/admin/notifications");
      router.refresh();
    }
  };

  return (
    <div className="container mx-auto px-4 py-10 max-w-2xl">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/admin/notifications" className="text-gray-400 hover:text-white transition-colors">
          <ArrowRight size={24} />
        </Link>
        <h1 className="text-2xl font-bold text-white">إرسال إشعار جديد</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 space-y-6">
        {error && <div className="bg-red-500/10 border border-red-500 text-red-500 p-3 rounded-lg text-sm">{error}</div>}

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">عنوان الإشعار *</label>
          <input type="text" required value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary" placeholder="مثال: عرض خاص" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">نص الإشعار *</label>
          <textarea rows={4} required value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary resize-none" placeholder="اكتب تفاصيل الإشعار هنا..." />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">ربط ببوت (اختياري)</label>
          <select value={formData.bot_id} onChange={(e) => setFormData({ ...formData, bot_id: e.target.value })} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary">
            <option value="">بدون ربط ببوت</option>
            {bots.map((bot: any) => (
              <option key={bot.id} value={bot.id}>{bot.name}</option>
            ))}
          </select>
          <p className="text-xs text-gray-500 mt-1">لو ربطت الإشعار ببوت، رح يظهر زر "الانتقال للبوت" في الإشعار.</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">رابط خارجي (اختياري)</label>
          <input
            type="url"
            value={formData.external_url}
            onChange={(e) => setFormData({ ...formData, external_url: e.target.value })}
            className="w-full bg-background border border-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary"
            placeholder="https://t.me/AshrafTek_Ichancy"
          />
          <p className="text-xs text-gray-500 mt-1">
            إذا حطيت رابط هنا، بيظهر زر في الإشعار يودي لهالرابط (مثلاً محادثة تلغرام).
          </p>
        </div>

        <div className="pt-4 border-t border-border flex justify-end gap-3">
          <Link href="/admin/notifications" className="px-4 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-background transition-colors">إلغاء</Link>
          <button type="submit" disabled={loading} className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-6 py-2 rounded-lg font-bold transition-colors disabled:opacity-50">
            <Save size={18} />
            {loading ? "جاري الإرسال..." : "إرسال الإشعار"}
          </button>
        </div>
      </form>
    </div>
  );
}