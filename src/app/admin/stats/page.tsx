export const instant = false;

import {
  BarChart3,
  Eye,
  Bot,
  Calendar,
  Smartphone,
  Monitor,
  FileText,
  Download,
} from "lucide-react";
import { sql } from "@/lib/db";

type DailyMatchRow = {
  day: string | Date;
  match_id: string | number;
  home_team: string;
  away_team: string;
  clicks: string | number;
};

async function getDailyAnalysisClicks(): Promise<{
  rows: DailyMatchRow[];
  groupedByDay: boolean;
}> {
  try {
    const rows = (await sql`
      SELECT
        clicked_at::date AS day,
        match_id,
        home_team,
        away_team,
        COUNT(*) AS clicks
      FROM analysis_clicks
      WHERE clicked_at >= CURRENT_DATE - INTERVAL '14 days'
      GROUP BY clicked_at::date, match_id, home_team, away_team
      ORDER BY day DESC, clicks DESC
    `) as DailyMatchRow[];
    return { rows, groupedByDay: true };
  } catch {
    try {
      const rows = (await sql`
        SELECT
          created_at::date AS day,
          match_id,
          home_team,
          away_team,
          COUNT(*) AS clicks
        FROM analysis_clicks
        WHERE created_at >= CURRENT_DATE - INTERVAL '14 days'
        GROUP BY created_at::date, match_id, home_team, away_team
        ORDER BY day DESC, clicks DESC
      `) as DailyMatchRow[];
      return { rows, groupedByDay: true };
    } catch {
      const rows = (await sql`
        SELECT
          CURRENT_DATE AS day,
          match_id,
          home_team,
          away_team,
          COUNT(*) AS clicks
        FROM analysis_clicks
        GROUP BY match_id, home_team, away_team
        ORDER BY clicks DESC
        LIMIT 10
      `) as DailyMatchRow[];
      return { rows, groupedByDay: false };
    }
  }
}

async function getAppStats() {
  try {
    const rows = await sql`
      SELECT
        COUNT(DISTINCT COALESCE(NULLIF(device_id, ''), ip)) FILTER (WHERE source = 'app') AS unique_app_users,
        COUNT(*) FILTER (WHERE source = 'app') AS app_visits,
        COUNT(*) FILTER (WHERE source = 'web' OR source IS NULL) AS web_visits
      FROM site_visits
    `;
    return {
      uniqueAppUsers: Number(rows[0]?.unique_app_users || 0),
      appVisits: Number(rows[0]?.app_visits || 0),
      webVisits: Number(rows[0]?.web_visits || 0),
    };
  } catch {
    return { uniqueAppUsers: 0, appVisits: 0, webVisits: 0 };
  }
}

function toDateKey(value: string | Date): string {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  return String(value).slice(0, 10);
}

function formatDayLabel(dateKey: string): string {
  const now = new Date();
  const todayKey = now.toISOString().slice(0, 10);
  const yesterday = new Date(now);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const yesterdayKey = yesterday.toISOString().slice(0, 10);

  const parsed = new Date(`${dateKey}T00:00:00Z`);
  const formatted = Number.isNaN(parsed.getTime())
    ? dateKey
    : parsed.toLocaleDateString("ar-EG", {
        weekday: "long",
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      });

  if (dateKey === todayKey) return `اليوم — ${formatted}`;
  if (dateKey === yesterdayKey) return `أمس — ${formatted}`;
  return formatted;
}

function getPageLabel(path: string): string {
  const clean = path.split("?")[0] || "/";
  const labels: Record<string, string> = {
    "/": "الرئيسية",
    "/matches": "مباريات اليوم",
    "/matches/tomorrow": "مباريات الغد",
    "/matches/*/analysis": "تحليل المباريات",
    "/packages": "البكجات الرياضية",
    "/packages/*": "تفاصيل البكجات",
    "/our-packages": "بكجاتنا",
    "/wheel": "عجلة الجوائز",
    "/bots": "البوتات",
    "/weekly-challenge": "تحدي التوقعات",
    "/about": "من نحن",
  };

  if (labels[clean]) return labels[clean];
  if (clean.startsWith("/matches/") && clean.endsWith("/analysis")) {
    return "تحليل المباريات";
  }
  if (clean.startsWith("/packages/")) {
    return "تفاصيل البكجات";
  }
  return clean;
}

