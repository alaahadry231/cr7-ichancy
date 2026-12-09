import { NextResponse } from "next/server";
import { z } from "zod";

const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "التاريخ يجب أن يكون بصيغة YYYY-MM-DD")
  .refine((val) => !isNaN(Date.parse(val)), "التاريخ غير صالح");

const TARGET_COMPETITIONS = [
  "spanish-la-liga",
  "english-premier-league",
  "french-ligue-1",
  "italian-serie-a",
  "german-bundesliga",
  "uefa-champions-league",
  "uefa-europa-league",
  "fifa-world-cup",
  "uefa-euro",
  "africa-cup-of-nations",
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const dateParam = searchParams.get("date");

  if (!dateParam) {
    return NextResponse.json(
      { success: false, error: "missing_date", message: "يجب تحديد التاريخ باستخدام ?date=YYYY-MM-DD" },
      { status: 400 }
    );
  }

  const validation = dateSchema.safeParse(dateParam);
  if (!validation.success) {
    return NextResponse.json(
      { success: false, error: "invalid_date", message: validation.error.issues[0].message },
      { status: 400 }
    );
  }

  const date = validation.data;

  try {
    // نجيب كل بطولة لحالها
    const allMatches: any[] = [];

    for (const competition of TARGET_COMPETITIONS) {
      const apiUrl = `https://sportscore.com/api/v1/fixtures/?sport=football&date=${date}&competition=${competition}&limit=100`;

      const response = await fetch(apiUrl, {
        next: { revalidate: 300 },
      });

      if (response.ok) {
        const data = await response.json();
        const matches = data.matches || [];

        matches.forEach((match: any) => {
          allMatches.push({
            id: match.url?.replace(/\/$/, "").split("/").pop() || match.url,
            competitionName: match.competition,
            competitionSlug: match.competition_slug,
            homeTeam: match.home,
            awayTeam: match.away,
            homeSlug: match.home_slug || null,
            awaySlug: match.away_slug || null,
            homeCrest: match.home_logo || null,
            awayCrest: match.away_logo || null,
            utcDate: match.time,
            status: match.status,
            statusText: match.status_text,
            liveMinute: match.live_minute ?? null,
            homeScore: match.home_score ?? match.score?.fulltime?.home ?? match.score?.halftime?.home ?? null,
            awayScore: match.away_score ?? match.score?.fulltime?.away ?? match.score?.halftime?.away ?? null,
            matchUrl: `https://sportscore.com${match.url}`,
          });
        });
      }
    }

    // ترتيب المباريات حسب الوقت
    allMatches.sort((a, b) => new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime());

    return NextResponse.json({
      success: true,
      date,
      totalMatches: allMatches.length,
      matches: allMatches,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: "connection_error", message: error.message || "تعذر الاتصال بمصدر البيانات." },
      { status: 500 }
    );
  }
}