"use client";

import { useState } from "react";
import { Bot } from "lucide-react";
import BotCard from "@/components/BotCard";

export default function BotsClientPage({ initialBots }: { initialBots: any[] }) {
  // حالة التبويب النشط (الافتراضي هو الليرة)
  const [activeTab, setActiveTab] = useState<"lira" | "dollar" | "bonus">("lira");

  // فلترة البوتات حسب التبويب النشط
  const filteredBots = initialBots.filter((bot: any) =>
    bot.categories.some((cat: any) => cat.slug === activeTab)
  );

  const tabs = [
    { id: "lira", label: "بوتات الليرة" },
    { id: "dollar", label: "بوتات الدولار" },
    { id: "bonus", label: "بوتات البونصات" },
  ];

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex items-center gap-3 mb-8">
        <Bot className="text-primary" size={32} />
        <h1 className="text-3xl font-bold">البوتات المعتمدة</h1>
      </div>

      {/* التبويبات */}
      <div className="flex flex-wrap gap-2 mb-8 border-b border-border pb-4">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as "lira" | "dollar" | "bonus")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === tab.id
                ? "bg-primary text-white"
                : "bg-card text-gray-400 hover:text-white border border-border hover:border-primary/50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* عرض البوتات */}
      {filteredBots.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <Bot size={64} className="mx-auto mb-4 opacity-50" />
          <p className="text-xl">لا توجد بوتات في هذا التصنيف حالياً.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBots.map((bot: any) => (
            <BotCard key={bot.id} bot={bot} />
          ))}
        </div>
      )}
    </div>
  );
}