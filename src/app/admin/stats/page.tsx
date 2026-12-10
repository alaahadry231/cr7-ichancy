export const instant = false;

import { BarChart3, Eye, Bot, Calendar } from "lucide-react";
import { sql } from "@/lib/db";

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

  // 2. إحصائيات نقرات البوتات
  const botClicks = await sql`
    SELECT b.name, COUNT(bc.id) as clicks
    FROM bots b
    LEFT JOIN bot_clicks bc ON b.id = bc.bot_id
    GROUP BY b.id, b.name
    ORDER BY clicks DESC
    LIMIT 10
  `;

  // 3. إحصائيات نقرات التحليل
  const analysisClicks = await sql`
    SELECT 
      match_id,
      home_team,
      away_team,
      COUNT(*) as clicks
    FROM analysis_clicks
    GROUP BY match_id, home_team, away_team
    ORDER BY clicks DESC
    LIMIT 10
  `;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">الإحصائيات</h1>
        <p className="text-gray-400">نظرة على أداء الموقع.</p>
      </div>

      {/* إحصائيات الزوار */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-400">إجمالي الزيارات</p>
            <Eye className="text-primary" size={20} />
          </div>
          <p className="text-3xl font-bold text-white">{totalVisits[0].count}</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-400">زيارات اليوم</p>
            <BarChart3 className="text-green-500" size={20} />
          </div>
          <p className="text-3xl font-bold text-white">{todayVisits[0].count}</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-400">زوار فريدون</p>
            <Eye className="text-blue-500" size={20} />
          </div>
          <p className="text-3xl font-bold text-white">{uniqueVisitors[0].count}</p>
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
              <div key={idx} className="flex items-center justify-between p-3 bg-background rounded-lg">
                <span className="text-white font-medium">{idx + 1}. {bot.name}</span>
                <span className="text-primary font-bold">{bot.clicks} نقرة</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* نقرات التحليل */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="text-primary" size={20} />
          <h2 className="text-xl font-bold text-white">أكثر المباريات تحليلاً</h2>
        </div>
        {analysisClicks.length === 0 ? (
          <p className="text-gray-500">لا توجد تحليلات بعد.</p>
        ) : (
          <div className="space-y-2">
            {analysisClicks.map((match: any, idx: number) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-background rounded-lg">
                <span className="text-white font-medium">{idx + 1}. {match.home_team} vs {match.away_team}</span>
                <span className="text-primary font-bold">{match.clicks} تحليل</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}