"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Send,
  Volume2,
  VolumeX,
  Trophy,
  Sparkles,
  Loader2,
  Lock,
  User,
  X,
  Copy,
  Check,
  Wrench,
  Home,
} from "lucide-react";

type PrizeItem = {
  prize_amount: number;
  label: string;
  color: string;
  sort_order: number;
};

type TelegramUser = {
  telegramId: string;
  name: string;
  username: string | null;
  photoUrl: string | null;
};

type WinResult = {
  prizeAmount: number;
  prizeLabel: string;
  code: string;
  winnerName: string;
  winnerUsername: string | null;
};

const GRADIENT_IDS = [
  "grad-sapphire",
  "grad-obsidian",
  "grad-emerald",
  "grad-amethyst",
  "grad-ruby",
  "grad-gold",
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function wedgePath(cx: number, cy: number, r: number, startDeg: number, endDeg: number) {
  const start = polarToCartesian(cx, cy, r, endDeg);
  const end = polarToCartesian(cx, cy, r, startDeg);
  const largeArc = endDeg - startDeg <= 180 ? "0" : "1";
  return [
    `M ${cx} ${cy}`,
    `L ${start.x} ${start.y}`,
    `A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y}`,
    "Z",
  ].join(" ");
}

export default function WheelClient() {
  const [prizes, setPrizes] = useState<PrizeItem[]>([
    { prize_amount: 7500, label: "7,500", color: "#1d4ed8", sort_order: 1 },
    { prize_amount: 15000, label: "15,000", color: "#0f172a", sort_order: 2 },
    { prize_amount: 25000, label: "25,000", color: "#0f766e", sort_order: 3 },
    { prize_amount: 50000, label: "50,000", color: "#6d28d9", sort_order: 4 },
    { prize_amount: 75000, label: "75,000", color: "#be123c", sort_order: 5 },
    { prize_amount: 100000, label: "100,000", color: "#ca8a04", sort_order: 6 },
  ]);
  const [isEnabled, setIsEnabled] = useState(true);
  const [user, setUser] = useState<TelegramUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState("");
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [error, setError] = useState("");
  const [winResult, setWinResult] = useState<WinResult | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [copiedCode, setCopiedCode] = useState(false);
  const [tickPulse, setTickPulse] = useState(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const tickTimerRef = useRef<number | null>(null);

  useEffect(() => {
    fetch("/api/wheel/config")
      .then((res) => res.json())
      .then((data) => {
        if (typeof data.isEnabled === "boolean") {
          setIsEnabled(data.isEnabled);
        }
        if (Array.isArray(data.prizes) && data.prizes.length > 0) {
          setPrizes(data.prizes);
        }
        setUser(data.user || null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));

    return () => {
      if (tickTimerRef.current) window.clearTimeout(tickTimerRef.current);
    };
  }, []);

  function playTick() {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(1050, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(420, ctx.currentTime + 0.035);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.045);
    } catch {
      // تجاهل
    }
  }

  function playWinFanfare() {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.11);
        gain.gain.setValueAtTime(0.11, ctx.currentTime + i * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.11 + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.11);
        osc.stop(ctx.currentTime + i * 0.11 + 0.48);
      });
    } catch {
      // تجاهل
    }
  }

  function startTickSequence() {
    const start = Date.now();
    const duration = 5600;
    const step = () => {
      const elapsed = Date.now() - start;
      if (elapsed >= duration) return;
      playTick();
      setTickPulse((p) => p + 1);
      const progress = elapsed / duration;
      const nextDelay = 65 + Math.pow(progress, 2.4) * 420;
      tickTimerRef.current = window.setTimeout(step, nextDelay);
    };
    step();
  }

  async function handleSpin(e: React.FormEvent) {
    e.preventDefault();
    if (!user || spinning) return;
    setError("");
    setWinResult(null);

    const trimmed = code.trim().toUpperCase();
    if (!trimmed) {
      setError("يرجى إدخال كود السحب أولاً.");
      return;
    }

    setSpinning(true);
    try {
      const res = await fetch("/api/wheel/spin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: trimmed }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (res.status === 503) setIsEnabled(false);
        setError(data.error || "تعذر لف العجلة.");
        setSpinning(false);
        return;
      }

      const count = prizes.length || 6;
      const segAngle = 360 / count;
      const winnerIndex = Number(data.winnerIndex ?? 0);
      const targetMod = (360 - (winnerIndex * segAngle + segAngle / 2)) % 360;
      const currentMod = ((rotation % 360) + 360) % 360;
      const delta = (targetMod - currentMod + 360) % 360;
      const jitter = (Math.random() - 0.5) * (segAngle * 0.42);
      const nextRotation = rotation + 360 * 6 + delta + jitter;

      setRotation(nextRotation);
      startTickSequence();

      window.setTimeout(() => {
        setSpinning(false);
        playWinFanfare();
        setWinResult({
          prizeAmount: data.prizeAmount,
          prizeLabel: data.prizeLabel,
          code: data.code,
          winnerName: data.winnerName,
          winnerUsername: data.winnerUsername,
        });
        setCode("");
      }, 5800);
    } catch {
      setError("تعذر الاتصال بالخادم، حاول مجدداً.");
      setSpinning(false);
    }
  }

  function buildClaimUrl(result: WinResult) {
    const account = result.winnerUsername ? `@${result.winnerUsername}` : result.winnerName;
    const msg = `مرحباً، ربحت جائزة ${result.prizeLabel} من عجلة الجوائز VIP! 🎉\nالكود: ${result.code}\nحسابي: ${account}`;
    return `https://t.me/AshrafTek_Ichancy?text=${encodeURIComponent(msg)}`;
  }

  // شاشة وضع الصيانة والتطوير
  if (!loading && !isEnabled) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[radial-gradient(circle_at_top,#101c3d_0%,#050914_55%,#03060f_100%)] flex items-center justify-center px-4 py-16">
        <div className="relative w-full max-w-md bg-slate-900/80 backdrop-blur-xl border border-amber-400/35 rounded-3xl p-8 text-center shadow-[0_0_60px_rgba(234,179,8,0.12)] space-y-6">
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-xs font-bold tracking-wide whitespace-nowrap">
            AshrafTek Ichancy VIP
          </div>

          <div className="relative mx-auto w-24 h-24 rounded-full bg-gradient-to-b from-amber-500/20 to-blue-600/10 border border-amber-400/40 flex items-center justify-center shadow-[0_0_30px_rgba(234,179,8,0.2)]">
            <Wrench className="text-amber-300 animate-pulse" size={40} />
          </div>

          <div className="space-y-2.5">
            <h1 className="text-2xl md:text-3xl font-extrabold bg-gradient-to-b from-amber-100 via-yellow-300 to-amber-500 bg-clip-text text-transparent">
              الصفحة قيد التطوير
            </h1>
            <p className="text-gray-300 text-sm leading-relaxed">
              نعمل حالياً على تحديث وتحسين <span className="text-white font-semibold">عجلة الجوائز</span> لتجربة أفضل وأكثر حماساً. ترقّبوا عودتها قريباً!
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/"
              className="flex-1 inline-flex items-center justify-center gap-2 bg-primary hover:opacity-90 text-white font-bold py-3 rounded-xl text-sm transition-opacity"
            >
              <Home size={16} />
              العودة للرئيسية
            </Link>
            <a
              href="https://t.me/AshrafTek_Ichancy1"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 bg-white/5 border border-white/15 hover:border-amber-400/50 text-gray-200 font-bold py-3 rounded-xl text-sm transition-colors"
            >
              <Send size={16} />
              تابعنا على تيليغرام
            </a>
          </div>
        </div>
      </div>
    );
  }

  const segAngle = 360 / (prizes.length || 6);
  const bulbs = Array.from({ length: 24 }, (_, i) => i);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[radial-gradient(circle_at_top,#101c3d_0%,#050914_55%,#03060f_100%)] py-10 px-4">
      <div className="container mx-auto max-w-xl flex flex-col items-center">
        {/* الترويسة */}
        <div className="text-center mb-6 space-y-2 relative w-full">
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="absolute left-0 top-0 p-2 rounded-full bg-white/5 border border-white/10 text-gray-300 hover:text-amber-300 transition-colors"
            title={soundEnabled ? "كتم الصوت" : "تشغيل الصوت"}
          >
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>

          <div className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-xs font-bold tracking-wide">
            <Sparkles size={13} />
            <span>AshrafTek Ichancy VIP</span>
          </div>

          <h1 className="text-3xl md:text-4xl font-extrabold bg-gradient-to-b from-amber-200 via-yellow-400 to-amber-600 bg-clip-text text-transparent">
            عجلة الجوائز
          </h1>
          <p className="text-gray-400 text-sm">
            سجّل دخولك بتيليغرام، أدخل الكود الخاص بك ولف العجلة لتربح!
          </p>
        </div>

        {/* العجلة الاحترافية 3D */}
        <div className="relative w-[330px] h-[330px] sm:w-[390px] sm:h-[390px] my-4 select-none">
          <div
            className={`absolute inset-0 rounded-full blur-3xl transition-opacity duration-500 ${
              spinning
                ? "bg-gradient-to-tr from-blue-600/40 via-amber-400/35 to-purple-600/40 opacity-100"
                : "bg-gradient-to-tr from-blue-600/25 via-amber-500/15 to-blue-500/25 opacity-80"
            }`}
          />

          <div
            key={tickPulse % 2}
            className="absolute -top-5 left-1/2 -translate-x-1/2 z-30 drop-shadow-[0_6px_12px_rgba(0,0,0,0.85)]"
          >
            <svg width="46" height="58" viewBox="0 0 46 58">
              <defs>
                <linearGradient id="goldPointerL" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="50%" stopColor="#eab308" />
                  <stop offset="100%" stopColor="#854d0e" />
                </linearGradient>
                <linearGradient id="goldPointerR" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fde047" />
                  <stop offset="100%" stopColor="#713f12" />
                </linearGradient>
              </defs>
              <polygon points="23,2 40,22 23,55" fill="url(#goldPointerR)" stroke="#451a03" strokeWidth="1" />
              <polygon points="23,2 6,22 23,55" fill="url(#goldPointerL)" stroke="#451a03" strokeWidth="1" />
              <polygon points="23,8 30,22 23,44 16,22" fill="rgba(255,255,255,0.22)" />
            </svg>
          </div>

          <div className="relative w-full h-full rounded-full p-4 sm:p-5 bg-gradient-to-b from-[#d4af37] via-[#1f2937] to-[#8a6d1c] shadow-[0_25px_60px_rgba(0,0,0,0.85),inset_0_2px_6px_rgba(255,240,170,0.65)]">
            <div className="relative w-full h-full rounded-full bg-[#0a1020] p-1.5 shadow-[inset_0_0_20px_rgba(0,0,0,0.9)] border-2 border-amber-300/60">
              {bulbs.map((b) => {
                const angle = (b * 360) / bulbs.length;
                const rad = ((angle - 90) * Math.PI) / 180;
                const dist = 48.2;
                const left = 50 + dist * Math.cos(rad);
                const top = 50 + dist * Math.sin(rad);
                const isActive = spinning
                  ? (b + tickPulse) % 3 === 0
                  : b % 2 === 0;
                return (
                  <span
                    key={b}
                    style={{ left: `${left}%`, top: `${top}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full z-20 transition-all duration-150 ${
                      isActive
                        ? "bg-amber-200 shadow-[0_0_10px_#fde047,0_0_16px_#f59e0b]"
                        : "bg-slate-600/80 shadow-inner"
                    }`}
                  />
                );
              })}

              <div
                className="w-full h-full rounded-full overflow-hidden relative"
                style={{
                  transform: `rotate(${rotation}deg)`,
                  transition: spinning
                    ? "transform 5.6s cubic-bezier(0.12, 0.85, 0.12, 1)"
                    : "none",
                }}
              >
                <svg viewBox="0 0 400 400" className="w-full h-full">
                  <defs>
                    <radialGradient id="grad-sapphire" cx="50%" cy="35%" r="75%">
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="65%" stopColor="#1e3a8a" />
                      <stop offset="100%" stopColor="#0b1739" />
                    </radialGradient>
                    <radialGradient id="grad-obsidian" cx="50%" cy="35%" r="75%">
                      <stop offset="0%" stopColor="#334155" />
                      <stop offset="65%" stopColor="#0f172a" />
                      <stop offset="100%" stopColor="#020617" />
                    </radialGradient>
                    <radialGradient id="grad-emerald" cx="50%" cy="35%" r="75%">
                      <stop offset="0%" stopColor="#14b8a6" />
                      <stop offset="65%" stopColor="#0f766e" />
                      <stop offset="100%" stopColor="#042f2e" />
                    </radialGradient>
                    <radialGradient id="grad-amethyst" cx="50%" cy="35%" r="75%">
                      <stop offset="0%" stopColor="#a855f7" />
                      <stop offset="65%" stopColor="#6d28d9" />
                      <stop offset="100%" stopColor="#2e1065" />
                    </radialGradient>
                    <radialGradient id="grad-ruby" cx="50%" cy="35%" r="75%">
                      <stop offset="0%" stopColor="#f43f5e" />
                      <stop offset="65%" stopColor="#9f1239" />
                      <stop offset="100%" stopColor="#4c0519" />
                    </radialGradient>
                    <radialGradient id="grad-gold" cx="50%" cy="35%" r="75%">
                      <stop offset="0%" stopColor="#fef08a" />
                      <stop offset="55%" stopColor="#d97706" />
                      <stop offset="100%" stopColor="#713f12" />
                    </radialGradient>
                  </defs>

                  {prizes.map((p, i) => {
                    const startDeg = i * segAngle;
                    const endDeg = startDeg + segAngle;
                    const midDeg = startDeg + segAngle / 2;
                    const textPos = polarToCartesian(200, 200, 126, midDeg);
                    const gradId = GRADIENT_IDS[i % GRADIENT_IDS.length];

                    return (
                      <g key={p.prize_amount}>
                        <path
                          d={wedgePath(200, 200, 198, startDeg, endDeg)}
                          fill={`url(#${gradId})`}
                          stroke="#d4af37"
                          strokeWidth="2.5"
                        />
                        <text
                          x={textPos.x}
                          y={textPos.y}
                          fill="#ffffff"
                          fontSize={p.label.length >= 7 ? "23" : "26"}
                          fontWeight="900"
                          fontFamily="system-ui, -apple-system, sans-serif"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          transform={`rotate(${midDeg}, ${textPos.x}, ${textPos.y})`}
                          style={{
                            filter: "drop-shadow(0px 2px 4px rgba(0,0,0,0.85))",
                          }}
                        >
                          {p.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="pointer-events-none absolute inset-1.5 rounded-full bg-[radial-gradient(circle_at_30%_22%,rgba(255,255,255,0.22)_0%,rgba(255,255,255,0.03)_40%,rgba(0,0,0,0.35)_100%)]" />

              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-b from-amber-200 via-yellow-500 to-amber-800 p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.85)]">
                  <div className="w-full h-full rounded-full bg-[radial-gradient(circle_at_30%_30%,#1e40af,#091229)] border border-amber-300/60 flex items-center justify-center">
                    <span className="text-xl sm:text-2xl font-black tracking-wider bg-gradient-to-b from-amber-100 via-yellow-300 to-amber-500 bg-clip-text text-transparent drop-shadow">
                      CR7
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* بطاقة تسجيل الدخول أو إدخال الكود */}
        <div className="w-full mt-6 bg-slate-900/75 backdrop-blur-xl border border-blue-500/30 rounded-2xl p-6 shadow-[0_0_40px_rgba(37,99,235,0.12)]">
          {loading ? (
            <div className="flex justify-center py-6">
              <Loader2 className="animate-spin text-amber-400" size={28} />
            </div>
          ) : !user ? (
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-blue-500/15 border border-blue-400/30 flex items-center justify-center mx-auto text-blue-400">
                <Lock size={22} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white mb-1">
                  سجّل دخولك عبر تيليغرام للمتابعة
                </h2>
                <p className="text-xs text-gray-400">
                  التسجيل مطلوب لتوثيق اسمك عند الفوز وتسليمك جائزتك بسهولة.
                </p>
              </div>
              <a
                href="/api/challenge/oidc/start"
                className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold py-3.5 rounded-xl shadow-[0_8px_24px_rgba(37,99,235,0.35)] transition-all"
              >
                <Send size={18} />
                تسجيل الدخول عبر تيليغرام
              </a>
            </div>
          ) : (
            <form onSubmit={handleSpin} className="space-y-4">
              <div className="flex items-center justify-between bg-black/30 border border-white/10 rounded-xl px-3.5 py-2.5">
                <div className="flex items-center gap-2.5">
                  {user.photoUrl ? (
                    <img
                      src={user.photoUrl}
                      alt={user.name}
                      className="w-9 h-9 rounded-full object-cover border border-amber-400/40"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-blue-600/20 flex items-center justify-center text-blue-400">
                      <User size={18} />
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-bold text-white leading-tight">{user.name}</p>
                    {user.username && (
                      <p className="text-xs text-blue-400" dir="ltr">
                        @{user.username}
                      </p>
                    )}
                  </div>
                </div>
                <span className="text-[11px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
                  موثّق
                </span>
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl text-center">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs text-gray-400 mb-1.5 text-center">
                  أدخل كود السحب الخاص بك (صالح لمرة واحدة)
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="CR7-XXXX-XXXX"
                  dir="ltr"
                  disabled={spinning}
                  className="w-full text-center tracking-[0.2em] font-mono text-lg bg-[#050914] border border-blue-500/40 rounded-xl px-4 py-3.5 text-amber-200 placeholder:text-slate-600 focus:outline-none focus:border-amber-400 disabled:opacity-60"
                />
              </div>

              <button
                type="submit"
                disabled={spinning}
                className="w-full bg-gradient-to-b from-blue-500 via-blue-600 to-blue-800 border border-amber-300/60 hover:brightness-110 text-white font-extrabold text-lg py-3.5 rounded-xl shadow-[0_10px_28px_rgba(37,99,235,0.4)] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {spinning ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    جاري السحب...
                  </>
                ) : (
                  "لف العجلة الآن"
                )}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* نافذة الفوز */}
      {winResult && (
        <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-sm bg-gradient-to-b from-[#0f1c3d] to-[#070d1e] border border-amber-400/50 rounded-3xl p-7 text-center shadow-[0_0_60px_rgba(234,179,8,0.28)] space-y-5">
            <button
              onClick={() => setWinResult(null)}
              className="absolute top-4 left-4 text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>

            <div className="w-20 h-20 rounded-full bg-amber-400/15 border-2 border-amber-400 flex items-center justify-center mx-auto text-amber-300 shadow-[0_0_30px_rgba(234,179,8,0.35)]">
              <Trophy size={40} />
            </div>

            <div>
              <p className="text-amber-300 text-sm font-bold mb-1">ألف مبروك يا {winResult.winnerName}!</p>
              <h3 className="text-4xl font-black bg-gradient-to-b from-amber-100 via-yellow-300 to-amber-500 bg-clip-text text-transparent">
                {winResult.prizeLabel}
              </h3>
              <p className="text-xs text-gray-400 mt-2">
                لقد فزت بهذه الجائزة من عجلة AshrafTek Ichancy
              </p>
            </div>

            <div className="bg-black/40 border border-white/10 rounded-xl p-3 flex items-center justify-between gap-2">
              <span className="text-xs text-gray-400">الكود المستخدم:</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-amber-200" dir="ltr">
                  {winResult.code}
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(winResult.code);
                    setCopiedCode(true);
                    setTimeout(() => setCopiedCode(false), 1800);
                  }}
                  className="text-gray-400 hover:text-amber-300"
                >
                  {copiedCode ? <Check size={15} className="text-emerald-400" /> : <Copy size={15} />}
                </button>
              </div>
            </div>

            <a
              href={buildClaimUrl(winResult)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-extrabold py-3.5 rounded-xl shadow-[0_10px_24px_rgba(234,179,8,0.35)] transition-all"
            >
              <Send size={18} />
              تواصل معنا لاستلام جائزتك
            </a>
          </div>
        </div>
      )}
    </div>
  );
}