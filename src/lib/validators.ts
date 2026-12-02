import { z } from "zod";

export const packageSchema = z.object({
  name: z.string().min(3, "اسم البكج يجب أن يكون 3 أحرف على الأقل"),
  rate: z.coerce.number().min(0, "الريت لا يمكن أن يكون سالباً"),
  code: z.string().min(1, "كود البكج مطلوب"),
  options_count: z.coerce.number().int().min(1, "عدد الخيارات يجب أن يكون 1 على الأقل"),
  image_urls: z.array(z.string().url("رابط الصورة غير صالح")).min(1, "يجب إضافة صورة واحدة على الأقل"),
  result_status: z.enum(["pending", "won", "lost"]).optional(),
});