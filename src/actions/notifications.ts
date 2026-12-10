"use server";

import { sql } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const notificationSchema = z.object({
  title: z.string().min(2, "العنوان مطلوب"),
  message: z.string().min(3, "الرسالة مطلوبة"),
  bot_id: z.number().optional().nullable(),
  external_url: z.string().url("الرابط غير صالح").optional().nullable(),
});

export async function createNotification(formData: any) {
  const result = notificationSchema.safeParse(formData);
  if (!result.success) return { error: result.error.issues[0].message };

  const { title, message, bot_id, external_url } = result.data;

  try {
    await sql`
      INSERT INTO notifications (title, message, bot_id, external_url)
      VALUES (${title}, ${message}, ${bot_id || null}, ${external_url || null})
    `;
    revalidatePath("/admin/notifications");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("CREATE NOTIFICATION ERROR:", error);
    return { error: "حدث خطأ أثناء إضافة الإشعار." };
  }
}

export async function deleteNotification(id: number) {
  try {
    await sql`DELETE FROM notifications WHERE id = ${id}`;
    revalidatePath("/admin/notifications");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    return { error: "حدث خطأ أثناء حذف الإشعار." };
  }
}