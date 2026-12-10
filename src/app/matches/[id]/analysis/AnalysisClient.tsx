"use client";

import { useState, useEffect, use } from "react";
import {
  BarChart3,
  ArrowRight,
  Loader2,
  ShieldCheck,
  ShieldAlert,
  Shield,
  AlertTriangle,
} from "lucide-react";
import Link from "next/link";

export default function AnalysisClient({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const id = unwrappedParams.id;

  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 text-center flex flex-col items-center">
        <Loader2 className="animate-spin text-[var(--primary)] mb-4" size={48} />
        <p className="text-[var(--text-secondary)]">جاري تحليل المباراة...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <p className="text-[var(--danger)] text-lg">{error}</p>
        <Link href="/matches" className="inline-flex items-center gap-2 text-[var(--primary)] mt-4 hover:underline">
          <ArrowRight size={16} />
          العودة لمباريات اليوم
        </Link>
      </div>
    );
  }

  const prediction = analysis.prediction;

  // حالة عدم كفاية البيانات
  if (!prediction.hasData) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/matches" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            <ArrowRight size={24} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white">تحليل المباراة</h1>
            <p className="text-gray-400 text-sm">{analysis.match.competition}</p>
          </div>
        </div>

        <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-8 text-center">
          <AlertTriangle className="text-yellow-500 mx-auto mb-4" size={48} />
          <h2 className="text-xl font-bold text-white mb-2">لا توجد بيانات كافية</h2>
          <p className="text-gray-400 mb-4">{prediction.message}</p>
          <Link href="/matches" className="inline-flex items-center gap-2 text-[var(--primary)] hover:underline">
            <ArrowRight size={16} />
            العودة لمباريات اليوم
          </Link>
        </div>
      </div>
    );
  }

  // إعدادات مستوى الثقة
  const confidenceConfig = {
    low: { label: "منخفض", color: "bg-red-500/10 text-red-400", icon: ShieldAlert },
    medium: { label: "متوسط", color: "bg-yellow-500/10 text-yellow-400", icon: Shield },
    good: { label: "جيد", color: "bg-green-500/10 text-green-400", icon: ShieldCheck },
    unavailable: { label: "غير متاح", color: "bg-gray-500/10 text-gray-400", icon: ShieldAlert },
  }[prediction.confidence as "low" | "medium" | "good" | "unavailable"];

  const ConfidenceIcon = confidenceConfig.icon;

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/matches" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
          <ArrowRight size={24} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">تحليل المباراة</h1>
          <p className="text-gray-400 text-sm">{analysis.match.competition}</p>
        </div>
      </div>

      {/* تحذير (إذا موجود) */}
      {prediction.warning && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertTriangle className="shrink-0 mt-0.5" size={20} />
          <p className="text-sm">{prediction.warning}</p>
        </div>
      )}

      {/* النتيجة المتوقعة */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 md:p-8 mb-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-col items-center flex-1">
            <span className="text-xs md:text-sm text-gray-400 mb-2 text-center line-clamp-1">
              {analysis.match.homeTeam}
            </span>
            <span className="text-4xl md:text-5xl font-bold text-white">
              {prediction.predictedHomeScore}
            </span>
          </div>
          <div className="text-2xl md:text-3xl text-gray-500 font-bold">-</div>
          <div className="flex flex-col items-center flex-1">
            <span className="text-xs md:text-sm text-gray-400 mb-2 text-center line-clamp-1">
              {analysis.match.awayTeam}
            </span>
            <span className="text-4xl md:text-5xl font-bold text-white">
              {prediction.predictedAwayScore}
            </span>
          </div>
        </div>
        <p className="text-center text-sm text-gray-500 mt-4">النتيجة الأكثر احتمالاً</p>
      </div>

      {/* مستوى الثقة */}
      <div className={`${confidenceConfig.color} border border-current/20 rounded-xl p-4 mb-6 flex items-center gap-3`}>
        <ConfidenceIcon size={24} />
        <div>
          <p className="font-bold">مستوى الثقة: {confidenceConfig.label}</p>
          <p className="text-xs opacity-80">
            يعتمد على عدد المباريات المتاحة وجودة البيانات (وليس على ضمان النتيجة).
          </p>
        </div>
      </div>

      {/* الاحتمالات */}
      <div className="grid grid-cols-3 gap-3 md:gap-4 mb-6">
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 text-center">
          <p className="text-xs text-gray-400 mb-1">فوز {analysis.match.homeTeam}</p>
          <p className="text-2xl font-bold text-[var(--primary)]">{prediction.homeWinProbability}%</p>
        </div>
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 text-center">
          <p className="text-xs text-gray-400 mb-1">تعادل</p>
          <p className="text-2xl font-bold text-yellow-400">{prediction.drawProbability}%</p>
        </div>
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 text-center">
          <p className="text-xs text-gray-400 mb-1">فوز {analysis.match.awayTeam}</p>
          <p className="text-2xl font-bold text-[var(--primary)]">{prediction.awayWinProbability}%</p>
        </div>
      </div>

      {/* الأهداف المتوقعة */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6">
          <div className="flex items-center gap-2 mb-3">
            <BarChart3 className="text-[var(--primary)]" size={20} />
            <h3 className="font-bold text-white">{analysis.match.homeTeam}</h3>
          </div>
          <p className="text-sm text-gray-400 mb-1">الأهداف المتوقعة</p>
          <p className="text-2xl md:text-3xl font-bold text-[var(--primary)]">
            {prediction.expectedHomeGoals}
          </p>
        </div>

        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6">
          <div className="flex items-center gap-2 mb-3">
            <BarChart3 className="text-[var(--primary)]" size={20} />
            <h3 className="font-bold text-white">{analysis.match.awayTeam}</h3>
          </div>
          <p className="text-sm text-gray-400 mb-1">الأهداف المتوقعة</p>
          <p className="text-2xl md:text-3xl font-bold text-[var(--primary)]">
            {prediction.expectedAwayGoals}
          </p>
        </div>
      </div>

      {/* إحصائيات آخر المباريات */}
      {prediction.homeStats && prediction.awayStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4">
            <h4 className="font-bold text-white mb-2">{analysis.match.homeTeam}</h4>
            <p className="text-xs text-gray-400">
              آخر {prediction.homeStats.matchesUsed} مباراة:
              <span className="text-green-400 mr-1"> {prediction.homeStats.wins} فوز</span>،
              <span className="text-yellow-400 mr-1"> {prediction.homeStats.draws} تعادل</span>،
              <span className="text-red-400 mr-1"> {prediction.homeStats.losses} خسارة</span>
            </p>
          </div>
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4">
            <h4 className="font-bold text-white mb-2">{analysis.match.awayTeam}</h4>
            <p className="text-xs text-gray-400">
              آخر {prediction.awayStats.matchesUsed} مباراة:
              <span className="text-green-400 mr-1"> {prediction.awayStats.wins} فوز</span>،
              <span className="text-yellow-400 mr-1"> {prediction.awayStats.draws} تعادل</span>،
              <span className="text-red-400 mr-1"> {prediction.awayStats.losses} خسارة</span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}