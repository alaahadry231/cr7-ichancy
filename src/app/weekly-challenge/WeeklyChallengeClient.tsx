"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Award,
  CheckCircle2,
  Clock,
  Crown,
  Lock,
  LogOut,
  Medal,
  Send,
  Shield,
  Sparkles,
  Trophy,
} from "lucide-react";

interface ChallengeUser {
  id: number;
  telegram_id: string;
  username: string | null;
  first_name: string;
  photo_url: string | null;
}

interface ChallengeMatch {
  id: number;
  home_team: string;
  away_team: string;
  home_logo: string | null;
  away_logo: string | null;
  competition: string | null;
  match_time: string;
  home_score: number | null;
  away_score: number | null;
  status: "pending" | "finished";
}

interface MyPrediction {
  id: number;
  predicted_home: number;
  predicted_away: number;
  points_earned: number;
}

interface Period {
  id: number;
  title: string;
  start_date: string;
  end_date: string;
}

interface LeaderboardRow {
  user_id: number;
  first_name: string;
  username: string | null;
  photo_url: string | null;
  total_points: number;
  predictions_count: number;
  exact_hits: number;
}

interface HistoryRow {
  match_id: number;
  home_team: string;
  away_team: string;
  home_score: number | null;
  away_score: number | null;
  status: string;
  match_time: string;
  predicted_home: number;
  predicted_away: number;
  points_earned: number;
}

