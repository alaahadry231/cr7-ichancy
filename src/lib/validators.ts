import { z } from "zod";

export const packageSchema = z.object({
  name: z.string().min(3, "اسم البكج يجب أن يكون 3 أحرف على الأقل"),
  rate: z.coerce.number().min(0, "الريت لا يمكن أن يكون سالباً"),
  code: z.string().min(1, "كود البكج مطلوب"),
  options_count: z.coerce.number().int().min(1, "عدد الخيارات يجب أن يكون 1 على الأقل"),
  image_urls: z.array(z.string().url("رابط الصورة غير صالح")).min(1, "يجب إضافة صورة واحدة على الأقل"),
  result_status: z.enum(["pending", "won", "lost"]).optional(),
});

export const botSchema = z.object({
  name: z.string().min(2, "اسم البوت مطلوب"),
  image_url: z.string().url("رابط الصورة غير صالح").or(z.literal("")),
  telegram_url: z.string().url("رابط التلغرام غير صالح"),
  description: z.string().optional(),
  category_ids: z.array(z.number()).min(1, "يجب اختيار تصنيف واحد على الأقل"),
  is_verified: z.boolean().default(false),
  status: z.enum(["published", "hidden"]).default("published"),
});