"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Wallet, X } from "lucide-react";

type PaymentMethod = "sham_cash" | "syriatel_cash";

interface JackpotStatus {
  isVisible: boolean;
  isAdmin: boolean;
  shamCashCodes: string[];
  syriatelCashCodes: string[];
  user: { telegram_id: string; first_name: string; username: string | null } | null;
}

export default function JackpotDepositModal({
  buttonLabel = "إيداع مبلغ في صندوق الجاكبوت",
  className = "",
}: {
  buttonLabel?: string;
  className?: string;
}) {
  const [status, setStatus] = useState<JackpotStatus | null>(null);
  const [open, setOpen] = useState(false);
  const [method, setMethod] = useState<PaymentMethod>("sham_cash");
  const [amount, setAmount] = useState("");
  const [transactionRef, setTransactionRef] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  useEffect(() => {
    fetch("/api/jackpot")
      .then(async (res) => {
        if (!res.ok) return null;
        return res.json();
      })
      .then((data) => {
        if (data) setStatus(data);
      })
      .catch(() => {});
  }, []);

  if (!status || (!status.isVisible && !status.isAdmin)) {
    return null;
  }

  const codes =
    method === "sham_cash" ? status.shamCashCodes : status.syriatelCashCodes;

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
      setTimeout(() => setCopied(null), 1800);
    } catch {}
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/jackpot/deposit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payment_method: method,
          amount: Number(amount),
          transaction_ref: transactionRef.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "تعذر إرسال طلب الإيداع" });
      } else {
        setFeedback({
          type: "success",
          text: data.message || "تم إرسال الطلب بنجاح وبانتظار موافقة الإدارة",
        });
        setAmount("");
        setTransactionRef("");
      }
    } catch {
      setFeedback({ type: "error", text: "خطأ في الاتصال بالخادم" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setFeedback(null);
          setOpen(true);
        }}
        className={`inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-amber-500 to-yellow-600 px-5 py-3 text-sm font-bold text-[#140507] shadow-lg shadow-amber-900/30 transition hover:brightness-110 ${className}`}
      >
        <Wallet className="h-4 w-4" />
        {buttonLabel}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          dir="rtl"
        >
          <div className="relative w-full max-w-md rounded-3xl border border-[#4a1b22] bg-[#22090d] p-6 text-[#fdfaf5] shadow-2xl">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute left-4 top-4 rounded-full border border-[#4a1b22] p-1.5 text-neutral-300 hover:bg-[#3a1218]"
              aria-label="إغلاق"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="mb-1 text-xl font-extrabold text-amber-400">
              إيداع في صندوق جاكبوت التوقعات
            </h2>
            <p className="mb-5 text-xs text-neutral-300">
              اختر طريقة التحويل وأرسل المبلغ بالليرة القديمة مع رقم العملية، وسيتم التحقق والموافقة من الإدارة.
            </p>

            {!status.user ? (
              <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-center text-sm text-amber-200">
                لازم تكون مسجل دخول بحساب تيليغرام أولاً حتى نعرف مين صاحب الإيداع.
                <br />
                ارجع لأعلى صفحة تحدي التوقعات واضغط تسجيل الدخول عبر تيليغرام.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setMethod("sham_cash")}
                    className={`rounded-xl border px-3 py-2.5 text-sm font-bold transition ${
                      method === "sham_cash"
                        ? "border-amber-400 bg-amber-500/20 text-amber-300"
                        : "border-[#4a1b22] bg-[#140507] text-neutral-300"
                    }`}
                  >
                    شام كاش
                  </button>
                  <button
                    type="button"
                    onClick={() => setMethod("syriatel_cash")}
                    className={`rounded-xl border px-3 py-2.5 text-sm font-bold transition ${
                      method === "syriatel_cash"
                        ? "border-amber-400 bg-amber-500/20 text-amber-300"
                        : "border-[#4a1b22] bg-[#140507] text-neutral-300"
                    }`}
                  >
                    سيريتل كاش
                  </button>
                </div>

                <div className="rounded-2xl border border-[#4a1b22] bg-[#140507] p-3">
                  <p className="mb-2 text-xs font-semibold text-neutral-300">
                    أكواد التحويل المتاحة ({method === "sham_cash" ? "شام كاش" : "سيريتل كاش"}):
                  </p>
                  {codes.length === 0 ? (
                    <p className="text-xs text-red-300">لم يتم إضافة أكواد لهذه الطريقة بعد.</p>
                  ) : (
                    <div className="space-y-2">
                      {codes.map((code, idx) => (
                        <div
                          key={`${code}-${idx}`}
                          className="flex items-center justify-between gap-2 rounded-xl border border-[#4a1b22] bg-[#22090d] px-3 py-2"
                        >
                          <span className="font-mono text-sm text-amber-300" dir="ltr">
                            {code}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(code)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#dc2626] px-2.5 py-1 text-xs font-bold text-white hover:bg-[#b91c1c]"
                          >
                            {copied === code ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                تم النسخ
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                نسخ
                              </>
                            )}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-200">
                    المبلغ الذي حولته (بالليرة القديمة)
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="مثال: 25000"
                    className="w-full rounded-xl border border-[#4a1b22] bg-[#140507] px-3 py-2.5 text-sm text-white outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-200">
                    رقم العملية
                  </label>
                  <input
                    type="text"
                    required
                    value={transactionRef}
                    onChange={(e) => setTransactionRef(e.target.value)}
                    placeholder="أدخل رقم العملية الذي وصلك"
                    className="w-full rounded-xl border border-[#4a1b22] bg-[#140507] px-3 py-2.5 text-sm text-white outline-none focus:border-amber-400"
                  />
                </div>

                {feedback && (
                  <div
                    className={`rounded-xl px-3 py-2.5 text-xs font-bold ${
                      feedback.type === "success"
                        ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                        : "border border-red-500/40 bg-red-500/15 text-red-300"
                    }`}
                  >
                    {feedback.text}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-[#dc2626] py-3 text-sm font-extrabold text-white transition hover:bg-[#b91c1c] disabled:opacity-50"
                >
                  {submitting ? "جاري الإرسال..." : "تأكيد وإرسال طلب الإيداع"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}