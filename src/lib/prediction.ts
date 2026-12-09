// src/lib/prediction.ts

// ============================================
// 1. استخراج آخر 10 مباريات منتهية
// ============================================
export function getLast10FinishedMatches(matches: any[], teamSlug: string): any[] {
  return matches
    .filter((m) => m.status === "finished")
    .filter((m) => {
      const homeScore = parseInt(m.home_score);
      const awayScore = parseInt(m.away_score);
      return !isNaN(homeScore) && !isNaN(awayScore);
    })
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    .slice(0, 10);
}

// ============================================
// 2. متوسط الأهداف المسجلة (للفريق)
// ============================================
export function calcAvgScored(matches: any[], teamSlug: string): number {
  let total = 0;
  let count = 0;

  for (const m of matches) {
    const isHome = m.home_slug === teamSlug;
    const scored = isHome ? parseInt(m.home_score) : parseInt(m.away_score);

    if (!isNaN(scored)) {
      total += scored;
      count++;
    }
  }

  return count > 0 ? total / count : 0;
}

// ============================================
// 3. متوسط الأهداف المستقبلة (للفريق)
// ============================================
export function calcAvgConceded(matches: any[], teamSlug: string): number {
  let total = 0;
  let count = 0;

  for (const m of matches) {
    const isHome = m.home_slug === teamSlug;
    const conceded = isHome ? parseInt(m.away_score) : parseInt(m.home_score);

    if (!isNaN(conceded)) {
      total += conceded;
      count++;
    }
  }

  return count > 0 ? total / count : 0;
}

// ============================================
// 4. متوسط الأهداف المسجلة على أرضه
// ============================================
export function calcHomeAvgScored(matches: any[], teamSlug: string): number {
  const homeMatches = matches.filter((m) => m.home_slug === teamSlug);
  let total = 0;

  for (const m of homeMatches) {
    const scored = parseInt(m.home_score);
    if (!isNaN(scored)) total += scored;
  }

  return homeMatches.length > 0 ? total / homeMatches.length : 0;
}

// ============================================
// 5. متوسط الأهداف المسجلة خارج أرضه
// ============================================
export function calcAwayAvgScored(matches: any[], teamSlug: string): number {
  const awayMatches = matches.filter((m) => m.away_slug === teamSlug);
  let total = 0;

  for (const m of awayMatches) {
    const scored = parseInt(m.away_score);
    if (!isNaN(scored)) total += scored;
  }

  return awayMatches.length > 0 ? total / awayMatches.length : 0;
}

// ============================================
// 6. متوسط الأهداف المستقبلة على أرضه (للمضيف)
// ============================================
export function calcHomeAvgConceded(matches: any[], teamSlug: string): number {
  const homeMatches = matches.filter((m) => m.home_slug === teamSlug);
  let total = 0;

  for (const m of homeMatches) {
    const conceded = parseInt(m.away_score);
    if (!isNaN(conceded)) total += conceded;
  }

  return homeMatches.length > 0 ? total / homeMatches.length : 0;
}

// ============================================
// 7. متوسط الأهداف المستقبلة خارج أرضه (للضيف)
// ============================================
export function calcAwayAvgConceded(matches: any[], teamSlug: string): number {
  const awayMatches = matches.filter((m) => m.away_slug === teamSlug);
  let total = 0;

  for (const m of awayMatches) {
    const conceded = parseInt(m.home_score);
    if (!isNaN(conceded)) total += conceded;
  }

  return awayMatches.length > 0 ? total / awayMatches.length : 0;
}

// ============================================
// 8. حساب الأهداف المتوقعة للمضيف
// ============================================
export function calcExpectedHomeGoals(
  homeMatches: any[],
  homeTeamSlug: string,
  awayMatches: any[],
  awayTeamSlug: string
): number {
  const homeAvgScored = calcHomeAvgScored(homeMatches, homeTeamSlug);
  const awayAvgConceded = calcAwayAvgConceded(awayMatches, awayTeamSlug);

  return (homeAvgScored + awayAvgConceded) / 2;
}

// ============================================
// 9. حساب الأهداف المتوقعة للضيف
// ============================================
export function calcExpectedAwayGoals(
  awayMatches: any[],
  awayTeamSlug: string,
  homeMatches: any[],
  homeTeamSlug: string
): number {
  const awayAvgScored = calcAwayAvgScored(awayMatches, awayTeamSlug);
  const homeAvgConceded = calcHomeAvgConceded(homeMatches, homeTeamSlug);

  return (awayAvgScored + homeAvgConceded) / 2;
}

// ============================================
// 10. حساب النتيجة المتوقعة (بدون نسب)
// ============================================
export function calcPredictedResult(
  expectedHomeGoals: number,
  expectedAwayGoals: number
): {
  predictedHomeScore: number;
  predictedAwayScore: number;
  expectedHomeGoals: number;
  expectedAwayGoals: number;
} {
  return {
    predictedHomeScore: Math.round(expectedHomeGoals),
    predictedAwayScore: Math.round(expectedAwayGoals),
    expectedHomeGoals: Math.round(expectedHomeGoals * 100) / 100,
    expectedAwayGoals: Math.round(expectedAwayGoals * 100) / 100,
  };
}