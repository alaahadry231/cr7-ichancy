import { NextResponse } from "next/server";
import {
  getLast10FinishedMatches,
  calcExpectedHomeGoals,
  calcExpectedAwayGoals,
  calcPredictedResult,
} from "@/lib/prediction";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    // 1. جلب تفاصيل المباراة من SportScore
    const matchRes = await fetch(
      `https://sportscore.com/api/widget/match/?sport=football&id=${id}`,
      { next: { revalidate: 300 } }
    );

    if (!matchRes.ok) {
      return NextResponse.json(
        { success: false, error: "match_not_found", message: "تعذر جلب تفاصيل المباراة." },
        { status: 404 }
      );
    }

    const matchData = await matchRes.json();
    const match = matchData.match;

    if (!match || !match.home_slug || !match.away_slug) {
      return NextResponse.json(
        { success: false, error: "invalid_match_data", message: "بيانات المباراة غير مكتملة." },
        { status: 400 }
      );
    }

    const homeSlug = match.home_slug;
    const awaySlug = match.away_slug;

    // 2. جلب آخر 10 مباريات لكل فريق
    const [homeRes, awayRes] = await Promise.all([
      fetch(`https://sportscore.com/api/widget/team/?sport=football&slug=${homeSlug}&limit=10`, {
        next: { revalidate: 300 },
      }),
      fetch(`https://sportscore.com/api/widget/team/?sport=football&slug=${awaySlug}&limit=10`, {
        next: { revalidate: 300 },
      }),
    ]);

    if (!homeRes.ok || !awayRes.ok) {
      return NextResponse.json(
        { success: false, error: "team_data_unavailable", message: "تعذر جلب بيانات الفريقين." },
        { status: 503 }
      );
    }

    const homeData = await homeRes.json();
    const awayData = await awayRes.json();

    const homeMatches = getLast10FinishedMatches(homeData.matches || [], homeSlug);
    const awayMatches = getLast10FinishedMatches(awayData.matches || [], awaySlug);

    // 3. حساب الأهداف المتوقعة
    const expectedHomeGoals = calcExpectedHomeGoals(homeMatches, homeSlug, awayMatches, awaySlug);
    const expectedAwayGoals = calcExpectedAwayGoals(awayMatches, awaySlug, homeMatches, homeSlug);

    // 4. النتيجة المتوقعة
    const prediction = calcPredictedResult(expectedHomeGoals, expectedAwayGoals);

    return NextResponse.json({
      success: true,
      match: {
        homeTeam: match.home,
        awayTeam: match.away,
        homeSlug,
        awaySlug,
        competition: match.competition,
        time: match.time,
      },
      prediction,
      stats: {
        homeMatchesCount: homeMatches.length,
        awayMatchesCount: awayMatches.length,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: "connection_error", message: error.message || "تعذر الاتصال بمصدر البيانات." },
      { status: 500 }
    );
  }
}