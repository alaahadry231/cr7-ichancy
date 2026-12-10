import { sql } from "@/lib/db";

export async function getAllBots(includeHidden = false) {
  const whereClause = includeHidden ? sql`` : sql`WHERE b.status = 'published'`;
  
  const result = await sql`
    SELECT b.*, 
      COALESCE(json_agg(c.*) FILTER (WHERE c.id IS NOT NULL), '[]') as categories
    FROM bots b
    LEFT JOIN bot_categories bc ON b.id = bc.bot_id
    LEFT JOIN categories c ON bc.category_id = c.id
    ${whereClause}
    GROUP BY b.id
    ORDER BY b.is_pinned DESC, b.created_at DESC
  `;
  return result;
}

export async function getBotStats() {
  const result = await sql`
    SELECT 
      COUNT(*) as total,
      COUNT(*) FILTER (WHERE is_verified = true) as verified,
      COUNT(*) FILTER (WHERE status = 'hidden') as hidden
    FROM bots
  `;
  return result[0];
}

export async function getLatestBots(limit: number = 3) {
  const result = await sql`
    SELECT b.*, COALESCE(json_agg(c.*) FILTER (WHERE c.id IS NOT NULL), '[]') as categories
    FROM bots b
    LEFT JOIN bot_categories bc ON b.id = bc.bot_id
    LEFT JOIN categories c ON bc.category_id = c.id
    WHERE b.status = 'published'
    GROUP BY b.id
    ORDER BY b.is_pinned DESC, b.created_at DESC
    LIMIT ${limit}
  `;
  return result;
}

// ✅ دالة جديدة: البوتات المثبتة فقط
export async function getPinnedBots(limit: number = 3) {
  const result = await sql`
    SELECT b.*, 
      COALESCE(json_agg(c.*) FILTER (WHERE c.id IS NOT NULL), '[]') as categories
    FROM bots b
    LEFT JOIN bot_categories bc ON b.id = bc.bot_id
    LEFT JOIN categories c ON bc.category_id = c.id
    WHERE b.is_pinned = true AND b.status = 'published'
    GROUP BY b.id
    ORDER BY b.updated_at DESC
    LIMIT ${limit}
  `;
  return result;
}