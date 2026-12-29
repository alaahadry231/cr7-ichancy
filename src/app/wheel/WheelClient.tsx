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
    { prize_amount: 75000, label: "75,000", color: "#0284c7", sort_order: 5 },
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
    } catch {}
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
    } catch {}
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

  // شاشة وضع الصيانة والتطوير (نفس ألوان الموقع الأزرق السماوي والكحلي)
  if (!loading && !isEnabled) {
    return (
      <main
        className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 text-center"
        dir="rtl"
      >
        <div className="w-full rounded-3xl border border-primary/35 bg-surface/95 p-8 shadow-[0_0_32px_rgba(56,189,248,0.15)]">
          <div className="mb-4 inline-flex items-center rounded-full border border-primary/35 bg-primary/10 px-4 py-1 text-xs font-bold text-primary">
            AshrafTek Ichancy VIP
          </div>
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-primary/40 bg-primary/10 text-primary shadow-[0_0_20px_rgba(56,189,248,0.2)]">
            <Wrench className="h-7 w-7" />
          </div>
          <h1 className="mb-2 font-cairo text-2xl font-black text-white">
            عجلة الجوائز قيد التطوير
          </h1>
          <p className="mb-7 text-sm leading-relaxed text-silver">
            نعمل حالياً على تحديث وتحسين <span className="font-semibold text-white">عجلة الجوائز</span> لتجربة أفضل وأكثر حماساً. ترقّبوا عودتها قريباً!
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-extrabold text-[#08121b] shadow-[0_0_18px_rgba(56,189,248,0.35)] transition hover:bg-primary-hover"
            >
              <Home className="h-4 w-4" />
              العودة للرئيسية
            </Link>
            <a
              href="https://t.me/AshrafTek_Ichancy1"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-2.5 text-sm font-bold text-white transition hover:border-primary/50 hover:text-primary"
            >
              <Send className="h-4 w-4 text-primary" />
              تابعنا على تيليغرام
            </a>
          </div>
        </div>
      </main>
    );
  }

  const segAngle = 360 / (prizes.length || 6);
  const bulbs = Array.from({ length: 24 }, (_, i) => i);

  return (
    <div className="min-h-[calc(100vh-4rem)] px-4 py-10">
      <div className="container mx-auto flex max-w-xl flex-col items-center">
        {/* الترويسة */}
        <div className="relative mb-6 w-full space-y-2 text-center">
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="absolute left-0 top-0 rounded-full border border-border bg-card p-2 text-silver transition-colors hover:text-primary"
            title={soundEnabled ? "كتم الصوت" : "تشغيل الصوت"}
          >
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/35 bg-primary/10 px-4 py-1 text-xs font-bold tracking-wide text-primary">
            <Sparkles size={13} />
            <span>AshrafTek Ichancy VIP</span>
          </div>

          <h1 className="font-cairo text-3xl font-extrabold text-white md:text-4xl">
            عجلة الجوائز
          </h1>
          <p className="text-sm text-silver">
            سجّل دخولك بتيليغرام، أدخل الكود الخاص بك ولف العجلة لتربح!
          </p>
        </div>

        {/* العجلة 3D */}
        <div className="relative my-4 h-[330px] w-[330px] select-none sm:h-[390px] sm:w-[390px]">
          <div
            className={`absolute inset-0 rounded-full blur-3xl transition-opacity duration-500 ${
              spinning
                ? "bg-gradient-to-tr from-sky-500/40 via-cyan-300/35 to-blue-600/40 opacity-100"
                : "bg-gradient-to-tr from-sky-500/25 via-cyan-400/15 to-blue-600/25 opacity-80"
            }`}
          />

          <div
            key={tickPulse % 2}
            className="absolute -top-5 left-1/2 z-30 -translate-x-1/2 drop-shadow-[0_6px_12px_rgba(0,0,0,0.85)]"
          >
            <svg width="46" height="58" viewBox="0 0 46 58">
              <defs>
                <linearGradient id="cyanPointerL" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#bae6fd" />
                  <stop offset="50%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#0369a1" />
                </linearGradient>
                <linearGradient id="cyanPointerR" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#7dd3fc" />
                  <stop offset="100%" stopColor="#0c4a6e" />
                </linearGradient>
              </defs>
              <polygon points="23,2 40,22 23,55" fill="url(#cyanPointerR)" stroke="#082f49" strokeWidth="1" />
              <polygon points="23,2 6,22 23,55" fill="url(#cyanPointerL)" stroke="#082f49" strokeWidth="1" />
              <polygon points="23,8 30,22 23,44 16,22" fill="rgba(255,255,255,0.28)" />
            </svg>
          </div>

          <div className="relative h-full w-full rounded-full bg-gradient-to-b from-[#38bdf8] via-[#0e1824] to-[#0369a1] p-4 shadow-[0_25px_60px_rgba(0,0,0,0.85),inset_0_2px_6px_rgba(186,230,253,0.55)] sm:p-5">
            <div className="relative h-full w-full rounded-full border-2 border-sky-300/60 bg-[#08121b] p-1.5 shadow-[inset_0_0_20px_rgba(0,0,0,0.9)]">
              {bulbs.map((b) => {
                const angle = (b * 360) / bulbs.length;
                const rad = ((angle - 90) * Math.PI) / 180;
                const dist = 48.2;
                const left = 50 + dist * Math.cos(rad);
                const top = 50 + dist * Math.sin(rad);
                const isActive = spinning ? (b + tickPulse) % 3 === 0 : b % 2 === 0;
                return (
                  <span
                    key={b}
                    style={{ left: `${left}%`, top: `${top}%` }}
                    className={`absolute z-20 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-150 sm:h-3 sm:w-3 ${
                      isActive
                        ? "bg-sky-200 shadow-[0_0_10px_#7dd3fc,0_0_16px_#38bdf8]"
                        : "bg-slate-700/80 shadow-inner"
                    }`}
                  />
                );
              })}

              <div
                className="relative h-full w-full overflow-hidden rounded-full"
                style={{
                  transform: `rotate(${rotation}deg)`,
                  transition: spinning
                    ? "transform 5.6s cubic-bezier(0.12, 0.85, 0.12, 1)"
                    : "none",
                }}
              >
                <svg viewBox="0 0 400 400" className="h-full w-full">
                  <defs>
                    <radialGradient id="grad-sapphire" cx="50%" cy="35%" r="75%">
                      <stop offset="0%" stopColor="#38bdf8" />
                      <stop offset="65%" stopColor="#0284c7" />
                      <stop offset="100%" stopColor="#082f49" />
                    </radialGradient>
                    <radialGradient id="grad-obsidian" cx="50%" cy="35%" r="75%">
                      <stop offset="0%" stopColor="#1e3a52" />
                      <stop offset="65%" stopColor="#0e1824" />
                      <stop offset="100%" stopColor="#08121b" />
                    </radialGradient>
                    <radialGradient id="grad-emerald" cx="50%" cy="35%" r="75%">
                      <stop offset="0%" stopColor="#2dd4bf" />
                      <stop offset="65%" stopColor="#0f766e" />
                      <stop offset="100%" stopColor="#042f2e" />
                    </radialGradient>
                    <radialGradient id="grad-amethyst" cx="50%" cy="35%" r="75%">
                      <stop offset="0%" stopColor="#60a5fa" />
                      <stop offset="65%" stopColor="#1d4ed8" />
                      <stop offset="100%" stopColor="#0b1f4d" />
                    </radialGradient>
                    <radialGradient id="grad-ruby" cx="50%" cy="35%" r="75%">
                      <stop offset="0%" stopColor="#06b6d4" />
                      <stop offset="65%" stopColor="#0e7490" />
                      <stop offset="100%" stopColor="#083344" />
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
                          stroke="#7dd3fc"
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

              <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
                <div className="h-20 w-20 rounded-full bg-gradient-to-b from-sky-200 via-sky-500 to-sky-900 p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.85)] sm:h-24 sm:w-24">
                  <div className="flex h-full w-full items-center justify-center rounded-full border border-sky-200/70 bg-[radial-gradient(circle_at_30%_30%,#0e4c75,#08121b)]">
                    <span className="bg-gradient-to-b from-white via-sky-200 to-sky-400 bg-clip-text text-2xl font-black tracking-wider text-transparent drop-shadow sm:text-3xl">
                      AT
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* بطاقة تسجيل الدخول أو إدخال الكود */}
        <div className="mt-6 w-full rounded-2xl border border-primary/30 bg-surface/90 p-6 shadow-[0_0_40px_rgba(56,189,248,0.1)] backdrop-blur-xl">
          {loading ? (
            <div className="flex justify-center py-6">
              <Loader2 className="animate-spin text-primary" size={28} />
            </div>
          ) : !user ? (
            <div className="space-y-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary">
                <Lock size={22} />
              </div>
              <div>
                <h2 className="mb-1 text-lg font-bold text-white">
                  سجّل دخولك عبر تيليغرام للمتابعة
                </h2>
                <p className="text-xs text-silver">
                  التسجيل مطلوب لتوثيق اسمك عند الفوز وتسليمك جائزتك بسهولة.
                </p>
              </div>
              <a
                href="/api/challenge/oidc/start"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 font-extrabold text-[#08121b] shadow-[0_8px_24px_rgba(56,189,248,0.35)] transition-all hover:bg-primary-hover"
              >
                <Send size={18} />
                تسجيل الدخول عبر تيليغرام
              </a>
            </div>
          ) : (
            <form onSubmit={handleSpin} className="space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-border bg-background/70 px-3.5 py-2.5">
                <div className="flex items-center gap-2.5">
                  {user.photoUrl ? (
                    <img
                      src={user.photoUrl}
                      alt={user.name}
                      className="h-9 w-9 rounded-full border border-primary/40 object-cover"
                    />
                  ) : (
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/15 text-primary">
                      <User size={18} />
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-bold leading-tight text-white">{user.name}</p>
                    {user.username && (
                      <p className="text-xs text-primary" dir="ltr">
                        @{user.username}
                      </p>
                    )}
                  </div>
                </div>
                <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-400">
                  موثّق
                </span>
              </div>

              {error && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-center text-sm text-rose-300">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-center text-xs text-silver">
                  أدخل كود السحب الخاص بك (صالح لمرة واحدة)
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="AT-XXXX-XXXX"
                  dir="ltr"
                  disabled={spinning}
                  className="w-full rounded-xl border border-primary/40 bg-background px-4 py-3.5 text-center font-mono text-lg tracking-[0.2em] text-sky-200 placeholder:text-slate-600 focus:border-primary focus:outline-none disabled:opacity-60"
                />
              </div>

              <button
                type="submit"
                disabled={spinning}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-lg font-extrabold text-[#08121b] shadow-[0_10px_28px_rgba(56,189,248,0.35)] transition-all hover:bg-primary-hover disabled:opacity-60"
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
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-sm space-y-5 rounded-3xl border border-primary/50 bg-gradient-to-b from-[#0e2236] to-[#08121b] p-7 text-center shadow-[0_0_60px_rgba(56,189,248,0.28)]">
            <button
              onClick={() => setWinResult(null)}
              className="absolute left-4 top-4 text-silver hover:text-white"
            >
              <X size={20} />
            </button>

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-primary bg-primary/15 text-primary shadow-[0_0_30px_rgba(56,189,248,0.35)]">
              <Trophy size={40} />
            </div>

            <div>
              <p className="mb-1 text-sm font-bold text-primary">
                ألف مبروك يا {winResult.winnerName}!
              </p>
              <h3 className="text-4xl font-black text-white">
                {winResult.prizeLabel}
              </h3>
              <p className="mt-2 text-xs text-silver">
                لقد فزت بهذه الجائزة من عجلة AshrafTek Ichancy
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-black/40 p-3">
              <span className="text-xs text-silver">الكود المستخدم:</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-sky-200" dir="ltr">
                  {winResult.code}
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(winResult.code);
                    setCopiedCode(true);
                    setTimeout(() => setCopiedCode(false), 1800);
                  }}
                  className="text-silver hover:text-primary"
                >
                  {copiedCode ? <Check size={15} className="text-emerald-400" /> : <Copy size={15} />}
                </button>
              </div>
            </div>

            <a
              href={buildClaimUrl(winResult)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 font-extrabold text-[#08121b] shadow-[0_10px_24px_rgba(56,189,248,0.35)] transition-all hover:bg-primary-hover"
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
