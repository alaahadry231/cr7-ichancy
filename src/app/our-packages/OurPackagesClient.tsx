"use client";

import { useEffect, useState } from "react";
import {
  Heart,
  MessageCircle,
  Send,
  Trophy,
  X,
  ZoomIn,
  Loader2,
  User,
} from "lucide-react";

type CommentItem = {
  id: number;
  post_id: number;
  author_name: string;
  author_avatar: string | null;
  content: string;
  created_at: string;
};

type PackagePost = {
  id: number;
  image_url: string;
  caption: string;
  created_at: string;
  likes_count: number;
  liked_by_me: boolean;
  comments: CommentItem[];
};

function getVisitorId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem("cr7_visitor_id");
  if (!id) {
    id = `v_${Math.random().toString(36).slice(2)}_${Date.now()}`;
    localStorage.setItem("cr7_visitor_id", id);
  }
  return id;
}

function formatArabicDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("ar-EG", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function OurPackagesClient() {
  const [posts, setPosts] = useState<PackagePost[]>([]);
  const [loading, setLoading] = useState(true);
  const [visitorId, setVisitorId] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [openComments, setOpenComments] = useState<Record<number, boolean>>({});
  const [commentInputs, setCommentInputs] = useState<Record<number, string>>({});
  const [submittingComment, setSubmittingComment] = useState<Record<number, boolean>>({});
  const [likingPost, setLikingPost] = useState<Record<number, boolean>>({});
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  useEffect(() => {
    const vid = getVisitorId();
    setVisitorId(vid);

    const savedName = localStorage.getItem("cr7_comment_author") || "";
    if (savedName) setAuthorName(savedName);

    fetch(`/api/our-packages?visitorId=${encodeURIComponent(vid)}`)
      .then((res) => res.json())
      .then((data) => {
        setPosts(data.posts || []);
        if (!savedName && data.currentUser?.name) {
          setAuthorName(data.currentUser.name);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  async function handleToggleLike(postId: number) {
    if (!visitorId || likingPost[postId]) return;
    setLikingPost((prev) => ({ ...prev, [postId]: true }));

    try {
      const res = await fetch(`/api/our-packages/${postId}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorId }),
      });
      const data = await res.json();
      if (res.ok) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId
              ? {
                  ...p,
                  liked_by_me: data.liked,
                  likes_count: data.likes_count,
                }
              : p
          )
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLikingPost((prev) => ({ ...prev, [postId]: false }));
    }
  }

  async function handleAddComment(e: React.FormEvent, postId: number) {
    e.preventDefault();
    const content = (commentInputs[postId] || "").trim();
    const name = authorName.trim();

    if (!name || !content || submittingComment[postId]) return;

    localStorage.setItem("cr7_comment_author", name);
    setSubmittingComment((prev) => ({ ...prev, [postId]: true }));

    try {
      const res = await fetch(`/api/our-packages/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ authorName: name, content }),
      });
      const data = await res.json();
      if (res.ok && data.comment) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId
              ? { ...p, comments: [...p.comments, data.comment] }
              : p
          )
        );
        setCommentInputs((prev) => ({ ...prev, [postId]: "" }));
        setOpenComments((prev) => ({ ...prev, [postId]: true }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingComment((prev) => ({ ...prev, [postId]: false }));
    }
  }

  return (
    <div className="container mx-auto px-4 py-10 max-w-5xl">
      {/* الترويسة */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold mb-4">
          <Trophy size={16} />
          <span>أرباح وبكجات AshrafTek Ichancy</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-3">
          بكجاتنا الرابحة
        </h1>
        <p className="text-gray-400 max-w-xl mx-auto">
          تصفح أحدث صور البكجات الرابحة معنا، وشاركنا رأيك بالإعجاب والتعليق.
        </p>
      </div>

      {/* قائمة المنشورات */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin text-primary" size={36} />
        </div>
      ) : posts.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-12 text-center">
          <Trophy className="mx-auto text-gray-500 mb-3" size={40} />
          <p className="text-gray-400 text-lg">لا توجد منشورات بعد، ترقبوا البكجات قريباً!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {posts.map((post) => {
            const isCommentsOpen = Boolean(openComments[post.id]);
            return (
              <div
                key={post.id}
                className="bg-card border border-border rounded-2xl overflow-hidden flex flex-col shadow-lg"
              >
                {/* الصورة */}
                <div
                  className="relative bg-background cursor-pointer group overflow-hidden aspect-[4/3]"
                  onClick={() => setLightboxImage(post.image_url)}
                >
                  <img
                    src={post.image_url}
                    alt={post.caption || "بكج رابح"}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="inline-flex items-center gap-1.5 bg-black/70 text-white text-xs px-3 py-1.5 rounded-full">
                      <ZoomIn size={14} />
                      تكبير الصورة
                    </span>
                  </div>
                </div>

                {/* النص والتاريخ */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    {post.caption && (
                      <p className="text-gray-100 text-sm md:text-base leading-relaxed whitespace-pre-line mb-2">
                        {post.caption}
                      </p>
                    )}
                    <p className="text-xs text-gray-500">
                      {formatArabicDate(post.created_at)}
                    </p>
                  </div>

                  {/* أزرار اللايك والتعليق */}
                  <div className="flex items-center gap-3 pt-3 border-t border-border">
                    <button
                      onClick={() => handleToggleLike(post.id)}
                      disabled={likingPost[post.id]}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                        post.liked_by_me
                          ? "bg-red-500/15 text-red-400 border border-red-500/30"
                          : "bg-background text-gray-300 hover:text-red-400 border border-border"
                      }`}
                    >
                      <Heart
                        size={18}
                        className={post.liked_by_me ? "fill-red-400 text-red-400" : ""}
                      />
                      <span>{post.likes_count}</span>
                      <span>إعجاب</span>
                    </button>

                    <button
                      onClick={() =>
                        setOpenComments((prev) => ({
                          ...prev,
                          [post.id]: !prev[post.id],
                        }))
                      }
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                        isCommentsOpen
                          ? "bg-primary/15 text-primary border border-primary/30"
                          : "bg-background text-gray-300 hover:text-primary border border-border"
                      }`}
                    >
                      <MessageCircle size={18} />
                      <span>{post.comments.length}</span>
                      <span>تعليق</span>
                    </button>
                  </div>

                  {/* قسم التعليقات */}
                  {isCommentsOpen && (
                    <div className="pt-3 border-t border-border/60 space-y-4">
                      {post.comments.length === 0 ? (
                        <p className="text-xs text-gray-500 text-center py-2">
                          كن أول من يعلّق على هذا البكج!
                        </p>
                      ) : (
                        <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                          {post.comments.map((comment) => (
                            <div
                              key={comment.id}
                              className="bg-background border border-border/60 rounded-xl p-3"
                            >
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <div className="flex items-center gap-2">
                                  {comment.author_avatar ? (
                                    <img
                                      src={comment.author_avatar}
                                      alt={comment.author_name}
                                      className="w-5 h-5 rounded-full object-cover"
                                    />
                                  ) : (
                                    <User size={14} className="text-primary" />
                                  )}
                                  <span className="text-xs font-bold text-white">
                                    {comment.author_name}
                                  </span>
                                </div>
                                <span className="text-[11px] text-gray-500">
                                  {formatArabicDate(comment.created_at)}
                                </span>
                              </div>
                              <p className="text-sm text-gray-300 whitespace-pre-line">
                                {comment.content}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* نموذج إضافة تعليق */}
                      <form
                        onSubmit={(e) => handleAddComment(e, post.id)}
                        className="space-y-2"
                      >
                        <input
                          type="text"
                          value={authorName}
                          onChange={(e) => setAuthorName(e.target.value)}
                          placeholder="اسمك..."
                          maxLength={60}
                          required
                          className="w-full bg-background border border-border rounded-xl px-3 py-2 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-primary"
                        />
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={commentInputs[post.id] || ""}
                            onChange={(e) =>
                              setCommentInputs((prev) => ({
                                ...prev,
                                [post.id]: e.target.value,
                              }))
                            }
                            placeholder="اكتب تعليقك..."
                            maxLength={500}
                            required
                            className="flex-1 bg-background border border-border rounded-xl px-3 py-2 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-primary"
                          />
                          <button
                            type="submit"
                            disabled={submittingComment[post.id]}
                            className="bg-primary text-white px-4 py-2 rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center disabled:opacity-50"
                          >
                            {submittingComment[post.id] ? (
                              <Loader2 size={16} className="animate-spin" />
                            ) : (
                              <Send size={16} />
                            )}
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* نافذة تكبير الصورة */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-[200] bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <button
            onClick={() => setLightboxImage(null)}
            className="absolute top-5 right-5 bg-white/10 hover:bg-white/20 text-white p-2 rounded-full"
          >
            <X size={24} />
          </button>
          <img
            src={lightboxImage}
            alt="معاينة البكج"
            className="max-w-full max-h-[90vh] rounded-xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