export default async function StatsPage() {
  // 1. إحصائيات الزوار
  const totalVisits = await sql`SELECT COUNT(*) as count FROM site_visits`;
  const todayVisits = await sql`
    SELECT COUNT(*) as count FROM site_visits 
    WHERE visited_at::date = CURRENT_DATE
  `;
  const uniqueVisitors = await sql`
    SELECT COUNT(DISTINCT ip) as count FROM site_visits 
    WHERE ip IS NOT NULL
  `;

  // 2. إحصائيات التطبيق مقابل الموقع
  const appStats = await getAppStats();
  const totalSourceVisits = appStats.appVisits + appStats.webVisits;
  const appPercent =
    totalSourceVisits > 0 ? Math.round((appStats.appVisits / totalSourceVisits) * 100) : 0;

  // 3. إحصائيات الأجهزة (موبايل مقابل كمبيوتر)
  const deviceStats = await sql`
    SELECT
      COUNT(*) FILTER (WHERE user_agent ~* 'mobile|android|iphone|ipad|ipod') AS mobile_visits,
      COUNT(*) FILTER (WHERE user_agent IS NOT NULL AND user_agent !~* 'mobile|android|iphone|ipad|ipod') AS desktop_visits
    FROM site_visits
  `;
  const mobileVisits = Number(deviceStats[0]?.mobile_visits || 0);
  const desktopVisits = Number(deviceStats[0]?.desktop_visits || 0);
  const totalDeviceVisits = mobileVisits + desktopVisits;
  const mobilePercent =
    totalDeviceVisits > 0 ? Math.round((mobileVisits / totalDeviceVisits) * 100) : 0;
  const desktopPercent = totalDeviceVisits > 0 ? 100 - mobilePercent : 0;

  // 4. أكثر صفحات المستخدمين زيارة (بدون صفحات الأدمن)
  const topPages = await sql`
    SELECT
      CASE
        WHEN COALESCE(NULLIF(split_part(page, '?', 1), ''), '/') ~ '^/matches/[^/]+/analysis$' THEN '/matches/*/analysis'
        WHEN COALESCE(NULLIF(split_part(page, '?', 1), ''), '/') ~ '^/packages/[^/]+$' THEN '/packages/*'
        ELSE COALESCE(NULLIF(split_part(page, '?', 1), ''), '/')
      END AS page_group,
      COUNT(*) AS visits
    FROM site_visits
    WHERE COALESCE(page, '/') NOT LIKE '/admin%'
      AND COALESCE(page, '/') NOT LIKE '/login%'
      AND COALESCE(page, '/') NOT LIKE '/api%'
    GROUP BY page_group
    ORDER BY visits DESC
    LIMIT 10
  `;

  // 5. إحصائيات نقرات البوتات
  const botClicks = await sql`
    SELECT b.name, COUNT(bc.id) as clicks
    FROM bots b
    LEFT JOIN bot_clicks bc ON b.id = bc.bot_id
    GROUP BY b.id, b.name
    ORDER BY clicks DESC
    LIMIT 10
  `;

  // 6. إحصائيات نقرات التحليل (يوم بيوم)
  const { rows: analysisClicks, groupedByDay } = await getDailyAnalysisClicks();

  const groupedAnalysis = analysisClicks.reduce<
    Array<{ dateKey: string; matches: DailyMatchRow[]; totalClicks: number }>
  >((acc, row) => {
    const dateKey = groupedByDay ? toDateKey(row.day) : "all";
    let group = acc.find((g) => g.dateKey === dateKey);
    if (!group) {
      group = { dateKey, matches: [], totalClicks: 0 };
      acc.push(group);
    }
    group.matches.push(row);
    group.totalClicks += Number(row.clicks || 0);
    return acc;
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">الإحصائيات</h1>
        <p className="text-gray-400">نظرة على أداء الموقع والتطبيق.</p>
      </div>

      {/* إحصائيات الزوار */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-400">إجمالي الزيارات</p>
            <Eye className="text-primary" size={20} />
          </div>
          <p className="text-3xl font-bold text-white">{totalVisits[0]?.count ?? 0}</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-400">زيارات اليوم</p>
            <BarChart3 className="text-green-500" size={20} />
          </div>
          <p className="text-3xl font-bold text-white">{todayVisits[0]?.count ?? 0}</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-400">زوار فريدون</p>
            <Eye className="text-blue-500" size={20} />
          </div>
          <p className="text-3xl font-bold text-white">{uniqueVisitors[0]?.count ?? 0}</p>
        </div>

        <div className="bg-card border border-amber-400/40 rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-amber-300">مستخدمو التطبيق</p>
            <Download className="text-amber-400" size={20} />
          </div>
          <p className="text-3xl font-bold text-white">{appStats.uniqueAppUsers}</p>
          <p className="text-xs text-gray-400 mt-1">
            {appStats.appVisits} فتح للتطبيق ({appPercent}%)
          </p>
        </div>
      </div>

      {/* الأجهزة المستخدمة + أكثر الصفحات زيارة */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Smartphone className="text-primary" size={20} />
            <h2 className="text-xl font-bold text-white">الأجهزة المستخدمة</h2>
          </div>

          {totalDeviceVisits === 0 ? (
            <p className="text-gray-500">لا توجد بيانات أجهزة بعد.</p>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-background rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-white font-medium">
                    <Smartphone size={16} className="text-primary" />
                    موبايل / تابلت
                  </span>
                  <span className="text-primary font-bold">
                    {mobileVisits} زيارة ({mobilePercent}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-card rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full"
                    style={{ width: `${mobilePercent}%` }}
                  />
                </div>
              </div>

              <div className="p-4 bg-background rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-white font-medium">
                    <Monitor size={16} className="text-blue-400" />
                    كمبيوتر
                  </span>
                  <span className="text-blue-400 font-bold">
                    {desktopVisits} زيارة ({desktopPercent}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-card rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full"
                    style={{ width: `${desktopPercent}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="text-primary" size={20} />
            <h2 className="text-xl font-bold text-white">أكثر الصفحات زيارة</h2>
          </div>

          {topPages.length === 0 ? (
            <p className="text-gray-500">لا توجد زيارات صفحات بعد.</p>
          ) : (
            <div className="space-y-2">
              {topPages.map((row: any, idx: number) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 bg-background rounded-lg gap-3"
                >
                  <span className="text-white font-medium truncate">
                    {idx + 1}. {getPageLabel(row.page_group)}
                  </span>
                  <span className="text-primary font-bold shrink-0">
                    {row.visits} زيارة
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* نقرات البوتات */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Bot className="text-primary" size={20} />
          <h2 className="text-xl font-bold text-white">أكثر البوتات نقراً</h2>
        </div>
        {botClicks.length === 0 ? (
          <p className="text-gray-500">لا توجد نقرات بعد.</p>
        ) : (
          <div className="space-y-2">
            {botClicks.map((bot: any, idx: number) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 bg-background rounded-lg"
              >
                <span className="text-white font-medium">
                  {idx + 1}. {bot.name}
                </span>
                <span className="text-primary font-bold">{bot.clicks} نقرة</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* نقرات التحليل اليومية */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Calendar className="text-primary" size={20} />
            <h2 className="text-xl font-bold text-white">
              أكثر المباريات تحليلاً (يوم بيوم)
            </h2>
          </div>
          {groupedByDay && (
            <span className="text-xs text-gray-400">آخر 14 يوم</span>
          )}
        </div>

        {groupedAnalysis.length === 0 ? (
          <p className="text-gray-500">لا توجد تحليلات بعد.</p>
        ) : (
          <div className="space-y-6">
            {groupedAnalysis.map((group) => (
              <div
                key={group.dateKey}
                className="border border-border/60 rounded-xl p-4 bg-background/40 space-y-3"
              >
                <div className="flex items-center justify-between border-b border-border/50 pb-2">
                  <h3 className="text-sm md:text-base font-bold text-white">
                    {groupedByDay ? formatDayLabel(group.dateKey) : "كل الفترات"}
                  </h3>
                  <span className="text-xs font-semibold text-primary bg-primary/10 px-2.5 py-1 rounded-full">
                    إجمالي اليوم: {group.totalClicks} تحليل
                  </span>
                </div>

                <div className="space-y-2">
                  {group.matches.map((match, idx) => (
                    <div
                      key={`${group.dateKey}-${match.match_id}-${idx}`}
                      className="flex items-center justify-between p-3 bg-background rounded-lg"
                    >
                      <span className="text-white font-medium">
                        {idx + 1}. {match.home_team} vs {match.away_team}
                      </span>
                      <span className="text-primary font-bold">
                        {match.clicks} تحليل
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}