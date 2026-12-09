"use client";

import { useState, useEffect, use } from "react";
import { BarChart3, ArrowRight, Loader2 } from "lucide-react";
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

      {/* بطاقة النتيجة المتوقعة */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 md:p-8 mb-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-col items-center flex-1">
            <span className="text-xs md:text-sm text-gray-400 mb-2 text-center line-clamp-1">{analysis.match.homeTeam}</span>
            <span className="text-4xl md:text-5xl font-bold text-white">{analysis.prediction.predictedHomeScore}</span>
          </div>
          <div className="text-2xl md:text-3xl text-gray-500 font-bold">-</div>
          <div className="flex flex-col items-center flex-1">
            <span className="text-xs md:text-sm text-gray-400 mb-2 text-center line-clamp-1">{analysis.match.awayTeam}</span>
            <span className="text-4xl md:text-5xl font-bold text-white">{analysis.prediction.predictedAwayScore}</span>
          </div>
        </div>
        <p className="text-center text-sm text-gray-500 mt-4">النتيجة المتوقعة</p>
      </div>

      {/* تفاصيل الأهداف المتوقعة */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6">
          <div className="flex items-center gap-2 mb-3">
            <BarChart3 className="text-[var(--primary)]" size={20} />
            <h3 className="font-bold text-white">{analysis.match.homeTeam}</h3>
          </div>
          <p className="text-sm text-gray-400 mb-1">الأهداف المتوقعة</p>
          <p className="text-2xl md:text-3xl font-bold text-[var(--primary)]">{analysis.prediction.expectedHomeGoals}</p>
          <p className="text-xs text-gray-500 mt-2">{analysis.stats.homeMatchesCount} مباراة سابقة</p>
        </div>

        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6">
          <div className="flex items-center gap-2 mb-3">
            <BarChart3 className="text-[var(--primary)]" size={20} />
            <h3 className="font-bold text-white">{analysis.match.awayTeam}</h3>
          </div>
          <p className="text-sm text-gray-400 mb-1">الأهداف المتوقعة</p>
          <p className="text-2xl md:text-3xl font-bold text-[var(--primary)]">{analysis.prediction.expectedAwayGoals}</p>
          <p className="text-xs text-gray-500 mt-2">{analysis.stats.awayMatchesCount} مباراة سابقة</p>
        </div>
      </div>
    </div>
  );
}