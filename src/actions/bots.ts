"use server";

import { sql } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const botSchema = z.object({
  name: z.string().min(2, "اسم البوت مطلوب"),
  image_url: z.string().url("رابط الصورة غير صالح").or(z.literal("")),
  telegram_url: z.string().url("رابط التلغرام غير صالح"),
  description: z.string().optional(),
  category_ids: z.array(z.number()).min(1, "يجب اختيار تصنيف واحد على الأقل"),
  is_verified: z.boolean().default(false),
  status: z.enum(["published", "hidden"]).default("published"),
});

export async function createBot(formData: any) {
  const result = botSchema.safeParse(formData);
  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const { name, image_url, telegram_url, description, category_ids, is_verified, status } = result.data;

  try {
    const newBot = await sql`
      INSERT INTO bots (name, image_url, telegram_url, description, is_verified, status)
      VALUES (${name}, ${image_url || null}, ${telegram_url}, ${description || null}, ${is_verified}, ${status})
      RETURNING id
    `;
    const botId = newBot[0].id;

    for (const catId of category_ids) {
      await sql`
        INSERT INTO bot_categories (bot_id, category_id)
        VALUES (${botId}, ${catId})
      `;
    }

    revalidatePath("/admin/bots");
    revalidatePath("/bots");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("CREATE BOT ERROR:", error);
    return { error: "حدث خطأ أثناء حفظ البوت." };
  }
}

export async function updateBot(id: number, formData: any) {
  const result = botSchema.safeParse(formData);
  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const { name, image_url, telegram_url, description, category_ids, is_verified, status } = result.data;

  try {
    await sql`
      UPDATE bots 
      SET name = ${name}, 
          image_url = ${image_url || null}, 
          telegram_url = ${telegram_url}, 
          description = ${description || null},
          is_verified = ${is_verified}, 
          status = ${status},
          updated_at = NOW()
      WHERE id = ${id}
    `;

    await sql`DELETE FROM bot_categories WHERE bot_id = ${id}`;

    for (const catId of category_ids) {
      await sql`
        INSERT INTO bot_categories (bot_id, category_id)
        VALUES (${id}, ${catId})
      `;
    }

    revalidatePath("/admin/bots");
    revalidatePath("/bots");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("UPDATE BOT ERROR:", error);
    return { error: "حدث خطأ أثناء تعديل البوت." };
  }
}

export async function deleteBot(id: number) {
  try {
    await sql`DELETE FROM bots WHERE id = ${id}`;
    revalidatePath("/admin/bots");
    revalidatePath("/bots");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    return { error: "حدث خطأ أثناء حذف البوت." };
  }
}

// ✅ دالة جديدة: تثبيت / إلغاء تثبيت البوت
export async function toggleBotPin(id: number, isPinned: boolean) {
  try {
    await sql`
      UPDATE bots 
      SET is_pinned = ${isPinned}, updated_at = NOW()
      WHERE id = ${id}
    `;
    revalidatePath("/admin/bots");
    revalidatePath("/bots");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    return { error: "حدث خطأ أثناء تحديث حالة التثبيت." };
  }
}