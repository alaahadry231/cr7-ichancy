import { NextResponse } from "next/server";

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

export async function GET() {
  const today = new Date().toISOString().split("T")[0];
  const allMatches: any[] = [];

  for (const competition of TARGET_COMPETITIONS) {
    const apiUrl = `https://sportscore.com/api/v1/fixtures/?sport=football&date=${today}&competition=${competition}&limit=100`;
    const response = await fetch(apiUrl, { next: { revalidate: 300 } });

    if (response.ok) {
      const data = await response.json();
      const matches = data.matches || [];

      matches.forEach((match: any) => {
        allMatches.push({
          id: match.url?.replace(/\/$/, "").split("/").pop() || match.url,
          homeTeam: match.home,
          awayTeam: match.away,
          competition: match.competition,
          utcDate: match.time,
          status: match.status,
        });
      });
    }
  }

  allMatches.sort((a, b) => new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime());

  return NextResponse.json({ matches: allMatches });
}