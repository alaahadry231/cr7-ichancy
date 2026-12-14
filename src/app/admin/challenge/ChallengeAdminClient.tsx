"use client";

import { useState, useEffect } from "react";
import { Trophy, Plus, Check } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ChallengeAdminClient() {
  const [matches, setMatches] = useState<any[]>([]);
  const [challengeMatches, setChallengeMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const router = useRouter();

  useEffect(() => {
    Promise.all([
      fetch("/api/challenge/matches-today").then(res => res.json()),
      fetch("/api/challenge/all-matches").then(res => res.json()),
    ])
      .then(([todayData, allData]) => {
        setMatches(todayData.matches || []);
        setChallengeMatches(allData.matches || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleAdd = async (match: any) => {
    setMessage("");
    const res = await fetch("/api/challenge/matches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sportscoreId: match.id,
        homeTeam: match.homeTeam,
        awayTeam: match.awayTeam,
        competition: match.competition,
        matchTime: match.utcDate,
      }),
    });

    const data = await res.json();
    if (res.ok) {
      setMessage("✅ تم إضافة المباراة بنجاح!");
      router.refresh();
      const allData = await fetch("/api/challenge/all-matches").then(r => r.json());
      setChallengeMatches(allData.matches || []);
    } else {
      setMessage(`❌ ${data.error === "already_added" ? "المباراة مضافة أصلاً" : "حدث خطأ"}`);
    }
  };

  if (loading) return <div className="text-center py-12 text-gray-400">جاري التحميل...</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <Trophy className="text-primary" size={32} />
        <div>
          <h1 className="text-2xl font-bold text-white">إدارة تحدي التوقعات</h1>
          <p className="text-gray-400 text-sm">اختر مباراة من مباريات اليوم لإضافتها للفعالية.</p>
        </div>
      </div>

      {message && (
        <div className="bg-card border border-border rounded-lg p-3 mb-6 text-center text-sm">
          {message}
        </div>
      )}

      {/* مباريات الفعالية المضافة */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-white mb-4">مباريات الفعالية الحالية</h2>
        {challengeMatches.length === 0 ? (
          <p className="text-gray-500">لا توجد مباريات مضافة.</p>
        ) : (
          <div className="space-y-2">
            {challengeMatches.map((m: any) => (
              <div key={m.id} className="bg-card border border-border rounded-lg p-4 flex items-center justify-between">
                <div>
                  <span className="text-white font-bold">{m.home_team} vs {m.away_team}</span>
                  <span className="text-gray-400 text-sm mr-2">({m.competition})</span>
                </div>
                <span className="text-xs text-gray-500">
                  {new Date(m.match_time).toLocaleString("ar-EG")}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* مباريات اليوم */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4">مباريات اليوم (اختر واحدة)</h2>
        {matches.length === 0 ? (
          <p className="text-gray-500">لا توجد مباريات اليوم.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {matches.map((m: any) => {
              const isAdded = challengeMatches.some((cm: any) => cm.sportscore_id === m.id);
              return (
                <div key={m.id} className="bg-card border border-border rounded-lg p-4 flex items-center justify-between">
                  <div>
                    <span className="text-white font-bold">{m.homeTeam} vs {m.awayTeam}</span>
                    <span className="text-gray-400 text-sm mr-2">({m.competition})</span>
                  </div>
                  {isAdded ? (
                    <span className="text-green-500 flex items-center gap-1 text-sm">
                      <Check size={16} /> مضافة
                    </span>
                  ) : (
                    <button
                      onClick={() => handleAdd(m)}
                      className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors"
                    >
                      <Plus size={16} /> إضافة للفعالية
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}