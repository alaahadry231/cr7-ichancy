import { sql } from "@/lib/db";

export async function getAllPackages(includeHidden = false) {
  if (includeHidden) {
    const result = await sql`
      SELECT p.*, 
        COALESCE(json_agg(pi.* ORDER BY pi.sort_order) FILTER (WHERE pi.id IS NOT NULL), '[]') as images
      FROM packages p
      LEFT JOIN package_images pi ON p.id = pi.package_id
      GROUP BY p.id
      ORDER BY p.created_at DESC
    `;
    return result;
  } else {
    const result = await sql`
      SELECT p.*, 
        COALESCE(json_agg(pi.* ORDER BY pi.sort_order) FILTER (WHERE pi.id IS NOT NULL), '[]') as images
      FROM packages p
      LEFT JOIN package_images pi ON p.id = pi.package_id
      WHERE p.status = 'published'
      GROUP BY p.id
      ORDER BY p.created_at DESC
    `;
    return result;
  }
}

export async function getPackageStats() {
  const result = await sql`
    SELECT 
      COUNT(*) as total,
      COUNT(*) FILTER (WHERE status = 'published') as published,
      COUNT(*) FILTER (WHERE status = 'hidden') as hidden
    FROM packages
  `;
  return result[0];
}

export async function getLatestPackages(limit: number = 3) {
  const result = await sql`
    SELECT p.*, COALESCE(json_agg(pi.* ORDER BY pi.sort_order) FILTER (WHERE pi.id IS NOT NULL), '[]') as images
    FROM packages p
    LEFT JOIN package_images pi ON p.id = pi.package_id
    WHERE p.status = 'published'
    GROUP BY p.id
    ORDER BY p.created_at DESC
    LIMIT ${limit}
  `;
  return result;
}