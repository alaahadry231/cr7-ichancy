"use client";

import { useState, useEffect } from "react";
import { Trophy, Send, ShieldCheck, Clock, AlertCircle } from "lucide-react";

export default function WeeklyChallengeClient() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [match, setMatch] = useState<any>(null);
  const [prediction, setPrediction] = useState<any>(null);
  const [predictedHome, setPredictedHome] = useState("");
  const [predictedAway, setPredictedAway] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/challenge/me")
      .then(res => res.json())
      .then(data => {
        if (data.user) setUser(data.user);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!user) return;
    fetch("/api/challenge/match")
      .then(res => res.json())
      .then(data => {
        if (data.match) {
          setMatch(data.match);
          return fetch(`/api/challenge/my-prediction?matchId=${data.match.id}`);
        }
      })
      .then(res => res?.json())
      .then(data => {
        if (data?.prediction) {
          setPrediction(data.prediction);
          setPredictedHome(data.prediction.predicted_home.toString());
          setPredictedAway(data.prediction.predicted_away.toString());
        }
      })
      .catch(() => {});
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!match) return;
    setSubmitting(true);
    setMessage("");

    const res = await fetch("/api/challenge/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        matchId: match.id,
        predictedHome: Number(predictedHome),
        predictedAway: Number(predictedAway),
      }),
    });

    const data = await res.json();
    if (res.ok) {
      setMessage("✅ تم حفظ توقعك بنجاح!");
      setPrediction({
        predicted_home: Number(predictedHome),
        predicted_away: Number(predictedAway),
      });
    } else {
      setMessage(`❌ ${data.error || "حدث خطأ"}`);
    }
    setSubmitting(false);
  };

  if (loading) return <div className="text-center py-12 text-gray-400">جاري التحميل...</div>;

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-2xl">
        <div className="text-center mb-12">
          <Trophy className="text-primary mx-auto mb-4" size={64} />
          <h1 className="text-4xl font-bold text-white mb-4">تحدي التوقعات الأسبوعي</h1>
          <p className="text-gray-400 text-lg mb-8">توقع نتائج المباريات، اجمع النقاط، وتصدّر لوحة الصدارة!</p>
        </div>

        <div className="bg-card border border-border rounded-2xl p-8 text-center">
          <ShieldCheck className="text-primary mx-auto mb-4" size={48} />
          <h2 className="text-xl font-bold text-white mb-2">سجل دخولك للمشاركة</h2>
          <p className="text-gray-400 mb-6">استخدم حساب تلغرام الخاص بك للدخول بضغطة واحدة.</p>
          
          <a
            href="/api/challenge/oidc/start"
            className="inline-flex items-center justify-center gap-2 bg-[#229ED9] hover:bg-[#1c8dc0] text-white px-8 py-3 rounded-xl font-bold transition-colors"
          >
            <Send size={20} />
            تسجيل الدخول بتلغرام
          </a>
        </div>
      </div>
    );
  }

  if (!match) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl text-center">
        <Trophy className="text-primary mx-auto mb-4" size={48} />
        <h1 className="text-3xl font-bold text-white mb-2">تحدي التوقعات</h1>
        <p className="text-gray-400 mb-8">مرحباً {user.first_name}!</p>
        <div className="bg-card border border-border rounded-2xl p-8">
          <AlertCircle className="text-yellow-500 mx-auto mb-4" size={48} />
          <p className="text-gray-400">لا توجد مباراة حالية للفعالية. تابعنا قريباً!</p>
        </div>
      </div>
    );
  }

  const matchStarted = new Date(match.match_time) <= new Date();

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="text-center mb-8">
        <Trophy className="text-primary mx-auto mb-4" size={48} />
        <h1 className="text-3xl font-bold text-white mb-2">تحدي التوقعات</h1>
        <p className="text-gray-400">مرحباً {user.first_name}!</p>
      </div>

      <div className="bg-card border border-border rounded-2xl p-6 mb-6">
        <div className="text-center mb-4">
          <p className="text-sm text-gray-400 mb-2">{match.competition}</p>
          <div className="flex items-center justify-center gap-4">
            <span className="text-xl font-bold text-white">{match.home_team}</span>
            <span className="text-gray-500">vs</span>
            <span className="text-xl font-bold text-white">{match.away_team}</span>
          </div>
        </div>
        <div className="flex items-center justify-center gap-2 text-sm text-gray-400">
          <Clock size={16} />
          <span>
            {new Date(match.match_time).toLocaleString("ar-EG", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-6">
        {matchStarted ? (
          <div className="text-center">
            <p className="text-yellow-500 mb-4">⏰ بدأت المباراة! التوقع مغلق.</p>
            {prediction && (
              <div className="bg-background rounded-xl p-4">
                <p className="text-gray-400 text-sm mb-2">توقعك:</p>
                <p className="text-2xl font-bold text-white">
                  {prediction.predicted_home} - {prediction.predicted_away}
                </p>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <h3 className="text-lg font-bold text-white mb-4 text-center">توقع النتيجة</h3>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2 text-center">{match.home_team}</label>
                <input
                  type="number"
                  min="0"
                  max="20"
                  required
                  value={predictedHome}
                  onChange={(e) => setPredictedHome(e.target.value)}
                  className="w-full bg-background border border-border rounded-lg py-3 text-center text-2xl font-bold text-white focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2 text-center">{match.away_team}</label>
                <input
                  type="number"
                  min="0"
                  max="20"
                  required
                  value={predictedAway}
                  onChange={(e) => setPredictedAway(e.target.value)}
                  className="w-full bg-background border border-border rounded-lg py-3 text-center text-2xl font-bold text-white focus:outline-none focus:border-primary"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-primary hover:bg-primary-hover text-white py-3 rounded-xl font-bold transition-colors disabled:opacity-50"
            >
              {submitting ? "جاري الحفظ..." : "تأكيد التوقع"}
            </button>
            {message && <p className="text-center text-sm mt-3">{message}</p>}
          </form>
        )}
      </div>
    </div>
  );
}