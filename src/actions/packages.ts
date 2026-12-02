"use server";

import { sql } from "@/lib/db";
import { packageSchema } from "@/lib/validators";
import { revalidatePath } from "next/cache";

export async function createPackage(formData: any) {
  // 1. التحقق من البيانات
  const result = packageSchema.safeParse(formData);
  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const { name, rate, code, options_count, image_urls } = result.data;

  try {
    // 2. إدخال البكج في قاعدة البيانات
    const newPackage = await sql`
      INSERT INTO packages (name, rate, code, options_count, status)
      VALUES (${name}, ${rate}, ${code}, ${options_count}, 'published')
      RETURNING id
    `;
    const packageId = newPackage[0].id;

    // 3. إدخال الصور المرتبطة بالبكج
    for (let i = 0; i < image_urls.length; i++) {
      await sql`
        INSERT INTO package_images (package_id, url, sort_order)
        VALUES (${packageId}, ${image_urls[i]}, ${i})
      `;
    }

    // 4. تحديث الصفحات
    revalidatePath("/admin/packages");
    revalidatePath("/packages");
    
    return { success: true };
  } catch (error) {
    console.error("CREATE PACKAGE ERROR:", error);
    return { error: "حدث خطأ أثناء حفظ البكج." };
  }
}

export async function updatePackage(id: number, formData: any) {
  const result = packageSchema.safeParse(formData);
  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const { name, rate, code, options_count, image_urls } = result.data;

  try {
    await sql`
      UPDATE packages 
      SET name = ${name}, 
          rate = ${rate}, 
          code = ${code}, 
          options_count = ${options_count},
          updated_at = NOW()
      WHERE id = ${id}
    `;

    // مسح الصور القديمة وإضافة الجديدة
    await sql`DELETE FROM package_images WHERE package_id = ${id}`;
    for (let i = 0; i < image_urls.length; i++) {
      await sql`
        INSERT INTO package_images (package_id, url, sort_order)
        VALUES (${id}, ${image_urls[i]}, ${i})
      `;
    }

    revalidatePath("/admin/packages");
    revalidatePath("/packages");
    return { success: true };
  } catch (error) {
    console.error("UPDATE PACKAGE ERROR:", error);
    return { error: "حدث خطأ أثناء تعديل البكج." };
  }
}

export async function deletePackage(id: number) {
  try {
    await sql`DELETE FROM packages WHERE id = ${id}`;
    revalidatePath("/admin/packages");
    revalidatePath("/packages");
    return { success: true };
  } catch (error) {
    return { error: "حدث خطأ أثناء حذف البكج." };
  }
}