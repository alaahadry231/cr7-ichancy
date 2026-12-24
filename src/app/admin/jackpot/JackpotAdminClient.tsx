"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  RotateCcw,
  Save,
  Trash2,
  XCircle,
} from "lucide-react";

interface Deposit {
  id: number;
  telegram_id: string;
  user_name: string;
  username: string | null;
  payment_method: "sham_cash" | "syriatel_cash";
  amount: string;
  transaction_ref: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

export default function JackpotAdminClient() {
  const [isVisible, setIsVisible] = useState(false);
  const [shamCodes, setShamCodes] = useState(["", ""]);
  const [syriatelCodes, setSyriatelCodes] = useState(["", ""]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/jackpot/admin");
      const data = await res.json();
      if (res.ok) {
        setIsVisible(Boolean(data.settings?.is_visible));
        const sc = data.settings?.sham_cash_codes || [];
        const sy = data.settings?.syriatel_cash_codes || [];
        setShamCodes([sc[0] || "", sc[1] || ""]);
        setSyriatelCodes([sy[0] || "", sy[1] || ""]);
        setTotalAmount(Number(data.totalAmount || 0));
        setDeposits(data.deposits || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleSaveSettings = async (nextVisible?: boolean) => {
    const visibleToSave = typeof nextVisible === "boolean" ? nextVisible : isVisible;
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/jackpot/admin", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          is_visible: visibleToSave,
          sham_cash_codes: shamCodes.map((c) => c.trim()).filter(Boolean),
          syriatel_cash_codes: syriatelCodes.map((c) => c.trim()).filter(Boolean),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setIsVisible(visibleToSave);
        setMessage({ type: "success", text: "تم حفظ إعدادات الجاكبوت بنجاح" });
      } else {
        setMessage({ type: "error", text: data.error || "تعذر الحفظ" });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleResetFund = async () => {
    const confirmed = window.confirm(
      "هل أنت متأكد من تصفير صندوق الجاكبوت إلى 0 بعد تسليم المبلغ؟ (سيبقى سجل الإيداعات القديم محفوظاً)"
    );
    if (!confirmed) return;

    setResetting(true);
    setMessage(null);
    try {
      const res = await fetch("/api/jackpot/admin/reset", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setTotalAmount(0);
        setMessage({ type: "success", text: "تم تصفير صندوق الجاكبوت إلى 0 بنجاح!" });
      } else {
        setMessage({ type: "error", text: data.error || "تعذر تصفير الصندوق" });
      }
    } finally {
      setResetting(false);
    }
  };

  const handleDepositAction = async (id: number, action: "approve" | "reject") => {
    setMessage(null);
    const res = await fetch(`/api/jackpot/admin/deposits/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const data = await res.json();
    if (res.ok) {
      setMessage({
        type: "success",
        text: action === "approve" ? "تمت الموافقة وإضافة المبلغ للصندوق" : "تم رفض الطلب",
      });
      await loadAdminData();
    } else {
      setMessage({ type: "error", text: data.error || "تعذر تحديث الطلب" });
    }
  };

  const handleDeleteDeposit = async (id: number) => {
    const confirmed = window.confirm(`هل أنت متأكد من حذف عملية الإيداع #${id} نهائياً؟`);
    if (!confirmed) return;

    setDeletingId(id);
    setMessage(null);
    try {
      const res = await fetch(`/api/jackpot/admin/deposits/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok) {
        setDeposits((prev) => prev.filter((d) => d.id !== id));
        setTotalAmount(Number(data.totalAmount || 0));
        setMessage({ type: "success", text: `تم حذف العملية #${id} بنجاح` });
      } else {
        setMessage({ type: "error", text: data.error || "تعذر حذف العملية" });
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 text-[#fdfaf5]" dir="rtl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/admin"
            className="mb-2 inline-flex items-center gap-1 text-xs text-neutral-400 hover:text-white"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            العودة للوحة الإدارة
          </Link>
          <h1 className="text-2xl font-black text-amber-400">إدارة جاكبوت التوقعات</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-2xl border border-amber-400/40 bg-[#22090d] px-4 py-2 text-center">
            <p className="text-[11px] text-neutral-400">الصندوق الحالي</p>
            <p className="font-mono text-lg font-black text-amber-400">
              {new Intl.NumberFormat("en-US").format(totalAmount)} ل.س
            </p>
          </div>
          <button
            type="button"
            disabled={resetting}
            onClick={handleResetFund}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/50 bg-red-600/20 px-4 py-3 text-xs font-bold text-red-200 transition hover:bg-red-600 hover:text-white disabled:opacity-50"
          >
            <RotateCcw className="h-4 w-4" />
            {resetting ? "جاري التصفير..." : "تصفير الصندوق"}
          </button>
        </div>
      </div>

      {message && (
        <div
          className={`mb-5 rounded-2xl px-4 py-3 text-sm font-bold ${
            message.type === "success"
              ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
              : "border border-red-500/40 bg-red-500/15 text-red-300"
          }`}
        >
          {message.text}
        </div>
      )}

      <section className="mb-8 rounded-3xl border border-[#4a1b22] bg-[#22090d] p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">حالة صفحة الجاكبوت وزر الإيداع</h2>
            <p className="text-xs text-neutral-400">
              لما تكون مطفية، بتظهر للمستخدمين شاشة "قيد التجهيز" وبيختفي زر الإيداع.
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSaveSettings(!isVisible)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              isVisible
                ? "bg-emerald-600 text-white hover:bg-emerald-500"
                : "bg-neutral-700 text-neutral-100 hover:bg-neutral-600"
            }`}
          >
            {isVisible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            {isVisible ? "مفعّلة للمستخدمين" : "وضع الصيانة (متوقفة)"}
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 rounded-2xl border border-[#4a1b22] bg-[#140507] p-4">
            <h3 className="text-sm font-bold text-amber-400">أكواد شام كاش (كود أو تنين)</h3>
            <input
              type="text"
              value={shamCodes[0]}
              onChange={(e) => setShamCodes([e.target.value, shamCodes[1]])}
              placeholder="كود شام كاش الأول"
              className="w-full rounded-xl border border-[#4a1b22] bg-[#22090d] px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
            />
            <input
              type="text"
              value={shamCodes[1]}
              onChange={(e) => setShamCodes([shamCodes[0], e.target.value])}
              placeholder="كود شام كاش الثاني (اختياري)"
              className="w-full rounded-xl border border-[#4a1b22] bg-[#22090d] px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
            />
          </div>

          <div className="space-y-2 rounded-2xl border border-[#4a1b22] bg-[#140507] p-4">
            <h3 className="text-sm font-bold text-amber-400">أكواد سيريتل كاش (كود أو تنين)</h3>
            <input
              type="text"
              value={syriatelCodes[0]}
              onChange={(e) => setSyriatelCodes([e.target.value, syriatelCodes[1]])}
              placeholder="كود سيريتل كاش الأول"
              className="w-full rounded-xl border border-[#4a1b22] bg-[#22090d] px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
            />
            <input
              type="text"
              value={syriatelCodes[1]}
              onChange={(e) => setSyriatelCodes([syriatelCodes[0], e.target.value])}
              placeholder="كود سيريتل كاش الثاني (اختياري)"
              className="w-full rounded-xl border border-[#4a1b22] bg-[#22090d] px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
            />
          </div>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={() => handleSaveSettings()}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#dc2626] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#b91c1c]"
        >
          <Save className="h-4 w-4" />
          {saving ? "جاري الحفظ..." : "حفظ الأكواد والإعدادات"}
        </button>
      </section>

      <section className="rounded-3xl border border-[#4a1b22] bg-[#22090d] p-6">
        <h2 className="mb-4 text-lg font-bold">سجل الإيداعات</h2>
        {loading ? (
          <p className="py-6 text-center text-sm text-neutral-400">جاري التحميل...</p>
        ) : deposits.length === 0 ? (
          <p className="py-6 text-center text-sm text-neutral-400">لا توجد إيداعات بعد.</p>
        ) : (
          <div className="space-y-3">
            {deposits.map((d) => (
              <div
                key={d.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#4a1b22] bg-[#140507] p-4"
              >
                <div className="space-y-0.5 text-xs">
                  <p className="text-sm font-extrabold text-white">
                    #{d.id} — {d.user_name}{" "}
                    {d.username && <span className="text-neutral-400">(@{d.username})</span>}
                  </p>
                  <p className="text-neutral-300">
                    {d.payment_method === "sham_cash" ? "شام كاش" : "سيريتل كاش"} ·{" "}
                    <span className="font-mono text-amber-400">
                      {new Intl.NumberFormat("en-US").format(Number(d.amount))} ل.س
                    </span>{" "}
                    · رقم العملية: <span className="font-mono">{d.transaction_ref}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {d.status === "pending" ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleDepositAction(d.id, "approve")}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        موافقة
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDepositAction(d.id, "reject")}
                        className="inline-flex items-center gap-1 rounded-xl bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-500"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        رفض
                      </button>
                    </>
                  ) : (
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        d.status === "approved"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-red-500/20 text-red-300"
                      }`}
                    >
                      {d.status === "approved" ? "معتمد" : "مرفوض"}
                    </span>
                  )}

                  <button
                    type="button"
                    disabled={deletingId === d.id}
                    onClick={() => handleDeleteDeposit(d.id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-red-500/40 bg-red-500/10 px-2.5 py-1.5 text-xs font-bold text-red-300 transition hover:bg-red-600 hover:text-white disabled:opacity-50"
                    title="حذف العملية"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    حذف
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}