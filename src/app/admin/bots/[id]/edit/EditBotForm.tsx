"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Save, ShieldCheck, Eye, EyeOff } from "lucide-react";
import { updateBot } from "@/actions/bots";

const CATEGORIES = [
  { id: 1, name: "الليرة" },
  { id: 2, name: "الدولار" },
  { id: 3, name: "البونصات" },
];

export default function EditBotForm({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const id = unwrappedParams.id;
  
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [loadingData, setLoadingData] = useState(true);
  
  const [formData, setFormData] = useState({
    name: "",
    image_url: "",
    telegram_url: "",
    description: "",
    category_ids: [] as number[],
    is_verified: false,
    status: "published" as "published" | "hidden",
  });

  // جلب بيانات البوت عند فتح الصفحة
  useEffect(() => {
    fetch(`/api/bots/${id}`)
      .then(res => res.json())
      .then(data => {
        if (data.bot) {
          setFormData({
            name: data.bot.name,
            image_url: data.bot.image_url || "",
            telegram_url: data.bot.telegram_url,
            description: data.bot.description || "",
            category_ids: data.bot.categories.map((c: any) => c.id),
            is_verified: data.bot.is_verified,
            status: data.bot.status,
          });
        }
        setLoadingData(false);
      })
      .catch(() => setLoadingData(false));
  }, [id]);

  const toggleCategory = (categoryId: number) => {
    setFormData(prev => ({
      ...prev,
      category_ids: prev.category_ids.includes(categoryId)
        ? prev.category_ids.filter(cId => cId !== categoryId)
        : [...prev.category_ids, categoryId]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await updateBot(Number(id), formData);

    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push("/admin/bots");
      router.refresh();
    }
  };

  if (loadingData) return <div className="text-center py-20 text-white">جاري التحميل...</div>;

  return (
    <div className="container mx-auto px-4 py-10 max-w-2xl">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/admin/bots" className="text-gray-400 hover:text-white transition-colors">
          <ArrowRight size={24} />
        </Link>
        <h1 className="text-2xl font-bold text-white">تعديل البوت</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 space-y-6">
        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-500 p-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">اسم البوت *</label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full bg-background border border-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">رابط الصورة (اختياري)</label>
          <input
            type="url"
            value={formData.image_url}
            onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
            className="w-full bg-background border border-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">رابط البوت في تيليغرام *</label>
          <input
            type="url"
            required
            value={formData.telegram_url}
            onChange={(e) => setFormData({ ...formData, telegram_url: e.target.value })}
            className="w-full bg-background border border-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">تفاصيل البوت (اختياري)</label>
          <textarea
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full bg-background border border-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">التصنيفات *</label>
          <div className="flex flex-wrap gap-3">
            {CATEGORIES.map(cat => (
              <button
                type="button"
                key={cat.id}
                onClick={() => toggleCategory(cat.id)}
                className={`px-4 py-2 rounded-lg border transition-colors ${
                  formData.category_ids.includes(cat.id)
                    ? 'bg-primary/20 border-primary text-primary'
                    : 'bg-background border-border text-gray-400 hover:border-gray-500'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">حالة الاعتماد</label>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, is_verified: !formData.is_verified })}
              className={`w-full flex items-center justify-center gap-2 py-2 rounded-lg border transition-colors ${
                formData.is_verified
                  ? 'bg-green-500/10 border-green-500 text-green-500'
                  : 'bg-background border-border text-gray-400'
              }`}
            >
              <ShieldCheck size={18} />
              {formData.is_verified ? "موثوق ومعتمد" : "غير معتمد"}
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">حالة النشر</label>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, status: formData.status === "published" ? "hidden" : "published" })}
              className={`w-full flex items-center justify-center gap-2 py-2 rounded-lg border transition-colors ${
                formData.status === "published"
                  ? 'bg-primary/10 border-primary text-primary'
                  : 'bg-background border-border text-gray-400'
              }`}
            >
              {formData.status === "published" ? <Eye size={18} /> : <EyeOff size={18} />}
              {formData.status === "published" ? "منشور للزوار" : "مخفي"}
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-border flex justify-end gap-3">
          <Link href="/admin/bots" className="px-4 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-background transition-colors">
            إلغاء
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-6 py-2 rounded-lg font-bold transition-colors disabled:opacity-50"
          >
            <Save size={18} />
            {loading ? "جاري الحفظ..." : "حفظ التعديلات"}
          </button>
        </div>
      </form>
    </div>
  );
}