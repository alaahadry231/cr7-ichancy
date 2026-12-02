export const instant = false;

import { Bot } from "lucide-react";
import { getAllBots } from "@/lib/queries/bots";
import BotCard from "@/components/BotCard";

export default async function BotsPage() {
  const bots = await getAllBots(false);

  const liraBots = bots.filter((bot: any) => 
    bot.categories.some((cat: any) => cat.slug === "lira")
  );
  const dollarBots = bots.filter((bot: any) => 
    bot.categories.some((cat: any) => cat.slug === "dollar")
  );
  const bonusBots = bots.filter((bot: any) => 
    bot.categories.some((cat: any) => cat.slug === "bonus")
  );

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex items-center gap-3 mb-8">
        <Bot className="text-primary" size={32} />
        <h1 className="text-3xl font-bold">البوتات المعتمدة</h1>
      </div>

      <div className="space-y-12">
        {/* قسم الليرة */}
        <section>
          <h2 className="text-2xl font-bold mb-6 text-white border-r-4 border-primary pr-3">
            بوتات الليرة
          </h2>
          {liraBots.length === 0 ? (
            <p className="text-gray-500">لا توجد بوتات في هذا التصنيف حالياً.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {liraBots.map((bot: any) => <BotCard key={bot.id} bot={bot} />)}
            </div>
          )}
        </section>

        {/* قسم الدولار */}
        <section>
          <h2 className="text-2xl font-bold mb-6 text-white border-r-4 border-primary pr-3">
            بوتات الدولار
          </h2>
          {dollarBots.length === 0 ? (
            <p className="text-gray-500">لا توجد بوتات في هذا التصنيف حالياً.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {dollarBots.map((bot: any) => <BotCard key={bot.id} bot={bot} />)}
            </div>
          )}
        </section>

        {/* قسم البونصات */}
        <section>
          <h2 className="text-2xl font-bold mb-6 text-white border-r-4 border-primary pr-3">
            بوتات البونصات
          </h2>
          {bonusBots.length === 0 ? (
            <p className="text-gray-500">لا توجد بوتات في هذا التصنيف حالياً.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {bonusBots.map((bot: any) => <BotCard key={bot.id} bot={bot} />)}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}