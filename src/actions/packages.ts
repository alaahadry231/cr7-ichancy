"use server";

import { sql } from "@/lib/db";
import { packageSchema } from "@/lib/validators";
import { revalidatePath } from "next/cache";

function escapeHtml(value: unknown) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// دالة مساعدة لإرسال أو تعديل الرسالة في القناة
async function syncWithTelegram(pkg: any, action: "create" | "update_status") {
  const botToken = process.env.TELEGRAM_CHANNEL_BOT_TOKEN;
  const channelId = process.env.TELEGRAM_CHANNEL_ID;

  if (!botToken || !channelId) {
    console.warn("Telegram Channel Bot Token or Channel ID is missing");
    return;
  }

  const statusMap = {
    won: "🟢 رابح",
    lost: "🔴 خاسر",
    pending: "🟡 قيد الانتظار",
  };
  const statusText =
    statusMap[pkg.result_status as keyof typeof statusMap] || "🟡 قيد الانتظار";

  const lossReasonText =
    pkg.result_status === "lost" && pkg.loss_reason
      ? `\n📝 <b>سبب الخسارة:</b> ${escapeHtml(pkg.loss_reason)}`
      : "";

  const messageText = [
    `🏆 <b>${escapeHtml(pkg.name)}</b>`,
    `📊 الريت: ${escapeHtml(pkg.rate)}`,
    `🔢 عدد الخيارات: ${escapeHtml(pkg.options_count)}`,
    `🔑 الكود: <code>${escapeHtml(pkg.code)}</code>`,
    `📌 الحالة: ${statusText}${lossReasonText}`,
  ].join("\n");

  const inlineKeyboard = {
    inline_keyboard: [
      [{ text: "🖼️ عرض صور البكج", url: "https://cr7-ichancy.vercel.app/packages" }],
    ],
  };

  try {
    if (action === "create") {
      const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: channelId,
          text: messageText,
          parse_mode: "HTML",
          reply_markup: inlineKeyboard,
        }),
      });
      const data = await res.json();

      if (data.ok && data.result) {
        await sql`UPDATE packages SET telegram_message_id = ${data.result.message_id} WHERE id = ${pkg.id}`;
      } else {
        console.error("Telegram sendMessage failed:", {
          status: res.status,
          channelId,
          data,
        });
      }
    } else if (action === "update_status") {
      if (pkg.telegram_message_id) {
        const res = await fetch(`https://api.telegram.org/bot${botToken}/editMessageText`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: channelId,
            message_id: pkg.telegram_message_id,
            text: messageText,
            parse_mode: "HTML",
            reply_markup: inlineKeyboard,
          }),
        });
        const data = await res.json();
        if (!data.ok) {
          console.error("Telegram editMessageText failed:", {
            status: res.status,
            channelId,
            data,
          });
        }
      }
    }
  } catch (error) {
    console.error("Telegram Sync Error:", error);
  }
}

export async function createPackage(formData: any) {
  const result = packageSchema.safeParse(formData);
  if (!result.success) return { error: result.error.issues[0].message };

  const { name, rate, code, options_count, image_urls, result_status } = result.data;

  try {
    const newPackage = await sql`
      INSERT INTO packages (name, rate, code, options_count, status, result_status)
      VALUES (${name}, ${rate}, ${code}, ${options_count}, 'published', ${result_status || "pending"})
      RETURNING id
    `;
    const packageId = newPackage[0].id;

    for (let i = 0; i < image_urls.length; i++) {
      await sql`
        INSERT INTO package_images (package_id, url, sort_order)
        VALUES (${packageId}, ${image_urls[i]}, ${i})
      `;
    }

    const createdPkg = await sql`SELECT * FROM packages WHERE id = ${packageId}`;
    await syncWithTelegram(createdPkg[0], "create");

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
  if (!result.success) return { error: result.error.issues[0].message };

  const { name, rate, code, options_count, image_urls } = result.data;

  try {
    await sql`
      UPDATE packages 
      SET name = ${name}, rate = ${rate}, code = ${code}, 
          options_count = ${options_count}, updated_at = NOW()
      WHERE id = ${id}
    `;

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
    return { error: "حدث خطأ أثناء تعديل البكج." };
  }
}

export async function deletePackage(id: number) {
  try {
    const pkgToDelete = await sql`SELECT telegram_message_id FROM packages WHERE id = ${id}`;
    const messageId = pkgToDelete[0]?.telegram_message_id;

    if (messageId) {
      const botToken = process.env.TELEGRAM_CHANNEL_BOT_TOKEN;
      const channelId = process.env.TELEGRAM_CHANNEL_ID;

      if (botToken && channelId) {
        try {
          await fetch(`https://api.telegram.org/bot${botToken}/deleteMessage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chat_id: channelId, message_id: messageId }),
          });
        } catch (tgError) {
          console.error("Failed to delete message from Telegram:", tgError);
        }
      }
    }

    await sql`DELETE FROM packages WHERE id = ${id}`;

    revalidatePath("/admin/packages");
    revalidatePath("/packages");
    return { success: true };
  } catch (error) {
    console.error("DELETE PACKAGE ERROR:", error);
    return { error: "حدث خطأ أثناء حذف البكج." };
  }
}

export async function updatePackageStatus(
  id: number,
  status: "pending" | "won" | "lost",
  lossReason?: string
) {
  try {
    await sql`
      UPDATE packages 
      SET result_status = ${status},
          loss_reason = ${status === "lost" ? lossReason || null : null},
          updated_at = NOW()
      WHERE id = ${id}
    `;

    const updatedPkg = await sql`SELECT * FROM packages WHERE id = ${id}`;
    if (updatedPkg[0]) {
      await syncWithTelegram(updatedPkg[0], "update_status");
    }

    revalidatePath("/admin/packages");
    revalidatePath("/packages");
    return { success: true };
  } catch (error) {
    return { error: "حدث خطأ أثناء تحديث الحالة." };
  }
}
