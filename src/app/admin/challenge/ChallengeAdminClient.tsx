"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  PenLine,
  PlusCircle,
  RefreshCw,
  Search,
  Send,
  Trash2,
  Trophy,
  Users,
} from "lucide-react";

interface SportScoreMatch {
  external_match_id: string;
  competition: string;
  home_team: string;
  away_team: string;
  home_logo: string | null;
  away_logo: string | null;
  match_time: string;
  status: string;
  home_score: number | null;
  away_score: number | null;
}

interface ChallengeMatch {
  id: number;
  external_match_id: string;
  home_team: string;
  away_team: string;
  home_logo: string | null;
  away_logo: string | null;
  competition: string | null;
  match_time: string;
  home_score: number | null;
  away_score: number | null;
  status: "pending" | "finished";
  predictions_count: number;
}

interface Period {
  id: number;
  title: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

interface MatchPrediction {
  id: number;
  predicted_home: number;
  predicted_away: number;
  points_earned: number;
  created_at: string;
  first_name: string;
  username: string | null;
  telegram_id: string;
}

export default function ChallengeAdminClient() {
  const todayStr = new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [searchQuery, setSearchQuery] = useState("");

  const [sportMatches, setSportMatches] = useState<SportScoreMatch[]>([]);
  const [loadingSport, setLoadingSport] = useState(false);

  const [challengeMatches, setChallengeMatches] = useState<ChallengeMatch[]>([]);
  const [activePeriod, setActivePeriod] = useState<Period | null>(null);
  const [loadingData, setLoadingData] = useState(true);

  const [scoreInputs, setScoreInputs] = useState<
    Record<number, { home: string; away: string }>
  >({});
  const [savingId, setSavingId] = useState<number | null>(null);
  const [sharingId, setSharingId] = useState<number | null>(null);
  const [addingExtId, setAddingExtId] = useState<string | null>(null);
  const [addingTest, setAddingTest] = useState(false);

  // حقول إضافة مباراة يدوية
  const [manualHome, setManualHome] = useState("");
  const [manualAway, setManualAway] = useState("");
  const [manualHomeLogo, setManualHomeLogo] = useState("");
  const [manualAwayLogo, setManualAwayLogo] = useState("");
  const [manualCompetition, setManualCompetition] = useState("");
  const [manualTime, setManualTime] = useState("");
  const [addingManual, setAddingManual] = useState(false);

  const [expandedMatchId, setExpandedMatchId] = useState<number | null>(null);
  const [matchPredictions, setMatchPredictions] = useState<Record<number, MatchPrediction[]>>({});
  const [loadingPredsId, setLoadingPredsId] = useState<number | null>(null);

  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const fetchChallengeData = async () => {
    setLoadingData(true);
    try {
      const res = await fetch("/api/challenge/admin/matches");
      const data = await res.json();
      if (res.ok) {
        setActivePeriod(data.activePeriod);
        setChallengeMatches(data.matches || []);
        const initScores: Record<number, { home: string; away: string }> = {};
        (data.matches || []).forEach((m: ChallengeMatch) => {
          initScores[m.id] = {
            home: m.home_score !== null ? String(m.home_score) : "",
            away: m.away_score !== null ? String(m.away_score) : "",
          };
        });
        setScoreInputs(initScores);
      }
    } catch {
      setMessage({ type: "error", text: "تعذر تحميل بيانات الفعالية" });
    } finally {
      setLoadingData(false);
    }
  };

  const fetchSportScoreMatches = async (date: string) => {
    setLoadingSport(true);
    try {
      const res = await fetch(`/api/challenge/admin/sportscore?date=${date}`);
      const data = await res.json();
      if (res.ok) {
        setSportMatches(data.matches || []);
      } else {
        setMessage({ type: "error", text: data.error || "تعذر جلب المباريات" });
      }
    } catch {
      setMessage({ type: "error", text: "خطأ في الاتصال بمصدر المباريات" });
    } finally {
      setLoadingSport(false);
    }
  };

  useEffect(() => {
    fetchChallengeData();
  }, []);

  useEffect(() => {
    fetchSportScoreMatches(selectedDate);
  }, [selectedDate]);

  const handleTogglePredictions = async (matchId: number) => {
    if (expandedMatchId === matchId) {
      setExpandedMatchId(null);
      return;
    }

    setExpandedMatchId(matchId);
    setLoadingPredsId(matchId);
    try {
      const res = await fetch(`/api/challenge/admin/matches/${matchId}/predictions`);
      const data = await res.json();
      if (res.ok) {
        setMatchPredictions((prev) => ({
          ...prev,
          [matchId]: data.predictions || [],
        }));
      }
    } catch {
      setMessage({ type: "error", text: "تعذر جلب توقعات المشاركين" });
    } finally {
      setLoadingPredsId(null);
    }
  };

  const handleAddMatch = async (match: SportScoreMatch) => {
    setAddingExtId(match.external_match_id);
    setMessage(null);
    try {
      const res = await fetch("/api/challenge/admin/matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(match),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "فشل إضافة المباراة" });
      } else {
        setMessage({ type: "success", text: `تم اعتماد مباراة ${match.home_team} ضد ${match.away_team}` });
        await fetchChallengeData();
      }
    } catch {
      setMessage({ type: "error", text: "حدث خطأ أثناء إضافة المباراة" });
    } finally {
      setAddingExtId(null);
    }
  };

  const handleAddManualMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!manualHome.trim() || !manualAway.trim() || !manualTime) {
      setMessage({ type: "error", text: "يرجى إدخال اسمي الفريقين وتاريخ ووقت المباراة" });
      return;
    }

