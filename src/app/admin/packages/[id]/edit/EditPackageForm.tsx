"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Save } from "lucide-react";
import ImageUrlInput from "@/components/admin/ImageUrlInput";
import { updatePackage } from "@/actions/packages";

export default function EditPackageForm({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const id = unwrappedParams.id;
  const router = useRouter();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [loadingData, setLoadingData] = useState(true);
  
  const [formData, setFormData] = useState({
    name: "",
    rate: "",
    code: "",
    options_count: "",
    image_urls: [] as string[],
  });

  useEffect(() => {
    fetch(`/api/packages/${id}`)
      .then(res => res.json())
      .then(data => {
        if (data.package) {
          setFormData({
            name: data.package.name,
            rate: data.package.rate.toString(),
            code: data.package.code,
            options_count: data.package.options_count.toString(),
            image_urls: data.package.images.map((img: any) => img.url),
          });
        }
        setLoadingData(false);
      })
      .catch(() => setLoadingData(false));
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await updatePackage(Number(id), formData);

    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push("/admin/packages");
      router.refresh();
    }
  };

  if (loadingData) return <div className="text-center py-20 text-white">جاري التحميل...</div>;

  return (
    <div className="container mx-auto px-4 py-10 max-w-2xl">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/admin/packages" className="text-gray-400 hover:text-white transition-colors">
          <ArrowRight size={24} />
        </Link>
        <h1 className="text-2xl font-bold text-white">تعديل البكج</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 space-y-6">
        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-500 p-3 rounded-lg text-sm">{error}</div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">اسم البكج *</label>
          <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">الريت *</label>
            <input type="number" step="0.1" required value={formData.rate} onChange={(e) => setFormData({ ...formData, rate: e.target.value })} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">عدد الخيارات *</label>
            <input type="number" required value={formData.options_count} onChange={(e) => setFormData({ ...formData, options_count: e.target.value })} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">كود البكج *</label>
          <input type="text" required value={formData.code} onChange={(e) => setFormData({ ...formData, code: e.target.value })} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-primary" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">روابط صور البكج *</label>
          <ImageUrlInput value={formData.image_urls} onChange={(urls) => setFormData({ ...formData, image_urls: urls })} />
        </div>

        <div className="pt-4 border-t border-border flex justify-end gap-3">
          <Link href="/admin/packages" className="px-4 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-background transition-colors">إلغاء</Link>
          <button type="submit" disabled={loading} className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-6 py-2 rounded-lg font-bold transition-colors disabled:opacity-50">
            <Save size={18} />
            {loading ? "جاري الحفظ..." : "حفظ التعديلات"}
          </button>
        </div>
      </form>
    </div>
  );
}