export default function WeeklyChallengeClient() {
  const searchParams = useSearchParams();
  const authError = searchParams.get("auth_error");

  const [user, setUser] = useState<ChallengeUser | null>(null);
  const [activePeriod, setActivePeriod] = useState<Period | null>(null);
  const [match, setMatch] = useState<ChallengeMatch | null>(null);
  const [myPrediction, setMyPrediction] = useState<MyPrediction | null>(null);
  const [isLocked, setIsLocked] = useState(true);

  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([]);
  const [myHistory, setMyHistory] = useState<HistoryRow[]>([]);

  const [homeInput, setHomeInput] = useState("0");
  const [awayInput, setAwayInput] = useState("0");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    authError ? { type: "error", text: "تعذر إكمال تسجيل الدخول عبر تيليغرام، حاول مجدداً." } : null
  );

  const loadAll = async () => {
    setLoading(true);
    try {
      const [meRes, matchRes, lbRes] = await Promise.all([
        fetch("/api/challenge/me"),
        fetch("/api/challenge/match"),
        fetch("/api/challenge/leaderboard"),
      ]);

      const meData = await meRes.json();
      const matchData = await matchRes.json();
      const lbData = await lbRes.json();

      setUser(meData.user || null);
      setActivePeriod(matchData.activePeriod || lbData.activePeriod || null);
      setMatch(matchData.match || null);
      setMyPrediction(matchData.myPrediction || null);
      setIsLocked(Boolean(matchData.isLocked));

      if (matchData.myPrediction) {
        setHomeInput(String(matchData.myPrediction.predicted_home));
        setAwayInput(String(matchData.myPrediction.predicted_away));
      }

      setLeaderboard(lbData.leaderboard || []);
      setMyHistory(lbData.myHistory || []);
    } catch {
      setFeedback({ type: "error", text: "حدث خطأ أثناء تحميل بيانات الفعالية" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!match || !user || isLocked || myPrediction) return;

    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/challenge/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          match_id: match.id,
          predicted_home: Number(homeInput),
          predicted_away: Number(awayInput),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "تعذر حفظ التوقع" });
      } else {
        setFeedback({ type: "success", text: "تم تثبيت توقعك بنجاح!" });
        await loadAll();
      }
    } catch {
      setFeedback({ type: "error", text: "خطأ في الاتصال بالخادم" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/challenge/logout", { method: "POST" });
    setUser(null);
    setMyPrediction(null);
    setMyHistory([]);
  };

  const adjustScore = (side: "home" | "away", delta: number) => {
    if (side === "home") {
      setHomeInput((prev) => String(Math.max(0, Math.min(30, Number(prev || 0) + delta))));
    } else {
      setAwayInput((prev) => String(Math.max(0, Math.min(30, Number(prev || 0) + delta))));
    }
  };

  const daysLeft = activePeriod
    ? Math.max(
        0,
        Math.ceil((new Date(activePeriod.end_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
      )
    : null;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-l from-primary/20 via-card to-card border border-primary/30 rounded-2xl p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 bg-primary/15 text-primary text-xs font-bold px-3 py-1 rounded-full mb-3">
              <Sparkles size={14} />
              فعالية AshrafTek Ichancy
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white mb-2">
              تحدي التوقعات اليومي
            </h1>
            <p className="text-gray-400 text-sm">
              توقّع نتيجة مباراة اليوم، اجمع النقاط، وتصدّر الترتيب خلال دورة الـ 10 أيام!
            </p>
          </div>

          {activePeriod && (
            <div className="bg-background/70 border border-border rounded-xl px-5 py-3 text-center shrink-0">
              <div className="text-xs text-gray-400 mb-1">{activePeriod.title}</div>
              <div className="text-lg font-bold text-primary">
                {daysLeft !== null ? `متبقي ${daysLeft} يوم` : "جارية الآن"}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* User Auth Bar */}
      <div className="bg-card border border-border rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        {user ? (
          <>
            <div className="flex items-center gap-3">
              {user.photo_url ? (
                <img
                  src={user.photo_url}
                  alt={user.first_name}
                  className="w-10 h-10 rounded-full object-cover border border-primary/40"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold">
                  {user.first_name.charAt(0)}
                </div>
              )}
              <div>
                <div className="text-sm font-bold text-white">{user.first_name}</div>
                {user.username && (
                  <div className="text-xs text-gray-400" dir="ltr">
                    @{user.username}
                  </div>
                )}
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-red-400 transition-colors cursor-pointer"
            >
              <LogOut size={15} />
              تسجيل الخروج
            </button>
          </>
        ) : (
          <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-sm text-gray-300">
              سجّل دخولك بحساب تيليغرام للمشاركة وإرسال توقعك
            </p>
            <a
              href="/api/challenge/oidc/start"
              className="bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition-colors"
            >
              <Send size={16} />
              تسجيل الدخول عبر تيليغرام
            </a>
          </div>
        )}
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-xl border text-sm font-medium ${
            feedback.type === "success"
              ? "bg-green-500/10 border-green-500/30 text-green-400"
              : "bg-red-500/10 border-red-500/30 text-red-400"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {loading ? (
        <div className="bg-card border border-border rounded-2xl p-10 text-center text-gray-400">
          جاري تحميل بيانات التحدي...
        </div>
      ) : (
        <>
          {/* Match Card */}
          <div className="bg-card border border-border rounded-2xl p-6">
            {!match ? (
              <div className="text-center py-10 text-gray-400">
                <Trophy size={40} className="mx-auto mb-3 text-gray-600" />
                <p>لا توجد مباراة مضافة للتحدي حالياً. ترقّبوا مباراة اليوم قريباً!</p>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-6 pb-4 border-b border-border">
                  <span className="text-xs font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                    {match.competition || "مباراة التحدي"}
                  </span>
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Clock size={14} />
                    <span>{new Date(match.match_time).toLocaleString("ar-EG")}</span>
                    {match.status === "finished" ? (
                      <span className="bg-green-500/15 text-green-400 px-2.5 py-0.5 rounded-full font-bold">
                        منتهية
                      </span>
                    ) : isLocked ? (
                      <span className="bg-amber-500/15 text-amber-400 px-2.5 py-0.5 rounded-full font-bold inline-flex items-center gap-1">
                        <Lock size={12} />
                        مقفل
                      </span>
                    ) : (
                      <span className="bg-primary/15 text-primary px-2.5 py-0.5 rounded-full font-bold">
                        التوقع متاح
                      </span>
                    )}
                  </div>
                </div>

                {/* Teams */}
                <div className="grid grid-cols-3 items-center gap-4 text-center mb-8">
                  <div className="flex flex-col items-center gap-2">
                    {match.home_logo ? (
                      <img
                        src={match.home_logo}
                        alt={match.home_team}
                        className="w-14 h-14 object-contain"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center text-primary">
                        <Shield size={26} />
                      </div>
                    )}
                    <span className="font-bold text-white text-sm md:text-base">
                      {match.home_team}
                    </span>
                  </div>

                  <div className="flex flex-col items-center">
                    {match.status === "finished" ? (
                      <div className="text-3xl md:text-4xl font-extrabold text-white tracking-wider">
                        {match.home_score} - {match.away_score}
                      </div>
                    ) : (
                      <div className="text-xl font-extrabold text-gray-500">VS</div>
                    )}
                  </div>

                  <div className="flex flex-col items-center gap-2">
                    {match.away_logo ? (
                      <img
                        src={match.away_logo}
                        alt={match.away_team}
                        className="w-14 h-14 object-contain"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center text-primary">
                        <Shield size={26} />
                      </div>
                    )}
                    <span className="font-bold text-white text-sm md:text-base">
                      {match.away_team}
                    </span>
                  </div>
                </div>

                {/* Locked / Submitted Prediction */}
                {myPrediction ? (
                  <div className="bg-background/70 border border-primary/30 rounded-xl p-4 flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm text-gray-200 flex items-center gap-2">
                      <CheckCircle2 size={18} className="text-green-400" />
                      تم تثبيت توقعك:{" "}
                      <span className="font-extrabold text-white text-base">
                        {myPrediction.predicted_home} - {myPrediction.predicted_away}
                      </span>
                      <span className="text-xs text-gray-400">(لا يمكن التعديل بعد التثبيت)</span>
                    </div>
                    {match.status === "finished" && (
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full ${
                          myPrediction.points_earned === 5
                            ? "bg-green-500/20 text-green-400"
                            : myPrediction.points_earned === 2
                            ? "bg-primary/20 text-primary"
                            : "bg-gray-500/20 text-gray-400"
                        }`}
                      >
                        حصلت على +{myPrediction.points_earned} نقاط
                      </span>
                    )}
                  </div>
                ) : !isLocked && user ? (
                  <form onSubmit={handlePredict} className="space-y-5">
                    <div className="flex items-center justify-center gap-6">
                      <div className="flex flex-col items-center gap-2">
                        <span className="text-xs text-gray-400">{match.home_team}</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => adjustScore("home", -1)}
                            className="w-8 h-8 rounded-lg bg-background border border-border text-white hover:border-primary cursor-pointer"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min={0}
                            max={30}
                            value={homeInput}
                            onChange={(e) => setHomeInput(e.target.value)}
                            className="w-16 h-12 bg-background border border-border rounded-xl text-center text-2xl font-bold text-white focus:border-primary outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => adjustScore("home", 1)}
                            className="w-8 h-8 rounded-lg bg-background border border-border text-white hover:border-primary cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <span className="text-2xl font-bold text-gray-500 mt-5">-</span>

                      <div className="flex flex-col items-center gap-2">
                        <span className="text-xs text-gray-400">{match.away_team}</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => adjustScore("away", -1)}
                            className="w-8 h-8 rounded-lg bg-background border border-border text-white hover:border-primary cursor-pointer"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min={0}
                            max={30}
                            value={awayInput}
                            onChange={(e) => setAwayInput(e.target.value)}
                            className="w-16 h-12 bg-background border border-border rounded-xl text-center text-2xl font-bold text-white focus:border-primary outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => adjustScore("away", 1)}
                            className="w-8 h-8 rounded-lg bg-background border border-border text-white hover:border-primary cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3 rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {submitting ? "جاري التثبيت..." : "تثبيت التوقع (نهائي)"}
                    </button>
                  </form>
                ) : isLocked && !myPrediction ? (
                  <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 text-center text-sm text-amber-300">
                    تم إغلاق التوقعات لهذه المباراة (يُغلق التوقع قبل انطلاق المباراة بـ 15 دقيقة).
                  </div>
                ) : null}
              </>
            )}
          </div>

          {/* Leaderboard (Full-Width Table) */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Crown size={22} className="text-amber-400" />
                جدول ترتيب المتصدرين
              </h2>
              <span className="text-xs text-gray-400">
                {leaderboard.length} مشارك في الدورة
              </span>
            </div>

            {leaderboard.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">
                لا توجد مشاركات في هذه الدورة بعد. كن أول المشاركين!
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-right">
                  <thead>
                    <tr className="text-xs text-gray-400 border-b border-border">
                      <th className="py-3 px-3 w-16">المركز</th>
                      <th className="py-3 px-3">المشارك</th>
                      <th className="py-3 px-3 text-center">التوقعات</th>
                      <th className="py-3 px-3 text-center">صحيح بالضبط</th>
                      <th className="py-3 px-3 text-left">النقاط</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {leaderboard.map((row, idx) => {
                      const rank = idx + 1;
                      const isMe = user?.id === row.user_id;

                      return (
                        <tr
                          key={row.user_id}
                          className={`transition-colors ${
                            isMe ? "bg-primary/15" : "hover:bg-background/40"
                          }`}
                        >
                          <td className="py-3.5 px-3">
                            {rank === 1 ? (
                              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 font-bold">
                                <Medal size={16} />
                              </span>
                            ) : rank === 2 ? (
                              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-300/20 text-gray-200 border border-gray-300/40 font-bold">
                                2
                              </span>
                            ) : rank === 3 ? (
                              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-orange-400/20 text-orange-300 border border-orange-400/40 font-bold">
                                3
                              </span>
                            ) : (
                              <span className="inline-flex items-center justify-center w-8 h-8 text-gray-400 font-semibold">
                                {rank}
                              </span>
                            )}
                          </td>

                          <td className="py-3.5 px-3">
                            <div className="flex items-center gap-3">
                              {row.photo_url ? (
                                <img
                                  src={row.photo_url}
                                  alt={row.first_name}
                                  className="w-9 h-9 rounded-full object-cover border border-border shrink-0"
                                />
                              ) : (
                                <div className="w-9 h-9 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold shrink-0">
                                  {row.first_name.charAt(0)}
                                </div>
                              )}
                              <div>
                                <div className="font-bold text-white flex items-center gap-2">
                                  {row.first_name}
                                  {isMe && (
                                    <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded-full">
                                      أنت
                                    </span>
                                  )}
                                </div>
                                {row.username && (
                                  <div className="text-xs text-gray-400" dir="ltr">
                                    @{row.username}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-3 text-center text-gray-300">
                            {row.predictions_count}
                          </td>

                          <td className="py-3.5 px-3 text-center">
                            <span className="text-green-400 font-semibold">{row.exact_hits}</span>
                          </td>

                          <td className="py-3.5 px-3 text-left">
                            <span className="inline-block bg-primary/15 text-primary border border-primary/30 font-extrabold px-3 py-1 rounded-lg">
                              {row.total_points} نقطة
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Rules Box */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Award size={20} className="text-primary" />
              قوانين احتساب النقاط
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3">
                <div className="font-bold text-green-400 mb-1">5 نقاط</div>
                <p className="text-gray-300 text-xs">توقع النتيجة النهائية بالضبط</p>
              </div>
              <div className="bg-primary/10 border border-primary/20 rounded-xl p-3">
                <div className="font-bold text-primary mb-1">2 نقطتان</div>
                <p className="text-gray-300 text-xs">توقع الفائز أو التعادل الصحيح</p>
              </div>
              <div className="bg-background/60 border border-border rounded-xl p-3">
                <div className="font-bold text-gray-300 mb-1">قبل بـ 15 دقيقة</div>
                <p className="text-gray-400 text-xs">يُغلق التوقع قبل البداية ولا يمكن تعديله بعد التثبيت</p>
              </div>
            </div>
          </div>

          {/* My History */}
          {user && myHistory.length > 0 && (
            <div className="bg-card border border-border rounded-2xl p-6">
              <h3 className="text-lg font-bold text-white mb-4">سجل توقعاتي في هذه الدورة</h3>
              <div className="space-y-2">
                {myHistory.map((h) => (
                  <div
                    key={h.match_id}
                    className="bg-background/50 border border-border rounded-xl px-4 py-3 flex items-center justify-between text-sm"
                  >
                    <div>
                      <div className="font-semibold text-white">
                        {h.home_team} vs {h.away_team}
                      </div>
                      <div className="text-xs text-gray-400">
                        توقعك: {h.predicted_home} - {h.predicted_away}
                        {h.status === "finished" && ` • النهائية: ${h.home_score} - ${h.away_score}`}
                      </div>
                    </div>
                    <span className="text-xs font-bold text-primary">
                      {h.status === "finished" ? `+${h.points_earned} نقطة` : "بانتظار النتيجة"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
