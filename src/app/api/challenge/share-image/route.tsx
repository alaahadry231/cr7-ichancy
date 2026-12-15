import { ImageResponse } from "next/og";
import { sql } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const matchId = Number(searchParams.get("matchId"));
    if (!matchId) {
      return new Response("Missing matchId", { status: 400 });
    }

    const matches = await sql`
      SELECT * FROM challenge_matches WHERE id = ${matchId}::int LIMIT 1
    `;
    if (matches.length === 0) {
      return new Response("Match not found", { status: 404 });
    }

    const m = matches[0];
    const kickoffStr = new Date(m.match_time).toLocaleString("ar-EG", {
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    // تحميل خط عربي متوافق مع Satori
    let fontData: ArrayBuffer | null = null;
    try {
      const fontRes = await fetch(
        "https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/cairo/static/Cairo-Bold.ttf"
      );
      if (fontRes.ok) {
        fontData = await fontRes.arrayBuffer();
      }
    } catch {
      fontData = null;
    }

    return new ImageResponse(
      (
        <div
          style={{
            width: "1200px",
            height: "630px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            background: "linear-gradient(135deg, #080d1c 0%, #0f1b38 50%, #080d1c 100%)",
            padding: "40px 60px",
            color: "#ffffff",
            fontFamily: fontData ? "Cairo" : "sans-serif",
            border: "4px solid #2563eb",
          }}
        >
          {/* Header Badge */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(37, 99, 235, 0.22)",
              border: "2px solid rgba(59, 130, 246, 0.6)",
              borderRadius: "999px",
              padding: "10px 32px",
              fontSize: "24px",
              color: "#60a5fa",
              fontWeight: 700,
            }}
          >
            CR7 ICHANCY • تحدي التوقعات اليومي
          </div>

          {/* Competition & Time */}
          <div
            style={{
              display: "flex",
              fontSize: "24px",
              color: "#9ca3af",
            }}
          >
            {`${m.competition || "مباراة التحدي"}  •  ${kickoffStr}`}
          </div>

          {/* Teams Row */}
          <div
            style={{
              display: "flex",
              width: "100%",
              alignItems: "center",
              justifyContent: "space-around",
            }}
          >
            {/* Home Team */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                width: "360px",
                gap: "16px",
              }}
            >
              {m.home_logo ? (
                <img
                  src={m.home_logo}
                  width={120}
                  height={120}
                  style={{ objectFit: "contain" }}
                />
              ) : (
                <div
                  style={{
                    width: "120px",
                    height: "120px",
                    borderRadius: "60px",
                    background: "rgba(37, 99, 235, 0.2)",
                    border: "3px solid #3b82f6",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "42px",
                  }}
                >
                  ⚽
                </div>
              )}
              <div style={{ fontSize: "34px", fontWeight: 700, textAlign: "center" }}>
                {m.home_team}
              </div>
            </div>

            {/* VS */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(37, 99, 235, 0.2)",
                border: "2px solid rgba(59, 130, 246, 0.5)",
                borderRadius: "20px",
                padding: "16px 34px",
                fontSize: "34px",
                fontWeight: 700,
                color: "#ffffff",
              }}
            >
              VS
            </div>

            {/* Away Team */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                width: "360px",
                gap: "16px",
              }}
            >
              {m.away_logo ? (
                <img
                  src={m.away_logo}
                  width={120}
                  height={120}
                  style={{ objectFit: "contain" }}
                />
              ) : (
                <div
                  style={{
                    width: "120px",
                    height: "120px",
                    borderRadius: "60px",
                    background: "rgba(37, 99, 235, 0.2)",
                    border: "3px solid #3b82f6",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "42px",
                  }}
                >
                  ⚽
                </div>
              )}
              <div style={{ fontSize: "34px", fontWeight: 700, textAlign: "center" }}>
                {m.away_team}
              </div>
            </div>
          </div>

          {/* Bottom Rules Bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "100%",
              background: "rgba(15, 23, 42, 0.85)",
              border: "1px solid rgba(59, 130, 246, 0.35)",
              borderRadius: "16px",
              padding: "14px 24px",
              fontSize: "22px",
              color: "#93c5fd",
            }}
          >
            5 نقاط للنتيجة بالضبط  •  نقطتان للفائز أو التعادل  •  يُغلق قبل المباراة بـ 15 دقيقة
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
        ...(fontData
          ? {
              fonts: [
                {
                  name: "Cairo",
                  data: fontData,
                  style: "normal",
                  weight: 700,
                },
              ],
            }
          : {}),
      }
    );
  } catch (error: any) {
    return new Response(error?.message || "Failed to generate image", { status: 500 });
  }
}
