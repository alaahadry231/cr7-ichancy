"use client";

import { useState, useEffect, use, useMemo } from "react";
import {
  ArrowRight,
  Loader2,
  AlertTriangle,
  Sparkles,
  Copy,
  Check,
  Target,
  TrendingUp,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";

function factorial(n: number): number {
  if (n <= 1) return 1;
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

function poisson(lambda: number, k: number): number {
  if (lambda <= 0) return k === 0 ? 1 : 0;
  return (Math.exp(-lambda) * Math.pow(lambda, k)) / factorial(k);
}

function computePoissonInsights(xgHome: number, xgAway: number) {
  const lh = Math.max(0.15, Number(xgHome) || 0.8);
  const la = Math.max(0.15, Number(xgAway) || 0.8);

  const scores: { home: number; away: number; prob: number }[] = [];
  let under25 = 0;

  for (let h = 0; h <= 6; h++) {
    for (let a = 0; a <= 6; a++) {
      const p = poisson(lh, h) * poisson(la, a);
      scores.push({ home: h, away: a, prob: p });
      if (h + a <= 2) under25 += p;
    }
  }

  scores.sort((x, y) => y.prob - x.prob);
  const topScores = scores.slice(0, 3).map((s) => ({
    label: `${s.home} - ${s.away}`,
    pct: Math.round(s.prob * 100),
  }));

  const over25 = Math.max(0, Math.min(99, Math.round((1 - under25) * 100)));
  const btts = Math.max(
    0,
    Math.min(99, Math.round((1 - Math.exp(-lh)) * (1 - Math.exp(-la)) * 100))
  );

  return { topScores, over25, under25: 100 - over25, btts };
}

export default function AnalysisClient({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const id = unwrappedParams.id;

  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch(`/api/matches/${id}/analysis`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setAnalysis(data);
        } else {
          setError(data.message || "تعذر تحميل التحليل.");
        }
        setLoading(false);
      })
      .catch(() => {
        setError("تعذر الاتصال بالسيرفر.");
        setLoading(false);
      });
  }, [id]);

  const poissonInsights = useMemo(() => {
    const pred = analysis?.prediction;
    if (!pred?.hasData) return null;
    return computePoissonInsights(pred.expectedHomeGoals, pred.expectedAwayGoals);
  }, [analysis]);

  if (loading) {
    return (
      <div className="container mx-auto flex min-h-[60vh] flex-col items-center justify-center px-4 py-12 text-center">
        <Loader2 className="mb-4 animate-spin text-primary" size={44} />
        <p className="text-sm text-silver">جاري تحليل المباراة بالذكاء الاصطناعي...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto max-w-xl px-4 py-12 text-center" dir="rtl">
        <div className="rounded-3xl border border-border bg-surface p-8">
          <AlertTriangle className="mx-auto mb-3 text-rose-400" size={40} />
          <p className="mb-4 text-base text-rose-300">{error}</p>
          <Link
            href="/matches"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-[#08121b] hover:bg-primary-hover"
          >
            <ArrowRight size={16} />
            العودة لمباريات اليوم
          </Link>
        </div>
      </div>
    );
  }

  const prediction = analysis.prediction;
  const match = analysis.match;

  if (!prediction.hasData) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-8" dir="rtl">
        <div className="mb-6 flex items-center gap-3">
          <Link href="/matches" className="rounded-xl border border-border bg-card p-2 text-silver hover:text-white">
            <ArrowRight size={20} />
          </Link>
          <div>
            <h1 className="font-cairo text-2xl font-bold text-white">تحليل المباراة</h1>
            <p className="text-sm text-silver">{match.competition}</p>
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-surface p-8 text-center">
          <AlertTriangle className="mx-auto mb-4 text-amber-400" size={44} />
          <h2 className="mb-2 text-xl font-bold text-white">لا توجد بيانات كافية</h2>
          <p className="mb-5 text-sm text-silver">{prediction.message}</p>
          <Link href="/matches" className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline">
            <ArrowRight size={16} />
            العودة لمباريات اليوم
          </Link>
        </div>
      </div>
    );
  }

  const homeProb = Number(prediction.homeWinProbability || 0);
  const drawProb = Number(prediction.drawProbability || 0);
  const awayProb = Number(prediction.awayWinProbability || 0);

  const confidenceLabel =
    prediction.confidence === "good"
      ? "عالية"
      : prediction.confidence === "medium"
      ? "متوسطة"
      : "منخفضة";

  let recommendation = "مباراة متوازنة — تعادل أو هدف منخفض";
  if (homeProb >= awayProb && homeProb >= drawProb) {
    recommendation =
      homeProb >= 55 ? `فوز ${match.homeTeam} (1)` : `فوز أو تعادل ${match.homeTeam} (1X)`;
  } else if (awayProb >= homeProb && awayProb >= drawProb) {
    recommendation =
      awayProb >= 55 ? `فوز ${match.awayTeam} (2)` : `فوز أو تعادل ${match.awayTeam} (X2)`;
  }

  const handleCopySummary = async () => {
    const text = [
      `📊 تحليل مباراة: ${match.homeTeam} ضد ${match.awayTeam}`,
      `🏆 ${match.competition || ""}`,
      `⚽ النتيجة المتوقعة: ${prediction.predictedHomeScore} - ${prediction.predictedAwayScore} (xG: ${prediction.expectedHomeGoals} - ${prediction.expectedAwayGoals})`,
      `📈 الاحتمالات: ${match.homeTeam} ${homeProb}% | تعادل ${drawProb}% | ${match.awayTeam} ${awayProb}%`,
      poissonInsights ? `🔥 أكثر من 2.5 هدف: ${poissonInsights.over25}% | كلا الفريقين يسجل: ${poissonInsights.btts}%` : "",
      `🎯 التوصية الإحصائية: ${recommendation} (الثقة: ${confidenceLabel})`,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8" dir="rtl">
      <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-2xl">
        {/* الترويسة */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/35 bg-primary/10 text-primary">
              <Sparkles size={20} />
            </div>
            <div>
              <h1 className="font-cairo text-lg font-extrabold text-white">تحليل المباراة</h1>
              <p className="text-xs text-silver">{match.competition}</p>
            </div>
          </div>
          <Link
            href="/matches"
            className="rounded-xl border border-border bg-card p-2 text-silver transition hover:border-primary/50 hover:text-white"
            title="العودة للمباريات"
          >
            <ArrowRight size={18} />
          </Link>
        </div>

        <div className="space-y-5 p-4 sm:p-6">
          {prediction.warning && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-300">
              <AlertTriangle className="mt-0.5 shrink-0" size={16} />
              <p>{prediction.warning}</p>
            </div>
          )}

          {/* بطاقة النتيجة المتوقعة + xG + أرجح النتائج */}
          <div className="rounded-2xl border border-primary/35 bg-gradient-to-b from-card to-background p-4 sm:p-5 shadow-[0_0_24px_rgba(56,189,248,0.1)]">
            <div className="grid grid-cols-2 items-center gap-3 text-center sm:grid-cols-[1fr_auto_1fr] sm:gap-4">
              {/* المضيف (يمين في RTL) */}
              <div className="order-1 rounded-xl bg-surface/50 px-2 py-2.5 sm:bg-transparent sm:p-0">
                <p className="font-cairo text-sm font-bold leading-snug text-white sm:text-base">
                  {match.homeTeam}
                </p>
                {prediction.homeStats && (
                  <p className="mt-1 whitespace-nowrap text-[11px] text-silver" dir="ltr">
                    <span className="text-emerald-400">{prediction.homeStats.wins}W</span>{" "}
                    <span className="text-amber-300">{prediction.homeStats.draws}D</span>{" "}
                    <span className="text-rose-400">{prediction.homeStats.losses}L</span>
                  </p>
                )}
                <p className="mt-1 whitespace-nowrap font-mono text-[11px] text-emerald-400" dir="ltr">
                  xG: {prediction.expectedHomeGoals}
                </p>
              </div>

              {/* صندوق النتيجة (عرض كامل تحت الفريقين على الموبايل، وسط على الكمبيوتر) */}
              <div className="order-3 col-span-2 rounded-2xl border border-border bg-surface px-6 py-3 sm:order-2 sm:col-span-1 sm:min-w-[165px]">
                <p className="mb-1 whitespace-nowrap text-[11px] font-semibold text-primary">
                  النتيجة المتوقعة
                </p>
                <p
                  className="whitespace-nowrap font-mono text-3xl font-black tracking-wide text-white sm:text-4xl"
                  dir="ltr"
                >
                  {prediction.predictedAwayScore} <span className="mx-1 text-primary">-</span>{" "}
                  {prediction.predictedHomeScore}
                </p>
                <p className="mt-1 whitespace-nowrap font-mono text-[11px] text-silver" dir="ltr">
                  xG: {prediction.expectedAwayGoals} - {prediction.expectedHomeGoals}
                </p>
              </div>

              {/* الضيف (يسار في RTL) */}
              <div className="order-2 rounded-xl bg-surface/50 px-2 py-2.5 sm:order-3 sm:bg-transparent sm:p-0">
                <p className="font-cairo text-sm font-bold leading-snug text-white sm:text-base">
                  {match.awayTeam}
                </p>
                {prediction.awayStats && (
                  <p className="mt-1 whitespace-nowrap text-[11px] text-silver" dir="ltr">
                    <span className="text-emerald-400">{prediction.awayStats.wins}W</span>{" "}
                    <span className="text-amber-300">{prediction.awayStats.draws}D</span>{" "}
                    <span className="text-rose-400">{prediction.awayStats.losses}L</span>
                  </p>
                )}
                <p className="mt-1 whitespace-nowrap font-mono text-[11px] text-primary" dir="ltr">
                  xG: {prediction.expectedAwayGoals}
                </p>
              </div>
            </div>

            {poissonInsights && (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 border-t border-border pt-4 text-xs">
                <span className="text-silver">أرجح النتائج:</span>
                {poissonInsights.topScores.map((s) => (
                  <span
                    key={s.label}
                    className="whitespace-nowrap rounded-lg border border-border bg-surface px-2.5 py-1 font-mono font-bold text-white"
                    dir="ltr"
                  >
                    {s.label} <span className="text-primary">({s.pct}%)</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* شريط احتمالات الفوز / التعادل / الخسارة */}
          <div className="rounded-2xl border border-border bg-background/60 p-4">
            <div className="mb-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-border bg-surface p-2.5">
                <p className="truncate text-[11px] text-silver">{match.homeTeam}</p>
                <p className="font-mono text-lg font-black text-emerald-400">{homeProb}%</p>
              </div>
              <div className="rounded-xl border border-border bg-surface p-2.5">
                <p className="text-[11px] text-silver">تعادل</p>
                <p className="font-mono text-lg font-black text-white">{drawProb}%</p>
              </div>
              <div className="rounded-xl border border-border bg-surface p-2.5">
                <p className="truncate text-[11px] text-silver">{match.awayTeam}</p>
                <p className="font-mono text-lg font-black text-primary">{awayProb}%</p>
              </div>
            </div>

            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-surface">
              <div style={{ width: `${homeProb}%` }} className="bg-emerald-400 transition-all" />
              <div style={{ width: `${drawProb}%` }} className="bg-slate-400/70 transition-all" />
              <div style={{ width: `${awayProb}%` }} className="bg-primary transition-all" />
            </div>
          </div>

          {/* أكثر من 2.5 هدف + كلا الفريقين يسجل (BTTS) */}
          {poissonInsights && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-border bg-background/60 p-4">
                <div className="mb-2 flex items-center justify-between text-xs font-bold">
                  <span className="text-white">أكثر من 2.5 هدف</span>
                  <span className="font-mono text-primary">{poissonInsights.over25}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-surface">
                  <div
                    style={{ width: `${poissonInsights.over25}%` }}
                    className="h-full rounded-full bg-primary transition-all"
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-background/60 p-4">
                <div className="mb-2 flex items-center justify-between text-xs font-bold">
                  <span className="text-white">كلا الفريقين يسجل (BTTS)</span>
                  <span className="font-mono text-emerald-400">{poissonInsights.btts}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-surface">
                  <div
                    style={{ width: `${poissonInsights.btts}%` }}
                    className="h-full rounded-full bg-emerald-400 transition-all"
                  />
                </div>
              </div>
            </div>
          )}

          {/* التوصية الإحصائية */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/40 bg-primary/10 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/20 text-primary">
                <Target size={20} />
              </div>
              <div>
                <p className="text-xs font-semibold text-primary">التوصية الإحصائية</p>
                <p className="font-cairo text-base font-extrabold text-white">{recommendation}</p>
              </div>
            </div>
            <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-bold text-white">
              الثقة: {confidenceLabel}
            </span>
          </div>

          {/* نقاط القراءة الفنية */}
          {poissonInsights && (
            <div className="rounded-2xl border border-border bg-background/60 p-5">
              <h3 className="mb-3 flex items-center gap-2 font-cairo text-sm font-bold text-white">
                <TrendingUp size={16} className="text-primary" />
                نقاط القراءة الفنية
              </h3>
              <ul className="space-y-2 text-xs leading-relaxed text-silver">
                <li>
                  • الأهداف المتوقعة (xG): <span className="font-bold text-white">{match.homeTeam}</span> ({prediction.expectedHomeGoals}) مقابل{" "}
                  <span className="font-bold text-white">{match.awayTeam}</span> ({prediction.expectedAwayGoals}).
                </li>
                <li>
                  • أقرب 3 نتائج محتملة:{" "}
                  {poissonInsights.topScores.map((s) => `${s.label} (${s.pct}%)`).join("، ")}.
                </li>
                <li>
                  •{" "}
                  {poissonInsights.over25 >= 55
                    ? `تميل المباراة لطابع هجومي مفتوح باحتمال ${poissonInsights.over25}% لأكثر من 2.5 هدف.`
                    : `تميل لمباراة متوازنة أو دفاعية باحتمال ${poissonInsights.under25}% لأقل من 2.5 هدف.`}
                </li>
              </ul>
            </div>
          )}

          {/* زر النسخ + إخلاء المسؤولية */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-extrabold text-[#08121b] shadow-[0_0_16px_rgba(56,189,248,0.3)] transition hover:bg-primary-hover"
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? "تم نسخ الملخص!" : "نسخ ملخص التحليل"}
            </button>
            <p className="inline-flex items-center gap-1.5 text-[11px] text-muted">
              <ShieldCheck size={14} />
              تقديرات إحصائية مبنية على الأداء — النتائج غير مضمونة.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