    const parsedTime = new Date(manualTime);
    if (Number.isNaN(parsedTime.getTime())) {
      setMessage({ type: "error", text: "تاريخ ووقت المباراة غير صالح" });
      return;
    }

    setAddingManual(true);
    try {
      const res = await fetch("/api/challenge/admin/matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          external_match_id: `manual-${Date.now()}`,
          home_team: manualHome.trim(),
          away_team: manualAway.trim(),
          home_logo: manualHomeLogo.trim() || null,
          away_logo: manualAwayLogo.trim() || null,
          competition: manualCompetition.trim() || null,
          match_time: parsedTime.toISOString(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "فشل إضافة المباراة اليدوية" });
      } else {
        setMessage({
          type: "success",
          text: `تمت إضافة مباراة ${manualHome.trim()} ضد ${manualAway.trim()} بنجاح!`,
        });
        setManualHome("");
        setManualAway("");
        setManualHomeLogo("");
        setManualAwayLogo("");
        setManualCompetition("");
        setManualTime("");
        await fetchChallengeData();
      }
    } catch {
      setMessage({ type: "error", text: "حدث خطأ أثناء إضافة المباراة اليدوية" });
    } finally {
      setAddingManual(false);
    }
  };

  const handleAddTestMatch = async () => {
    setAddingTest(true);
    setMessage(null);
    try {
      const kickoff = new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString();
      const res = await fetch("/api/challenge/admin/matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          external_match_id: `test-${Date.now()}`,
          home_team: "ريال مدريد",
          away_team: "برشلونة",
          home_logo: null,
          away_logo: null,
          competition: "مباراة تجريبية",
          match_time: kickoff,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "فشل إضافة المباراة التجريبية" });
      } else {
        setMessage({ type: "success", text: "تمت إضافة المباراة التجريبية بنجاح (تبدأ بعد 3 ساعات)" });
        await fetchChallengeData();
      }
    } catch {
      setMessage({ type: "error", text: "حدث خطأ أثناء إضافة المباراة التجريبية" });
    } finally {
      setAddingTest(false);
    }
  };

  const handleShareToTelegram = async (matchId: number) => {
    setSharingId(matchId);
    setMessage(null);
    try {
      const res = await fetch(`/api/challenge/admin/matches/${matchId}/share`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "تعذر إرسال المنشور إلى القناة" });
      } else {
        setMessage({ type: "success", text: "تمت مشاركة المباراة على قناة تيليغرام بنجاح!" });
      }
    } catch {
      setMessage({ type: "error", text: "حدث خطأ أثناء المشاركة على تيليغرام" });
    } finally {
      setSharingId(null);
    }
  };

  const handleSaveResult = async (matchId: number) => {
    const scores = scoreInputs[matchId];
    if (!scores || scores.home === "" || scores.away === "") {
      setMessage({ type: "error", text: "يرجى إدخال نتيجتي الفريقين" });
      return;
    }

    setSavingId(matchId);
    setMessage(null);
    try {
      const res = await fetch(`/api/challenge/admin/matches/${matchId}/result`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          home_score: Number(scores.home),
          away_score: Number(scores.away),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "فشل حفظ النتيجة" });
      } else {
        setMessage({ type: "success", text: "تم حفظ النتيجة واحتساب النقاط للمشاركين بنجاح" });
        await fetchChallengeData();
        if (expandedMatchId === matchId) {
          const predRes = await fetch(`/api/challenge/admin/matches/${matchId}/predictions`);
          const predData = await predRes.json();
          if (predRes.ok) {
            setMatchPredictions((prev) => ({
              ...prev,
              [matchId]: predData.predictions || [],
            }));
          }
        }
      }
    } catch {
      setMessage({ type: "error", text: "حدث خطأ أثناء حفظ النتيجة" });
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteMatch = async (matchId: number) => {
    if (!confirm("هل أنت متأكد من حذف هذه المباراة وجميع توقعاتها؟")) return;
    try {
      const res = await fetch(`/api/challenge/admin/matches?id=${matchId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setMessage({ type: "success", text: "تم حذف المباراة" });
        await fetchChallengeData();
      }
    } catch {
      setMessage({ type: "error", text: "تعذر حذف المباراة" });
    }
  };

  const handleNewPeriod = async () => {
    if (!confirm("سيتم أرشفة الدورة الحالية وبدء دورة جديدة (10 أيام) بنقاط مصفّرة. متابعة؟")) {
      return;
    }
    try {
      const res = await fetch("/api/challenge/admin/periods", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      if (res.ok) {
        setMessage({ type: "success", text: "تم بدء دورة جديدة بنجاح" });
        await fetchChallengeData();
      }
    } catch {
      setMessage({ type: "error", text: "فشل بدء دورة جديدة" });
    }
  };

  const addedIds = new Set(challengeMatches.map((m) => m.external_match_id));

  const filteredSportMatches = sportMatches.filter((m) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      m.home_team.toLowerCase().includes(q) ||
      m.away_team.toLowerCase().includes(q) ||
      m.competition.toLowerCase().includes(q)
    );
  });

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-primary mb-2 transition-colors"
          >
            <ArrowRight size={16} />
            العودة للوحة التحكم
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-3">
            <Trophy className="text-primary" size={28} />
            إدارة تحدي التوقعات
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {activePeriod && (
            <div className="bg-card border border-border px-4 py-2 rounded-xl text-sm">
              <span className="text-gray-400">الدورة الحالية: </span>
              <span className="text-white font-bold">{activePeriod.title}</span>
              <span className="text-xs text-primary mr-2">
                (تنتهي {new Date(activePeriod.end_date).toLocaleDateString("ar-EG")})
              </span>
            </div>
          )}
          <button
            onClick={handleNewPeriod}
            className="bg-primary/15 hover:bg-primary/25 text-primary border border-primary/30 px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer"
          >
            بدء دورة جديدة (10 أيام)
          </button>
        </div>
      </div>

      {message && (
        <div
          className={`mb-6 p-4 rounded-xl border text-sm font-medium ${
            message.type === "success"
              ? "bg-green-500/10 border-green-500/30 text-green-400"
              : "bg-red-500/10 border-red-500/30 text-red-400"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Section 1: مباريات التحدي المسجلة */}
      <div className="bg-card border border-border rounded-2xl p-6 mb-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h2 className="text-xl font-bold text-white">مباريات الدورة الحالية ({challengeMatches.length})</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={handleAddTestMatch}
              disabled={addingTest}
              className="bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 border border-amber-500/30 px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <FlaskConical size={15} />
              {addingTest ? "جاري الإضافة..." : "إضافة مباراة تجريبية"}
            </button>
            <button
              onClick={fetchChallengeData}
              className="text-gray-400 hover:text-white p-2 rounded-lg transition-colors cursor-pointer"
              title="تحديث"
            >
              <RefreshCw size={18} className={loadingData ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        {loadingData ? (
          <p className="text-gray-400 text-sm">جاري التحميل...</p>
        ) : challengeMatches.length === 0 ? (
          <p className="text-gray-400 text-sm">لم يتم اعتماد أي مباراة في هذه الدورة بعد. اختر مباراة من القائمة بالأسفل أو أضف مباراة يدوياً.</p>
        ) : (
          <div className="space-y-4">
            {challengeMatches.map((m) => {
              const isExpanded = expandedMatchId === m.id;
              const preds = matchPredictions[m.id] || [];

              return (
                <div
                  key={m.id}
                  className="bg-background/60 border border-border rounded-xl p-4 space-y-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-gray-400">
                        <span>{m.competition || "بطولة"}</span>
                        <span>•</span>
                        <span>{new Date(m.match_time).toLocaleString("ar-EG")}</span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1 text-primary font-semibold">
                          <Users size={13} />
                          {m.predictions_count} توقع
                        </span>
                      </div>
                      <div className="text-base md:text-lg font-bold text-white flex flex-wrap items-center gap-2">
                        {m.home_logo && (
                          <img
                            src={m.home_logo}
                            alt={m.home_team}
                            className="w-6 h-6 rounded-full object-contain bg-white/5"
                          />
                        )}
                        <span>{m.home_team}</span>
                        <span className="text-gray-500 text-sm">VS</span>
                        {m.away_logo && (
                          <img
                            src={m.away_logo}
                            alt={m.away_team}
                            className="w-6 h-6 rounded-full object-contain bg-white/5"
                          />
                        )}
                        <span>{m.away_team}</span>
                        {m.status === "finished" && (
                          <span className="text-xs bg-green-500/15 text-green-400 border border-green-500/30 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                            <CheckCircle2 size={12} />
                            منتهية ({m.home_score} - {m.away_score})
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={0}
                          placeholder={m.home_team}
                          value={scoreInputs[m.id]?.home ?? ""}
                          onChange={(e) =>
                            setScoreInputs((prev) => ({
                              ...prev,
                              [m.id]: { ...prev[m.id], home: e.target.value },
                            }))
                          }
                          className="w-16 bg-card border border-border rounded-lg px-2 py-1.5 text-center text-white text-sm focus:border-primary outline-none"
                        />
                        <span className="text-gray-400 font-bold">-</span>
                        <input
                          type="number"
                          min={0}
                          placeholder={m.away_team}
                          value={scoreInputs[m.id]?.away ?? ""}
                          onChange={(e) =>
                            setScoreInputs((prev) => ({
                              ...prev,
                              [m.id]: { ...prev[m.id], away: e.target.value },
                            }))
                          }
                          className="w-16 bg-card border border-border rounded-lg px-2 py-1.5 text-center text-white text-sm focus:border-primary outline-none"
                        />
                      </div>

                      <button
                        onClick={() => handleSaveResult(m.id)}
                        disabled={savingId === m.id}
                        className="bg-primary hover:bg-primary/90 text-white px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        {savingId === m.id ? "جاري الحفظ..." : "حفظ النتيجة"}
                      </button>

                      <button
                        onClick={() => handleShareToTelegram(m.id)}
                        disabled={sharingId === m.id}
                        className="bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-400 px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        <Send size={14} />
                        {sharingId === m.id ? "جاري الإرسال..." : "مشاركة على تيليغرام"}
                      </button>

                      <button
                        onClick={() => handleTogglePredictions(m.id)}
                        className="bg-card hover:border-primary border border-border text-gray-200 px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Users size={14} className="text-primary" />
                        عرض التوقعات
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>

                      <button
                        onClick={() => handleDeleteMatch(m.id)}
                        className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                        title="حذف المباراة"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  {/* Expanded Predictions Table */}
                  {isExpanded && (
                    <div className="border-t border-border pt-4">
                      {loadingPredsId === m.id ? (
                        <p className="text-xs text-gray-400">جاري تحميل التوقعات...</p>
                      ) : preds.length === 0 ? (
                        <p className="text-xs text-gray-400">لا توجد توقعات مسجلة لهذه المباراة حتى الآن.</p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm text-right">
                            <thead>
                              <tr className="text-xs text-gray-400 border-b border-border">
                                <th className="py-2 px-3">#</th>
                                <th className="py-2 px-3">المشارك</th>
                                <th className="py-2 px-3">تيليغرام</th>
                                <th className="py-2 px-3">التوقع</th>
                                <th className="py-2 px-3">الوقت</th>
                                <th className="py-2 px-3">النقاط</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border/60">
                              {preds.map((p, idx) => (
                                <tr key={p.id} className="hover:bg-card/50">
                                  <td className="py-2.5 px-3 text-gray-400">{idx + 1}</td>
                                  <td className="py-2.5 px-3 font-semibold text-white">
                                    {p.first_name}
                                  </td>
                                  <td className="py-2.5 px-3 text-xs text-gray-400" dir="ltr">
                                    {p.username ? `@${p.username}` : p.telegram_id}
                                  </td>
                                  <td className="py-2.5 px-3 font-bold text-primary">
                                    {p.predicted_home} - {p.predicted_away}
                                  </td>
                                  <td className="py-2.5 px-3 text-xs text-gray-400">
                                    {new Date(p.created_at).toLocaleString("ar-EG")}
                                  </td>
                                  <td className="py-2.5 px-3">
                                    {m.status === "finished" ? (
                                      <span
                                        className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                                          p.points_earned === 5
                                            ? "bg-green-500/20 text-green-400"
                                            : p.points_earned === 2
                                            ? "bg-primary/20 text-primary"
                                            : "bg-gray-500/20 text-gray-400"
                                        }`}
                                      >
                                        +{p.points_earned}
                                      </span>
                                    ) : (
                                      <span className="text-xs text-gray-500">-</span>
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 2: إضافة مباراة يدوية */}
      <form
        onSubmit={handleAddManualMatch}
        className="bg-card border border-border rounded-2xl p-6 mb-8 space-y-5"
      >
        <div className="flex items-center gap-2">
          <PenLine className="text-primary" size={20} />
          <h2 className="text-xl font-bold text-white">إضافة مباراة يدوياً</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* الفريق الأول */}
          <div className="space-y-3 bg-background/50 border border-border rounded-xl p-4">
            <label className="block text-sm font-bold text-white">الفريق الأول</label>
            <input
              type="text"
              value={manualHome}
              onChange={(e) => setManualHome(e.target.value)}
              placeholder="مثال: الأهلي"
              required
              className="w-full bg-card border border-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-primary outline-none"
            />
            <input
              type="url"
              value={manualHomeLogo}
              onChange={(e) => setManualHomeLogo(e.target.value)}
              placeholder="رابط صورة شعار الفريق الأول (اختياري)"
              dir="ltr"
              className="w-full bg-card border border-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-primary outline-none"
            />
            {manualHomeLogo.trim() && (
              <div className="flex items-center gap-2 pt-1">
                <img
                  src={manualHomeLogo.trim()}
                  alt="معاينة الفريق الأول"
                  className="w-10 h-10 rounded-full object-contain bg-white/5 border border-border"
                />
                <span className="text-xs text-gray-400">معاينة شعار الفريق الأول</span>
              </div>
            )}
          </div>

          {/* الفريق الثاني */}
          <div className="space-y-3 bg-background/50 border border-border rounded-xl p-4">
            <label className="block text-sm font-bold text-white">الفريق الثاني</label>
            <input
              type="text"
              value={manualAway}
              onChange={(e) => setManualAway(e.target.value)}
              placeholder="مثال: الزمالك"
              required
              className="w-full bg-card border border-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-primary outline-none"
            />
            <input
              type="url"
              value={manualAwayLogo}
              onChange={(e) => setManualAwayLogo(e.target.value)}
              placeholder="رابط صورة شعار الفريق الثاني (اختياري)"
              dir="ltr"
              className="w-full bg-card border border-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-primary outline-none"
            />
            {manualAwayLogo.trim() && (
              <div className="flex items-center gap-2 pt-1">
                <img
                  src={manualAwayLogo.trim()}
                  alt="معاينة الفريق الثاني"
                  className="w-10 h-10 rounded-full object-contain bg-white/5 border border-border"
                />
                <span className="text-xs text-gray-400">معاينة شعار الفريق الثاني</span>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1.5">اسم البطولة / الدوري (اختياري)</label>
            <input
              type="text"
              value={manualCompetition}
              onChange={(e) => setManualCompetition(e.target.value)}
              placeholder="مثال: الدوري المصري / كأس العرب"
              className="w-full bg-background border border-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1.5">تاريخ ووقت بداية المباراة</label>
            <input
              type="datetime-local"
              value={manualTime}
              onChange={(e) => setManualTime(e.target.value)}
              required
              className="w-full bg-background border border-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-primary outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={addingManual}
          className="bg-primary hover:bg-primary/90 text-white font-bold px-6 py-2.5 rounded-xl text-sm inline-flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
        >
          <PlusCircle size={18} />
          {addingManual ? "جاري الإضافة..." : "اعتماد المباراة اليدوية"}
        </button>
      </form>

      {/* Section 3: اختيار مباراة من SportScore */}
      <div className="bg-card border border-border rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <h2 className="text-xl font-bold text-white">اختيار مباراة من جدول المباريات</h2>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="بحث عن فريق أو بطولة..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-background border border-border rounded-xl pr-9 pl-3 py-2 text-sm text-white focus:border-primary outline-none w-56"
              />
            </div>
            <div className="flex items-center gap-2 bg-background border border-border rounded-xl px-3 py-1.5">
              <Calendar size={16} className="text-primary" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-transparent text-sm text-white outline-none"
              />
            </div>
          </div>
        </div>

        {loadingSport ? (
          <p className="text-gray-400 text-sm">جاري جلب المباريات من SportScore...</p>
        ) : filteredSportMatches.length === 0 ? (
          <p className="text-gray-400 text-sm">لا توجد مباريات مطابقة لهذا التاريخ.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredSportMatches.map((m) => {
              const isAdded = addedIds.has(m.external_match_id);
              return (
                <div
                  key={m.external_match_id}
                  className="bg-background/50 border border-border rounded-xl p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs text-gray-400 truncate mb-1">
                      {m.competition} •{" "}
                      {new Date(m.match_time).toLocaleTimeString("ar-EG", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                    <div className="text-sm font-bold text-white truncate">
                      {m.home_team} <span className="text-gray-500">ضد</span> {m.away_team}
                    </div>
                  </div>

                  <button
                    onClick={() => handleAddMatch(m)}
                    disabled={isAdded || addingExtId === m.external_match_id}
                    className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      isAdded
                        ? "bg-green-500/15 text-green-400 border border-green-500/30 cursor-default"
                        : "bg-primary hover:bg-primary/90 text-white"
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <CheckCircle2 size={14} />
                        معتمدة
                      </>
                    ) : (
                      <>
                        <PlusCircle size={14} />
                        {addingExtId === m.external_match_id ? "جاري الإضافة..." : "اعتماد"}
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}