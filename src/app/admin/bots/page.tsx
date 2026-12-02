export const instant = false;

import DeleteBotButton from "@/components/admin/DeleteBotButton";
import Link from "next/link";
import { Plus, Bot as BotIcon } from "lucide-react";
import { getAllBots } from "@/lib/queries/bots";

export default async function AdminBotsPage() {
  const bots = await getAllBots(true);

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">إدارة البوتات</h1>
          <p className="text-gray-400">إضافة، تعديل، وحذف البوتات المعتمدة.</p>
        </div>
        <Link
          href="/admin/bots/new"
          className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg transition-colors"
        >
          <Plus size={20} />
          إضافة بوت جديد
        </Link>
      </div>

      {bots.length === 0 ? (
        <div className="bg-card border border-border rounded-xl p-12 text-center flex flex-col items-center">
          <BotIcon size={48} className="text-gray-600 mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">لا توجد بوتات حالياً</h2>
          <p className="text-gray-400 mb-6">اضغط على "إضافة بوت جديد" لتبدأ.</p>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-right">
            <thead className="bg-background/50 border-b border-border">
              <tr>
                <th className="p-4 text-gray-400 font-medium">اسم البوت</th>
                <th className="p-4 text-gray-400 font-medium">التصنيفات</th>
                <th className="p-4 text-gray-400 font-medium">الحالة</th>
                <th className="p-4 text-gray-400 font-medium">الاعتماد</th>
                <th className="p-4 text-gray-400 font-medium">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {bots.map((bot: any) => (
                <tr key={bot.id} className="border-b border-border last:border-0 hover:bg-background/30">
                  <td className="p-4 text-white flex items-center gap-3">
                    {bot.image_url ? (
                      <img src={bot.image_url} alt={bot.name} className="w-10 h-10 rounded-full object-cover border border-border" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-background border border-border flex items-center justify-center text-gray-500">
                        <BotIcon size={20} />
                      </div>
                    )}
                    {bot.name}
                  </td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-1">
                      {bot.categories.map((cat: any) => (
                        <span key={cat.id} className="bg-primary/10 text-primary px-2 py-1 rounded text-xs">
                          {cat.name}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                      bot.status === 'published' 
                        ? 'bg-green-500/10 text-green-500' 
                        : 'bg-gray-500/10 text-gray-500'
                    }`}>
                      {bot.status === 'published' ? 'منشور' : 'مخفي'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                      bot.is_verified 
                        ? 'bg-green-500/10 text-green-500' 
                        : 'bg-red-500/10 text-red-500'
                    }`}>
                      {bot.is_verified ? 'موثوق' : 'غير موثوق'}
                    </span>
                  </td>
                  <td className="p-4 flex items-center gap-3">
  <Link href={`/admin/bots/${bot.id}/edit`} className="text-primary hover:text-primary-hover transition-colors font-medium">
    تعديل
  </Link>
  <DeleteBotButton botId={bot.id} />
</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}