"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, Medal, RefreshCw, Trophy } from "lucide-react";
import JackpotDepositModal from "@/components/JackpotDepositModal";

interface LeaderboardRow {
  telegram_id: string;
  first_name: string;
  username: string | null;
  total_points: number;
  exact_hits: number;
  predictions_count: number;
}

export default function JackpotClient({
  isHiddenPreview,
}: {
  isHiddenPreview: boolean;
}) {
  const [totalAmount, setTotalAmount] = useState(0);
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/jackpot");
      if (res.ok) {
        const data = await res.json();
        setTotalAmount(Number(data.totalAmount || 0));
        setLeaderboard(data.leaderboard || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const formatAmount = (n: number) => new Intl.NumberFormat("en-US").format(n);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8" dir="rtl">
      {isHiddenPreview && (
        <div className="mb-4 rounded-2xl border border-amber-500/40 bg-amber-500/15 px-4 py-2.5 text-center text-xs font-bold text-amber-300">
          وضع المعاينة للإدارة: هذه الصفحة مخفية حالياً عن المستخدمين ويمكنك إظهارها من /admin/jackpot
        </div>
      )}

      <section className="relative overflow-hidden rounded-3xl border border-amber-500/40 bg-gradient-to-b from-[#2d0b10] to-[#140507] p-8 text-center shadow-2xl">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-400">
          <Trophy className="h-8 w-8" />
        </div>
        <h1 className="mb-2 text-2xl font-black text-amber-400 sm:text-3xl">
          جاكبوت التوقعات
        </h1>
        <p className="mb-6 text-sm text-neutral-300">
          إجمالي المبلغ المتجمع حالياً في صندوق الجاكبوت من إيداعات المشاركين المعتمدة
        </p>

        <div className="mx-auto mb-6 max-w-md rounded-2xl border border-amber-400/50 bg-[#140507]/90 px-6 py-5 shadow-inner">
          <p className="mb-1 text-xs font-semibold text-neutral-400">رصيد الصندوق الحالي</p>
          <p className="font-mono text-4xl font-black tracking-wide text-amber-400 sm:text-5xl">
            {loading ? "..." : formatAmount(totalAmount)}
          </p>
          <p className="mt-1 text-sm font-bold text-[#fdfaf5]">ليرة سورية قديمة</p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <JackpotDepositModal buttonLabel="إيداع مبلغ في الصندوق" />
          <Link
            href="/weekly-challenge"
            className="inline-flex items-center justify-center rounded-2xl border border-[#4a1b22] bg-[#22090d] px-5 py-3 text-sm font-bold text-white transition hover:border-amber-400/50"
          >
            الانتقال لتحدي التوقعات
          </Link>
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-1.5 rounded-2xl border border-[#4a1b22] bg-[#22090d] px-4 py-3 text-sm font-bold text-neutral-200 hover:bg-[#331015]"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            تحديث
          </button>
        </div>
      </section>

      <section className="mt-8 rounded-3xl border border-[#4a1b22] bg-[#22090d] p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#fdfaf5]">
            <Award className="h-5 w-5 text-amber-400" />
            ترتيب أصحاب النقاط
          </h2>
          <span className="rounded-full bg-[#140507] px-3 py-1 text-xs font-bold text-neutral-300">
            {leaderboard.length} مشارك
          </span>
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-neutral-400">جاري تحميل الترتيب...</p>
        ) : leaderboard.length === 0 ? (
          <p className="py-8 text-center text-sm text-neutral-400">
            لا يوجد مشاركون بنقاط بعد.
          </p>
        ) : (
          <div className="space-y-2.5">
            {leaderboard.map((row, index) => {
              const rank = index + 1;
              const rankStyle =
                rank === 1
                  ? "border-amber-400/60 bg-amber-500/15"
                  : rank === 2
                  ? "border-neutral-300/40 bg-neutral-300/10"
                  : rank === 3
                  ? "border-orange-500/40 bg-orange-500/10"
                  : "border-[#4a1b22] bg-[#140507]";

              return (
                <div
                  key={row.telegram_id}
                  className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 ${rankStyle}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#140507] text-sm font-black text-amber-400">
                      {rank <= 3 ? <Medal className="h-5 w-5" /> : rank}
                    </div>
                    <div>
                      <p className="text-sm font-extrabold text-white">{row.first_name}</p>
                      <p className="text-xs text-neutral-400">
                        {row.username ? `@${row.username} · ` : ""}
                        توقعات صحيحة تماماً: {row.exact_hits}
                      </p>
                    </div>
                  </div>
                  <div className="text-left">
                    <p className="font-mono text-lg font-black text-amber-400">
                      {row.total_points}
                    </p>
                    <p className="text-[11px] text-neutral-400">نقطة</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}