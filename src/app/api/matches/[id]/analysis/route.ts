import { NextResponse } from "next/server";
import { predictMatch, Match } from "@/lib/prediction";

// SportScore API base URL
const SPORTSCORE_BASE = "https://sportscore.com/api/widget";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // 1. التحقق من صحة المعرف
  if (!id || id.trim() === "") {
    return NextResponse.json(
      { success: false, error: "invalid_id", message: "معرف المباراة غير صالح." },
      { status: 400 }
    );
  }

  try {
    // 2. جلب تفاصيل المباراة من SportScore
    // ملاحظة: هذا الاستدعاء مبني على فهمنا للتوثيق، لكننا لم نتمكن من تأكيده 100%.
    // قد تحتاج إلى تعديله إذا تغيرت واجهة SportScore.
    const matchRes = await fetch(
      `${SPORTSCORE_BASE}/match/?sport=football&id=${id}`,
      { next: { revalidate: 300 } }
    );

    if (!matchRes.ok) {
      // إذا فشل الطلب، قد يكون السبب أن الـ endpoint يتطلب slug بدلاً من id، أو أن المعرف غير صحيح.
      return NextResponse.json(
        {
          success: false,
          error: "match_detail_unavailable",
          message: "تعذر جلب تفاصيل المباراة من المصدر. قد يكون المعرف غير صحيح أو أن المصدر غير متاح حالياً.",
        },
        { status: 404 }
      );
    }

    const matchData = await matchRes.json();
    
    // 3. استخراج بيانات المباراة (بافتراض أن الاستجابة تحتوي على كائن المباراة)
    // الحقول المتوقعة بناءً على تجاربنا السابقة: home_slug, away_slug, home, away, competition, time
    const match = matchData.match || matchData; // نحاول الوصول للكائن مباشرة أو داخل حقل match

    if (!match || !match.home_slug || !match.away_slug) {
      return NextResponse.json(
        { success: false, error: "invalid_match_data", message: "بيانات المباراة غير مكتملة (لا يوجد home_slug أو away_slug)." },
        { status: 400 }
      );
    }

    const homeSlug = match.home_slug;
    const awaySlug = match.away_slug;

    // 4. جلب مباريات كل فريق من SportScore
    const [homeRes, awayRes] = await Promise.all([
      fetch(`${SPORTSCORE_BASE}/team/?sport=football&slug=${homeSlug}&limit=10`, {
        next: { revalidate: 300 },
      }),
      fetch(`${SPORTSCORE_BASE}/team/?sport=football&slug=${awaySlug}&limit=10`, {
        next: { revalidate: 300 },
      }),
    ]);

    if (!homeRes.ok || !awayRes.ok) {
      return NextResponse.json(
        { success: false, error: "team_data_unavailable", message: "تعذر جلب بيانات أحد الفريقين أو كلاهما." },
        { status: 503 }
      );
    }

    const homeData = await homeRes.json();
    const awayData = await awayRes.json();

    // 5. استدعاء محرك التوقعات
    // نمرر المباريات الخام، ومحرك التوقعات سيقوم بالفلترة والترتيب بنفسه.
    const predictionResult = predictMatch(
      (homeData.matches || []) as Match[],
      (awayData.matches || []) as Match[],
      homeSlug,
      awaySlug
    );

    // 6. إعادة الاستجابة
    return NextResponse.json({
      success: true,
      match: {
        id: id,
        homeTeam: match.home,
        awayTeam: match.away,
        homeSlug,
        awaySlug,
        competition: match.competition,
        time: match.time,
      },
      prediction: predictionResult,
    });

  } catch (error: any) {
    console.error("ANALYSIS API ERROR:", error);
    return NextResponse.json(
      { success: false, error: "internal_error", message: "حدث خطأ غير متوقع أثناء معالجة الطلب." },
      { status: 500 }
    );
  }
}