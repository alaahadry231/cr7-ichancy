"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ImagePlus,
  Trash2,
  Heart,
  MessageCircle,
  Loader2,
  ExternalLink,
} from "lucide-react";

type AdminComment = {
  id: number;
  post_id: number;
  author_name: string;
  content: string;
  created_at: string;
};

type AdminPost = {
  id: number;
  image_url: string;
  caption: string;
  created_at: string;
  likes_count: number;
  comments: AdminComment[];
};

export default function OurPackagesAdminClient() {
  const [posts, setPosts] = useState<AdminPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [imageUrl, setImageUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function fetchPosts() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/our-packages");
      const data = await res.json();
      setPosts(data.posts || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchPosts();
  }, []);

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/our-packages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl, caption }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "حدث خطأ أثناء النشر");
        return;
      }
      setImageUrl("");
      setCaption("");
      setSuccess("تم نشر البكج بنجاح!");
      await fetchPosts();
    } catch {
      setError("تعذر الاتصال بالخادم");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeletePost(postId: number) {
    if (!confirm("هل أنت متأكد من حذف هذا المنشور؟")) return;
    const res = await fetch(`/api/admin/our-packages/${postId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== postId));
    }
  }

  async function handleDeleteComment(postId: number, commentId: number) {
    if (!confirm("حذف هذا التعليق؟")) return;
    const res = await fetch(`/api/admin/our-packages/comments/${commentId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, comments: p.comments.filter((c) => c.id !== commentId) }
            : p
        )
      );
    }
  }

  return (
    <div className="container mx-auto px-4 py-10 max-w-5xl space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-primary mb-2"
          >
            <ArrowRight size={16} />
            العودة للوحة التحكم
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold text-white">
            إدارة صفحة بكجاتنا
          </h1>
          <p className="text-gray-400 text-sm">
            انشر صور البكجات الرابحة مع النص وتابع الإعجابات والتعليقات.
          </p>
        </div>

        <Link
          href="/our-packages"
          target="_blank"
          className="inline-flex items-center gap-2 bg-card border border-border px-4 py-2 rounded-xl text-sm text-gray-200 hover:border-primary hover:text-primary transition-colors"
        >
          <ExternalLink size={16} />
          معاينة صفحة بكجاتنا
        </Link>
      </div>

      {/* نموذج نشر جديد */}
      <form
        onSubmit={handlePublish}
        className="bg-card border border-border rounded-2xl p-6 space-y-4"
      >
        <div className="flex items-center gap-2 mb-2">
          <ImagePlus className="text-primary" size={20} />
          <h2 className="text-xl font-bold text-white">إضافة بكج رابح جديد</h2>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-500/10 border border-green-500/30 text-green-400 text-sm px-4 py-3 rounded-xl">
            {success}
          </div>
        )}

        <div>
          <label className="block text-sm text-gray-300 mb-1.5">
            رابط الصورة (URL)
          </label>
          <input
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://example.com/winning-package.jpg"
            required
            dir="ltr"
            className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-white placeholder:text-gray-500 focus:outline-none focus:border-primary"
          />
        </div>

        {imageUrl && (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) && (
          <div className="bg-background border border-border rounded-xl p-3">
            <p className="text-xs text-gray-400 mb-2">معاينة الصورة:</p>
            <img
              src={imageUrl}
              alt="معاينة"
              className="max-h-64 rounded-lg object-contain mx-auto"
            />
          </div>
        )}

        <div>
          <label className="block text-sm text-gray-300 mb-1.5">
            النص المرافق للصورة
          </label>
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            rows={3}
            placeholder="مثال: ألف مبروك ربح البكج اليوم 🔥..."
            className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-white placeholder:text-gray-500 focus:outline-none focus:border-primary"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="bg-primary text-white font-semibold px-6 py-2.5 rounded-xl hover:opacity-90 transition-opacity inline-flex items-center gap-2 disabled:opacity-50"
        >
          {submitting ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <ImagePlus size={18} />
          )}
          نشر في بكجاتنا
        </button>
      </form>

      {/* المنشورات الحالية */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-white">المنشورات الحالية ({posts.length})</h2>

        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="animate-spin text-primary" size={28} />
          </div>
        ) : posts.length === 0 ? (
          <p className="text-gray-500">لا توجد منشورات بعد.</p>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <div
                key={post.id}
                className="bg-card border border-border rounded-2xl p-5 space-y-4"
              >
                <div className="flex flex-col md:flex-row gap-4 justify-between">
                  <div className="flex gap-4 items-start">
                    <img
                      src={post.image_url}
                      alt={post.caption || "بكج"}
                      className="w-28 h-24 object-cover rounded-xl border border-border shrink-0"
                    />
                    <div className="space-y-2">
                      <p className="text-white text-sm md:text-base whitespace-pre-line">
                        {post.caption || <span className="text-gray-500">بدون نص</span>}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-gray-400">
                        <span className="inline-flex items-center gap-1 text-red-400">
                          <Heart size={14} /> {post.likes_count} إعجاب
                        </span>
                        <span className="inline-flex items-center gap-1 text-primary">
                          <MessageCircle size={14} /> {post.comments.length} تعليق
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeletePost(post.id)}
                    className="self-start inline-flex items-center gap-1.5 bg-red-500/10 text-red-400 border border-red-500/20 px-3 py-1.5 rounded-lg text-xs hover:bg-red-500/20"
                  >
                    <Trash2 size={14} />
                    حذف المنشور
                  </button>
                </div>

                {/* التعليقات للرقابة */}
                {post.comments.length > 0 && (
                  <div className="border-t border-border pt-3 space-y-2">
                    <p className="text-xs font-semibold text-gray-400">التعليقات:</p>
                    {post.comments.map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center justify-between gap-3 bg-background px-3 py-2 rounded-lg text-sm"
                      >
                        <div>
                          <span className="font-bold text-white ml-2">
                            {c.author_name}:
                          </span>
                          <span className="text-gray-300">{c.content}</span>
                        </div>
                        <button
                          onClick={() => handleDeleteComment(post.id, c.id)}
                          className="text-red-400 hover:text-red-300 shrink-0"
                          title="حذف التعليق"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
