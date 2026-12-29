"use client";

import { useState, useEffect } from "react";
import { Calendar, CalendarDays, Clock, Trophy, BarChart3 } from "lucide-react";
import TrackedLink from "@/components/TrackedLink";

function getDateString(offsetDays: number) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split("T")[0];
}

function getFormattedArabicDate(offsetDays: number) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toLocaleDateString("ar-EG", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function MatchesClient() {
  const [activeTab, setActiveTab] = useState<"today" | "tomorrow">("today");
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    const dateStr = getDateString(activeTab === "today" ? 0 : 1);
    fetch(`/api/matches?date=${dateStr}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) {
          setMatches(data.matches || []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError("تعذر تحميل المباريات");
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  const groupedByCompetition: Record<string, any[]> = {};
  matches.forEach((match: any) => {
    if (!groupedByCompetition[match.competitionName]) {
      groupedByCompetition[match.competitionName] = [];
    }
    groupedByCompetition[match.competitionName].push(match);
  });

  const isToday = activeTab === "today";

  return (
    <div className="container mx-auto px-4 py-8" dir="rtl">
      {/* الترويسة */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between mb-8">
        <div className="flex items-center gap-3">
          {isToday ? (
            <Calendar className="text-[var(--primary)] shrink-0" size={32} />
          ) : (
            <CalendarDays className="text-[var(--primary)] shrink-0" size={32} />
          )}
          <div>
            <h1 className="text-3xl font-bold text-white">
              {isToday ? "مباريات اليوم" : "مباريات الغد"}
            </h1>
            <p className="text-gray-400 text-sm">
              {getFormattedArabicDate(isToday ? 0 : 1)}
            </p>
          </div>
        </div>

        {/* تبويبا اليوم / الغد */}
        <div className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-1.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setActiveTab("today")}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-colors whitespace-nowrap ${
              isToday
                ? "bg-[var(--primary)] text-[#08121b] shadow-[0_0_16px_rgba(56,189,248,0.28)]"
                : "text-gray-300 hover:text-white"
            }`}
          >
            <Calendar size={16} />
            مباريات اليوم
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("tomorrow")}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-colors whitespace-nowrap ${
              !isToday
                ? "bg-[var(--primary)] text-[#08121b] shadow-[0_0_16px_rgba(56,189,248,0.28)]"
                : "text-gray-300 hover:text-white"
            }`}
          >
            <CalendarDays size={16} />
            مباريات الغد
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center">
          <p className="text-[var(--text-secondary)]">
            {isToday ? "جاري تحميل مباريات اليوم..." : "جاري تحميل مباريات الغد..."}
          </p>
        </div>
      ) : error ? (
        <div className="py-12 text-center">
          <p className="text-[var(--danger)]">{error}</p>
        </div>
      ) : matches.length === 0 ? (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-12 text-center">
          {isToday ? (
            <Calendar size={48} className="text-gray-600 mx-auto mb-4" />
          ) : (
            <CalendarDays size={48} className="text-gray-600 mx-auto mb-4" />
          )}
          <h2 className="text-xl font-bold text-white mb-2">
            {isToday ? "لا توجد مباريات اليوم" : "لا توجد مباريات الغد"}
          </h2>
          <p className="text-gray-400">
            {isToday
              ? "جرّب تصفح مباريات الغد أو تابعنا لاحقاً."
              : "تابعنا لاحقاً لمشاهدة جدول مباريات الغد."}
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedByCompetition).map(([competition, compMatches]) => (
            <div key={competition}>
              <div className="flex items-center gap-2 mb-4 border-r-4 border-[var(--primary)] pr-3">
                <Trophy className="text-[var(--primary)] shrink-0" size={20} />
                <h2 className="text-xl font-bold text-white">{competition}</h2>
                <span className="text-xs text-gray-400 bg-[var(--card)] px-2 py-0.5 rounded-full border border-[var(--border)] whitespace-nowrap">
                  {compMatches.length} مباراة
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {compMatches.map((match) => (
                  <div
                    key={match.id}
                    onClick={() => match.matchUrl && window.open(match.matchUrl, "_blank")}
                    className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 hover:border-[var(--primary)] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <Clock size={12} />
                        {new Date(match.utcDate).toLocaleTimeString("ar-EG", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-bold whitespace-nowrap ${
                          match.status === "upcoming"
                            ? "bg-blue-500/10 text-blue-400"
                            : match.status === "finished"
                            ? "bg-green-500/10 text-green-400"
                            : "bg-yellow-500/10 text-yellow-400"
                        }`}
                      >
                        {match.statusText}
                        {match.liveMinute && ` • ${match.liveMinute}'`}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      {/* المضيف */}
                      <div className="flex flex-col items-center flex-1 min-w-0">
                        <div className="w-12 h-12 rounded-full bg-white/90 p-1.5 flex items-center justify-center mb-1.5 shadow-sm">
                          {match.homeCrest ? (
                            <img
                              src={match.homeCrest}
                              alt={match.homeTeam}
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <div className="w-full h-full bg-slate-300 rounded-full" />
                          )}
                        </div>
                        <span className="text-xs text-white text-center line-clamp-1">
                          {match.homeTeam}
                        </span>
                      </div>

                      {/* النتيجة */}
                      <div className="flex flex-col items-center px-2 shrink-0">
                        {match.homeScore !== null && match.awayScore !== null ? (
                          <span
                            className="text-2xl font-bold text-white whitespace-nowrap"
                            dir="ltr"
                          >
                            {match.awayScore} - {match.homeScore}
                          </span>
                        ) : (
                          <span className="text-sm text-gray-500 font-bold">VS</span>
                        )}
                      </div>

                      {/* الضيف */}
                      <div className="flex flex-col items-center flex-1 min-w-0">
                        <div className="w-12 h-12 rounded-full bg-white/90 p-1.5 flex items-center justify-center mb-1.5 shadow-sm">
                          {match.awayCrest ? (
                            <img
                              src={match.awayCrest}
                              alt={match.awayTeam}
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <div className="w-full h-full bg-slate-300 rounded-full" />
                          )}
                        </div>
                        <span className="text-xs text-white text-center line-clamp-1">
                          {match.awayTeam}
                        </span>
                      </div>
                    </div>

                    <div onClick={(e) => e.stopPropagation()}>
                      <TrackedLink
                        href={`/matches/${match.id}/analysis`}
                        event="analysis-click"
                        eventData={{
                          matchId: match.id,
                          homeTeam: match.homeTeam,
                          awayTeam: match.awayTeam,
                        }}
                        className="flex items-center justify-center gap-2 bg-[var(--primary)]/10 hover:bg-[var(--primary)]/20 text-[var(--primary)] text-sm md:text-xs py-2 md:py-1.5 rounded-lg transition-colors mt-3 font-medium"
                      >
                        <BarChart3 size={16} className="md:w-3.5 md:h-3.5" />
                        تحليل المباراة
                      </TrackedLink>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
