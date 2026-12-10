// src/lib/prediction.ts

// ============================================
// 1. الأنواع (Types)
// ============================================

export interface Match {
  home: string;
  away: string;
  home_slug: string;
  away_slug: string;
  home_score: string | null;
  away_score: string | null;
  status: string;
  time: string;
  competition: string;
}

export interface TeamStats {
  matchesUsed: number;
  goalsScored: number;
  goalsConceded: number;
  avgScored: number;
  avgConceded: number;
  wins: number;
  draws: number;
  losses: number;
  avgHomeScored: number;
  avgHomeConceded: number;
  avgAwayScored: number;
  avgAwayConceded: number;
  homeMatchesCount: number;
  awayMatchesCount: number;
}

export interface PredictionResult {
  hasData: boolean;
  message?: string;
  warning?: string;
  predictedHomeScore: number;
  predictedAwayScore: number;
  expectedHomeGoals: number;
  expectedAwayGoals: number;
  homeWinProbability: number;
  drawProbability: number;
  awayWinProbability: number;
  confidence: "low" | "medium" | "good" | "unavailable";
  homeStats?: TeamStats;
  awayStats?: TeamStats;
}

// ============================================
// 2. استخراج آخر 10 مباريات منتهية
// ============================================

export function getLast10FinishedMatches(matches: Match[], teamSlug: string): Match[] {
  const seen = new Set<string>();

  return matches
    .filter((m) => {
      if (m.status !== "finished") return false;
      const isHome = m.home_slug === teamSlug;
      const isAway = m.away_slug === teamSlug;
      if (!isHome && !isAway) return false;
      const homeScore = parseInt(m.home_score ?? "");
      const awayScore = parseInt(m.away_score ?? "");
      if (isNaN(homeScore) || isNaN(awayScore)) return false;
      if (isNaN(new Date(m.time).getTime())) return false;
      const key = `${m.home_slug}|${m.away_slug}|${m.time}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    .slice(0, 10);
}

// ============================================
// 3. إحصائيات الفريق
// ============================================

export function calcTeamStats(matches: Match[], teamSlug: string): TeamStats {
  const stats: TeamStats = {
    matchesUsed: 0,
    goalsScored: 0,
    goalsConceded: 0,
    avgScored: 0,
    avgConceded: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    avgHomeScored: 0,
    avgHomeConceded: 0,
    avgAwayScored: 0,
    avgAwayConceded: 0,
    homeMatchesCount: 0,
    awayMatchesCount: 0,
  };

  let totalHomeScored = 0;
  let totalHomeConceded = 0;
  let totalAwayScored = 0;
  let totalAwayConceded = 0;

  for (const m of matches) {
    const isHome = m.home_slug === teamSlug;
    const scored = parseInt(isHome ? m.home_score! : m.away_score!);
    const conceded = parseInt(isHome ? m.away_score! : m.home_score!);

    if (isNaN(scored) || isNaN(conceded)) continue;

    stats.matchesUsed++;
    stats.goalsScored += scored;
    stats.goalsConceded += conceded;

    if (scored > conceded) stats.wins++;
    else if (scored === conceded) stats.draws++;
    else stats.losses++;

    if (isHome) {
      stats.homeMatchesCount++;
      totalHomeScored += scored;
      totalHomeConceded += conceded;
    } else {
      stats.awayMatchesCount++;
      totalAwayScored += scored;
      totalAwayConceded += conceded;
    }
  }

  if (stats.matchesUsed > 0) {
    stats.avgScored = stats.goalsScored / stats.matchesUsed;
    stats.avgConceded = stats.goalsConceded / stats.matchesUsed;
  }
  if (stats.homeMatchesCount > 0) {
    stats.avgHomeScored = totalHomeScored / stats.homeMatchesCount;
    stats.avgHomeConceded = totalHomeConceded / stats.homeMatchesCount;
  }
  if (stats.awayMatchesCount > 0) {
    stats.avgAwayScored = totalAwayScored / stats.awayMatchesCount;
    stats.avgAwayConceded = totalAwayConceded / stats.awayMatchesCount;
  }

  return stats;
}

// ============================================
// 4. حساب الأهداف المتوقعة
// ============================================

export function calcExpectedGoals(
  homeStats: TeamStats,
  awayStats: TeamStats
): { expectedHome: number; expectedAway: number } {
  const homeScoredRate =
    homeStats.homeMatchesCount > 0 ? homeStats.avgHomeScored : homeStats.avgScored;
  const awayConcededRate =
    awayStats.awayMatchesCount > 0 ? awayStats.avgAwayConceded : awayStats.avgConceded;
  let expectedHome = (homeScoredRate + awayConcededRate) / 2;

  const awayScoredRate =
    awayStats.awayMatchesCount > 0 ? awayStats.avgAwayScored : awayStats.avgScored;
  const homeConcededRate =
    homeStats.homeMatchesCount > 0 ? homeStats.avgHomeConceded : homeStats.avgConceded;
  let expectedAway = (awayScoredRate + homeConcededRate) / 2;

  expectedHome = Number.isFinite(expectedHome) ? Math.max(0, Math.min(expectedHome, 10)) : 0;
  expectedAway = Number.isFinite(expectedAway) ? Math.max(0, Math.min(expectedAway, 10)) : 0;

  return { expectedHome, expectedAway };
}

// ============================================
// 5. Poisson
// ============================================

function factorial(n: number): number {
  if (n <= 1) return 1;
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

function poissonProbability(k: number, lambda: number): number {
  if (lambda < 0 || !Number.isFinite(lambda)) return 0;
  return (Math.pow(lambda, k) * Math.exp(-lambda)) / factorial(k);
}

// ============================================
// 6. حساب الاحتمالات
// ============================================

const MAX_GOALS = 12;

export function calcProbabilities(
  expectedHome: number,
  expectedAway: number
): { homeWin: number; draw: number; awayWin: number } {
  let homeWin = 0;
  let draw = 0;
  let awayWin = 0;

  for (let h = 0; h <= MAX_GOALS; h++) {
    for (let a = 0; a <= MAX_GOALS; a++) {
      const prob = poissonProbability(h, expectedHome) * poissonProbability(a, expectedAway);
      if (h > a) homeWin += prob;
      else if (h === a) draw += prob;
      else awayWin += prob;
    }
  }

  const total = homeWin + draw + awayWin;
  if (total <= 0) {
    return { homeWin: 0, draw: 0, awayWin: 0 };
  }

  let homeWinPct = Math.round((homeWin / total) * 100);
  let drawPct = Math.round((draw / total) * 100);
  let awayWinPct = Math.round((awayWin / total) * 100);

  const sum = homeWinPct + drawPct + awayWinPct;
  const diff = 100 - sum;
  if (diff !== 0) {
    if (homeWinPct >= drawPct && homeWinPct >= awayWinPct) homeWinPct += diff;
    else if (drawPct >= awayWinPct) drawPct += diff;
    else awayWinPct += diff;
  }

  return { homeWin: homeWinPct, draw: drawPct, awayWin: awayWinPct };
}

// ============================================
// 7. النتيجة الأكثر احتمالاً
// ============================================

export function calcMostLikelyScore(
  expectedHome: number,
  expectedAway: number
): { homeScore: number; awayScore: number } {
  let bestProb = -1;
  let bestHome = 0;
  let bestAway = 0;

  for (let h = 0; h <= MAX_GOALS; h++) {
    for (let a = 0; a <= MAX_GOALS; a++) {
      const prob = poissonProbability(h, expectedHome) * poissonProbability(a, expectedAway);
      if (prob > bestProb) {
        bestProb = prob;
        bestHome = h;
        bestAway = a;
      } else if (prob === bestProb) {
        const currentTotal = bestHome + bestAway;
        const newTotal = h + a;
        if (
          newTotal < currentTotal ||
          (newTotal === currentTotal && Math.abs(h - a) < Math.abs(bestHome - bestAway)) ||
          (newTotal === currentTotal &&
            Math.abs(h - a) === Math.abs(bestHome - bestAway) &&
            h < bestHome)
        ) {
          bestHome = h;
          bestAway = a;
        }
      }
    }
  }

  return { homeScore: bestHome, awayScore: bestAway };
}

// ============================================
// 8. مستوى الثقة
// ============================================

export function calcConfidence(
  homeStats: TeamStats,
  awayStats: TeamStats
): "low" | "medium" | "good" | "unavailable" {
  const minMatches = Math.min(homeStats.matchesUsed, awayStats.matchesUsed);

  if (minMatches === 0) return "unavailable";

  // بيانات ضعيفة: أقل من 5 مباريات
  if (minMatches < 5) return "low";

  const homeDataAvailable = homeStats.homeMatchesCount >= 2;
  const awayDataAvailable = awayStats.awayMatchesCount >= 2;

  // بيانات متوسطة: 5-7 مباريات أو غياب بيانات الأرض/الخارج
  if (minMatches < 8 || !homeDataAvailable || !awayDataAvailable) return "medium";

  return "good";
}

// ============================================
// 9. التوقع النهائي
// ============================================

export function predictMatch(
  homeMatches: Match[],
  awayMatches: Match[],
  homeSlug: string,
  awaySlug: string
): PredictionResult {
  const lastHome = getLast10FinishedMatches(homeMatches, homeSlug);
  const lastAway = getLast10FinishedMatches(awayMatches, awaySlug);

  const homeStats = calcTeamStats(lastHome, homeSlug);
  const awayStats = calcTeamStats(lastAway, awaySlug);

  // حالة: غياب بيانات أحد الفريقين
  if (homeStats.matchesUsed === 0 || awayStats.matchesUsed === 0) {
    return {
      hasData: false,
      message: "لا توجد بيانات كافية لأحد الفريقين لتحليل المباراة",
      predictedHomeScore: 0,
      predictedAwayScore: 0,
      expectedHomeGoals: 0,
      expectedAwayGoals: 0,
      homeWinProbability: 0,
      drawProbability: 0,
      awayWinProbability: 0,
      confidence: "unavailable",
      homeStats,
      awayStats,
    };
  }

  const { expectedHome, expectedAway } = calcExpectedGoals(homeStats, awayStats);
  const probabilities = calcProbabilities(expectedHome, expectedAway);
  const mostLikely = calcMostLikelyScore(expectedHome, expectedAway);
  let confidence = calcConfidence(homeStats, awayStats);

  // تحذير: عينة كلها 0-0
  let warning: string | undefined;
  const allZero =
    homeStats.goalsScored === 0 &&
    homeStats.goalsConceded === 0 &&
    awayStats.goalsScored === 0 &&
    awayStats.goalsConceded === 0;

  if (allZero) {
    warning =
      "العينة الأخيرة منخفضة التهديف بشكل استثنائي (كل المباريات 0-0). التوقع يعتمد على هذه العينة، وقد لا يعكس الأداء الفعلي.";
    // خفض الثقة
    if (confidence === "good" || confidence === "medium") confidence = "low";
  }

  return {
    hasData: true,
    message: "تم التحليل بناءً على آخر 10 مباريات لكل فريق.",
    warning,
    predictedHomeScore: mostLikely.homeScore,
    predictedAwayScore: mostLikely.awayScore,
    expectedHomeGoals: Math.round(expectedHome * 100) / 100,
    expectedAwayGoals: Math.round(expectedAway * 100) / 100,
    homeWinProbability: probabilities.homeWin,
    drawProbability: probabilities.draw,
    awayWinProbability: probabilities.awayWin,
    confidence,
    homeStats,
    awayStats,
  };
}