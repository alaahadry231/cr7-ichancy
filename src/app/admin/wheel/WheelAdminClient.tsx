"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Plus,
  Copy,
  Check,
  Trash2,
  Save,
  Loader2,
  ExternalLink,
  CheckCircle2,
  Clock,
  Sliders,
  KeyRound,
  User,
  Power,
} from "lucide-react";

type WheelSetting = {
  id: number;
  prize_amount: number;
  label: string;
  weight: string | number;
  color: string;
  sort_order: number;
};

type WheelCode = {
  id: number;
  code: string;
  note: string;
  is_used: boolean;
  used_at: string | null;
  prize_won: number | null;
  prize_label: string | null;
  winner_telegram_id: string | null;
  winner_name: string | null;
  winner_username: string | null;
  winner_photo_url: string | null;
  is_claimed: boolean;
  created_at: string;
};

export default function WheelAdminClient() {
  const [isEnabled, setIsEnabled] = useState(true);
  const [togglingStatus, setTogglingStatus] = useState(false);

  const [settings, setSettings] = useState<WheelSetting[]>([]);
  const [codes, setCodes] = useState<WheelCode[]>([]);
  const [loading, setLoading] = useState(true);

  const [count, setCount] = useState(1);
  const [note, setNote] = useState("");
  const [generating, setGenerating] = useState(false);
  const [newCodes, setNewCodes] = useState<string[]>([]);

  const [savingWeights, setSavingWeights] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "unused" | "used">("all");

  async function fetchData() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/wheel");
      const data = await res.json();
      if (typeof data.isEnabled === "boolean") setIsEnabled(data.isEnabled);
      setSettings(data.settings || []);
      setCodes(data.codes || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  async function handleToggleSiteStatus() {
    if (togglingStatus) return;
    setTogglingStatus(true);
    const next = !isEnabled;
    try {
      const res = await fetch("/api/admin/wheel", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isEnabled: next }),
      });
      const data = await res.json();
      if (res.ok) {
        setIsEnabled(Boolean(data.isEnabled));
      }
    } finally {
      setTogglingStatus(false);
    }
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setGenerating(true);
    setNewCodes([]);
    try {
      const res = await fetch("/api/admin/wheel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ count, note }),
      });
      const data = await res.json();
      if (res.ok && data.created) {
        setNewCodes(data.created);
        setNote("");
        await fetchData();
      }
    } finally {
      setGenerating(false);
    }
  }

  async function handleSaveWeights() {
    setSavingWeights(true);
    setSavedMsg("");
    try {
      const res = await fetch("/api/admin/wheel", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
      });
      if (res.ok) {
        setSavedMsg("تم حفظ نسب الحظ بنجاح!");
        setTimeout(() => setSavedMsg(""), 2500);
      }
    } finally {
      setSavingWeights(false);
    }
  }

  async function handleToggleClaimed(codeId: number, nextValue: boolean) {
    const res = await fetch(`/api/admin/wheel/codes/${codeId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_claimed: nextValue }),
    });
    if (res.ok) {
      setCodes((prev) =>
        prev.map((c) => (c.id === codeId ? { ...c, is_claimed: nextValue } : c))
      );
    }
  }

  async function handleDeleteCode(codeId: number) {
    if (!confirm("هل أنت متأكد من حذف هذا الكود؟")) return;
    const res = await fetch(`/api/admin/wheel/codes/${codeId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setCodes((prev) => prev.filter((c) => c.id !== codeId));
    }
  }

  function copyText(text: string, id: string) {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  }

  const totalWeight = settings.reduce((sum, s) => sum + Math.max(0, Number(s.weight || 0)), 0);
  const filteredCodes = codes.filter((c) => {
    if (filter === "unused") return !c.is_used;
    if (filter === "used") return c.is_used;
    return true;
  });

  const usedCount = codes.filter((c) => c.is_used).length;
  const unusedCount = codes.length - usedCount;

  return (
    <div className="container mx-auto px-4 py-10 max-w-6xl space-y-8">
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
            إدارة عجلة الجوائز VIP
          </h1>
          <p className="text-gray-400 text-sm">
            توليد أكواد السحب، ضبط نسب الجوائز النادرة، ومتابعة الفائزين وتسليم الجوائز.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={handleToggleSiteStatus}
            disabled={togglingStatus || loading}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border transition-all disabled:opacity-60 ${
              isEnabled
                ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/40 hover:bg-emerald-500/25"
                : "bg-amber-500/15 text-amber-300 border-amber-400/40 hover:bg-amber-500/25"
            }`}
          >
            {togglingStatus ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Power size={16} />
            )}
            {isEnabled ? "العجلة مفعّلة للزوار (اضغط للإيقاف)" : "وضع الصيانة مفعّل (اضغط للتفعيل)"}
          </button>

          <Link
            href="/wheel"
            target="_blank"
            className="inline-flex items-center gap-2 bg-card border border-border px-4 py-2.5 rounded-xl text-sm text-gray-200 hover:border-amber-400 hover:text-amber-300 transition-colors"
          >
            <ExternalLink size={16} />
            فتح صفحة العجلة
          </Link>
        </div>
      </div>

      {/* إحصائيات سريعة */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-xl p-5">
          <p className="text-sm text-gray-400 mb-1">إجمالي الأكواد</p>
          <p className="text-3xl font-bold text-white">{codes.length}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <p className="text-sm text-gray-400 mb-1">أكواد متاحة</p>
          <p className="text-3xl font-bold text-emerald-400">{unusedCount}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <p className="text-sm text-gray-400 mb-1">أكواد مستخدمة (فائزون)</p>
          <p className="text-3xl font-bold text-amber-400">{usedCount}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* توليد الأكواد */}
        <form
          onSubmit={handleGenerate}
          className="bg-card border border-border rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <KeyRound className="text-amber-400" size={20} />
            <h2 className="text-xl font-bold text-white">توليد أكواد سحب جديدة</h2>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-1">
              <label className="block text-xs text-gray-400 mb-1">العدد (1-50)</label>
              <input
                type="number"
                min={1}
                max={50}
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-primary"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-xs text-gray-400 mb-1">ملاحظة اختيارية</label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="مثال: كود لمسابقة اليوم..."
                className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={generating}
            className="w-full bg-primary hover:opacity-90 text-white font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {generating ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
            توليد الأكواد الآن
          </button>

          {newCodes.length > 0 && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400">
                  تم توليد {newCodes.length} كود جديد:
                </span>
                <button
                  type="button"
                  onClick={() => copyText(newCodes.join("\n"), "all-new")}
                  className="text-xs text-emerald-300 hover:underline inline-flex items-center gap-1"
                >
                  {copiedId === "all-new" ? <Check size={13} /> : <Copy size={13} />}
                  نسخ الكل
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {newCodes.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => copyText(c, c)}
                    className="font-mono text-xs bg-background border border-emerald-500/30 text-white px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1.5 hover:border-emerald-400"
                  >
                    <span dir="ltr">{c}</span>
                    {copiedId === c ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </form>

        {/* نسب الحظ */}
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sliders className="text-primary" size={20} />
              <h2 className="text-xl font-bold text-white">نسب الحظ لكل جائزة</h2>
            </div>
            <span className="text-xs text-gray-400">المجموع: {totalWeight.toFixed(1)}</span>
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="animate-spin text-primary" />
            </div>
          ) : (
            <div className="space-y-2.5">
              {settings.map((s) => {
                const pct =
                  totalWeight > 0
                    ? ((Math.max(0, Number(s.weight || 0)) / totalWeight) * 100).toFixed(1)
                    : "0.0";
                return (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-3 bg-background border border-border/60 rounded-xl px-3.5 py-2"
                  >
                    <span className="font-bold text-white w-24" dir="ltr">
                      {s.label}
                    </span>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={s.weight}
                      onChange={(e) =>
                        setSettings((prev) =>
                          prev.map((item) =>
                            item.id === s.id ? { ...item, weight: e.target.value } : item
                          )
                        )
                      }
                      className="w-24 bg-card border border-border rounded-lg px-2.5 py-1.5 text-center text-white text-sm focus:outline-none focus:border-primary"
                    />
                    <span className="text-xs font-semibold text-amber-300 w-16 text-left">
                      {pct}%
                    </span>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={handleSaveWeights}
                disabled={savingWeights}
                className="w-full mt-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {savingWeights ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                حفظ النسب
              </button>
              {savedMsg && <p className="text-xs text-emerald-400 text-center">{savedMsg}</p>}
            </div>
          )}
        </div>
      </div>

      {/* سجل الأكواد والفائزين */}
      <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h2 className="text-xl font-bold text-white">الأكواد والفائزون</h2>
          <div className="flex gap-2">
            {(["all", "unused", "used"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  filter === tab
                    ? "bg-primary text-white"
                    : "bg-background text-gray-400 border border-border"
                }`}
              >
                {tab === "all" ? "الكل" : tab === "unused" ? "متاح" : "مستخدم"}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="animate-spin text-primary" size={28} />
          </div>
        ) : filteredCodes.length === 0 ? (
          <p className="text-gray-500 text-center py-6">لا توجد أكواد في هذا القسم.</p>
        ) : (
          <div className="space-y-2.5">
            {filteredCodes.map((c) => (
              <div
                key={c.id}
                className="bg-background border border-border/60 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-bold text-white text-sm" dir="ltr">
                      {c.code}
                    </span>
                    <button
                      onClick={() => copyText(c.code, `row-${c.id}`)}
                      className="text-gray-400 hover:text-primary"
                      title="نسخ الكود"
                    >
                      {copiedId === `row-${c.id}` ? (
                        <Check size={14} className="text-emerald-400" />
                      ) : (
                        <Copy size={14} />
                      )}
                    </button>
                    {c.is_used ? (
                      <span className="text-[11px] bg-amber-500/15 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full">
                        ربح {c.prize_label}
                      </span>
                    ) : (
                      <span className="text-[11px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                        متاح
                      </span>
                    )}
                    {c.note && <span className="text-xs text-gray-400">• {c.note}</span>}
                  </div>

                  {c.is_used && (
                    <div className="flex items-center gap-2 text-xs text-gray-300">
                      {c.winner_photo_url ? (
                        <img
                          src={c.winner_photo_url}
                          alt={c.winner_name || "فائز"}
                          className="w-5 h-5 rounded-full object-cover"
                        />
                      ) : (
                        <User size={14} className="text-blue-400" />
                      )}
                      <span className="font-semibold text-white">{c.winner_name || "غير معروف"}</span>
                      {c.winner_username && (
                        <a
                          href={`https://t.me/${c.winner_username}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-400 hover:underline"
                          dir="ltr"
                        >
                          @{c.winner_username}
                        </a>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {c.is_used && (
                    <button
                      onClick={() => handleToggleClaimed(c.id, !c.is_claimed)}
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors ${
                        c.is_claimed
                          ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                          : "bg-amber-500/10 text-amber-300 border-amber-500/30 hover:bg-amber-500/20"
                      }`}
                    >
                      {c.is_claimed ? <CheckCircle2 size={14} /> : <Clock size={14} />}
                      {c.is_claimed ? "تم التسليم" : "بانتظار التسليم"}
                    </button>
                  )}

                  <button
                    onClick={() => handleDeleteCode(c.id)}
                    className="p-2 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20"
                    title="حذف الكود"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}