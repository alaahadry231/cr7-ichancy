import { sql } from "@/lib/db";

export async function getActiveNotifications(limit = 5) {
  const result = await sql`
    SELECT n.*, b.name as bot_name, b.telegram_url as bot_telegram_url
    FROM notifications n
    LEFT JOIN bots b ON n.bot_id = b.id
    WHERE n.is_active = true
    ORDER BY n.created_at DESC
    LIMIT ${limit}
  `;
  return result;
}

export async function getAllNotifications() {
  const result = await sql`
    SELECT n.*, b.name as bot_name 
    FROM notifications n
    LEFT JOIN bots b ON n.bot_id = b.id
    ORDER BY n.created_at DESC
  `;
  return result;
}