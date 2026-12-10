"use client";

import { useState, useEffect } from "react";
import { Calendar, Clock, Trophy, ArrowRight, BarChart3 } from "lucide-react";
import Link from "next/link";

export default function MatchesTomorrowClient() {
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split("T")[0];

    fetch(`/api/matches?date=${tomorrowStr}`)
      .then((res) => res.json())
      .then((data) => {
        setMatches(data.matches || []);
        setLoading(false);
      })
      .catch(() => {
        setError("تعذر تحميل المباريات");
        setLoading(false);
      });
  }, []);

  const groupedByCompetition: Record<string, any[]> = {};
  matches.forEach((match: any) => {
    if (!groupedByCompetition[match.competitionName]) {
      groupedByCompetition[match.competitionName] = [];
    }
    groupedByCompetition[match.competitionName].push(match);
  });

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <p className="text-[var(--text-secondary)]">جاري تحميل المباريات...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <p className="text-[var(--danger)]">{error}</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Calendar className="text-[var(--primary)]" size={32} />
          <div>
            <h1 className="text-3xl font-bold text-white">مباريات الغد</h1>
            <p className="text-gray-400 text-sm">
              {new Date(Date.now() + 86400000).toLocaleDateString("ar-EG", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </div>
        <Link
          href="/matches"
          className="flex items-center gap-2 text-sm text-[var(--primary)] hover:text-[var(--primary-hover)] transition-colors"
        >
          مباريات اليوم
          <ArrowRight size={16} />
        </Link>
      </div>

      {matches.length === 0 ? (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-12 text-center">
          <Calendar size={48} className="text-gray-600 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">لا توجد مباريات غداً</h2>
          <p className="text-gray-400">تابعنا لاحقاً لمشاهدة مباريات جديدة.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedByCompetition).map(([competition, compMatches]) => (
            <div key={competition}>
              <div className="flex items-center gap-2 mb-4 border-r-4 border-[var(--primary)] pr-3">
                <Trophy className="text-[var(--primary)]" size={20} />
                <h2 className="text-xl font-bold text-white">{competition}</h2>
                <span className="text-xs text-gray-400 bg-[var(--card)] px-2 py-0.5 rounded-full border border-[var(--border)]">
                  {compMatches.length} مباراة
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {compMatches.map((match) => (
                  <div
                    key={match.id}
                    onClick={() => window.open(match.matchUrl, "_blank")}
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
                        className={`text-xs px-2 py-0.5 rounded-full font-bold ${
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
                      <div className="flex flex-col items-center flex-1">
                        {match.homeCrest ? (
                          <img
                            src={match.homeCrest}
                            alt={match.homeTeam}
                            className="w-10 h-10 object-contain mb-1"
                          />
                        ) : (
                          <div className="w-10 h-10 bg-[var(--background)] rounded-full mb-1" />
                        )}
                        <span className="text-xs text-white text-center line-clamp-1">{match.homeTeam}</span>
                      </div>

                      <div className="flex flex-col items-center px-2">
                        {match.homeScore !== null && match.awayScore !== null ? (
                          <span className="text-2xl font-bold text-white">
                            {match.homeScore} - {match.awayScore}
                          </span>
                        ) : (
                          <span className="text-sm text-gray-500 font-bold">VS</span>
                        )}
                      </div>

                      <div className="flex flex-col items-center flex-1">
                        {match.awayCrest ? (
                          <img
                            src={match.awayCrest}
                            alt={match.awayTeam}
                            className="w-10 h-10 object-contain mb-1"
                          />
                        ) : (
                          <div className="w-10 h-10 bg-[var(--background)] rounded-full mb-1" />
                        )}
                        <span className="text-xs text-white text-center line-clamp-1">{match.awayTeam}</span>
                      </div>
                    </div>

                    <Link
                      href={`/matches/${match.id}/analysis`}
                      onClick={(e) => {
                        e.stopPropagation();
                        fetch("/api/track/analysis-click", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            matchId: match.id,
                            homeTeam: match.homeTeam,
                            awayTeam: match.awayTeam,
                          }),
                        }).catch(() => {});
                      }}
                      className="flex items-center justify-center gap-2 bg-[var(--primary)]/10 hover:bg-[var(--primary)]/20 text-[var(--primary)] text-sm md:text-xs py-2 md:py-1.5 rounded-lg transition-colors mt-3 font-medium"
                    >
                      <BarChart3 size={16} className="md:w-3.5 md:h-3.5" />
                      تحليل المباراة
                    </Link>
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