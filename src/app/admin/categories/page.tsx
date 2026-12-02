export const instant = false;

import { Tags, Bot, ShieldCheck, ShieldAlert } from "lucide-react";
import { getAllBots } from "@/lib/queries/bots";

export default async function AdminCategoriesPage() {
  // جلب كل البوتات عشان نعرضها تحت كل تصنيف
  const bots = await getAllBots(true);

  // تجميع البوتات حسب التصنيف
  const categories = [
    { id: 1, name: "الليرة", slug: "lira" },
    { id: 2, name: "الدولار", slug: "dollar" },
    { id: 3, name: "البونصات", slug: "bonus" },
  ];

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-8">
        <Tags className="text-primary" size={32} />
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">إدارة التصنيفات</h1>
          <p className="text-gray-400">عرض البوتات المتواجدة في كل تصنيف.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {categories.map((cat) => {
          // فلترة البوتات اللي تنتمي لهذا التصنيف
          const botsInCategory = bots.filter((bot: any) =>
            bot.categories.some((c: any) => c.slug === cat.slug)
          );

          return (
            <div key={cat.id} className="bg-card border border-border rounded-xl p-6 h-full">
              <div className="flex items-center justify-between mb-4 border-b border-border pb-3">
                <h2 className="text-xl font-bold text-white">{cat.name}</h2>
                <span className="bg-primary/20 text-primary px-3 py-1 rounded-full text-sm font-bold">
                  {botsInCategory.length} بوت
                </span>
              </div>

              {botsInCategory.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-4">لا توجد بوتات في هذا التصنيف.</p>
              ) : (
                <ul className="space-y-3">
                  {botsInCategory.map((bot: any) => (
                    <li key={bot.id} className="flex items-center gap-3 bg-background p-2 rounded-lg border border-border">
                      {bot.image_url ? (
                        <img src={bot.image_url} alt={bot.name} className="w-8 h-8 rounded-full object-cover" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-card flex items-center justify-center text-gray-400">
                          <Bot size={16} />
                        </div>
                      )}
                      <span className="text-white text-sm flex-grow">{bot.name}</span>
                      {bot.is_verified ? (
                        <ShieldCheck size={16} className="text-green-500" />
                      ) : (
                        <ShieldAlert size={16} className="text-gray-500" />
                      )}
                      {bot.status === 'hidden' && (
                         <span className="text-xs text-red-500 bg-red-500/10 px-2 py-0.5 rounded">مخفي</span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}