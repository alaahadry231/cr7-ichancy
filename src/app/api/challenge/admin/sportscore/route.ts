import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";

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
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date") || new Date().toISOString().split("T")[0];

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "صيغة التاريخ غير صالحة" }, { status: 400 });
  }

  try {
    const results = await Promise.all(
      TARGET_COMPETITIONS.map(async (competition) => {
        const res = await fetch(
          `https://sportscore.com/api/v1/fixtures/?sport=football&date=${date}&competition=${competition}&limit=100`,
          { next: { revalidate: 60 } }
        );
        if (!res.ok) return [];
        const data = await res.json();
        return data.matches || [];
      })
    );

    const allMatches = results.flat().map((match: any) => ({
      external_match_id: String(match.url?.replace(/\/$/, "").split("/").pop() || match.url),
      competition: String(match.competition || ""),
      home_team: String(match.home || ""),
      away_team: String(match.away || ""),
      home_logo: match.home_logo || null,
      away_logo: match.away_logo || null,
      match_time: match.time,
      status: match.status,
      home_score: match.home_score ?? match.score?.fulltime?.home ?? null,
      away_score: match.away_score ?? match.score?.fulltime?.away ?? null,
    }));

    allMatches.sort(
      (a, b) => new Date(a.match_time).getTime() - new Date(b.match_time).getTime()
    );

    return NextResponse.json({ success: true, date, matches: allMatches });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "فشل جلب المباريات" },
      { status: 500 }
    );
  }
}
