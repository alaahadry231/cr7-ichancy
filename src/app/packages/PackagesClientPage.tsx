"use client";

import { useState } from "react";
import { CheckCircle2, Clock, Layers, Trophy, XCircle } from "lucide-react";
import PackageCard from "@/components/PackageCard";

type FilterTab = "pending" | "won" | "lost" | "all";

export default function PackagesClientPage({ initialPackages }: { initialPackages: any[] }) {
  const pendingPackages = initialPackages.filter((pkg) => pkg.result_status === "pending");
  const wonPackages = initialPackages.filter((pkg) => pkg.result_status === "won");
  const lostPackages = initialPackages.filter((pkg) => pkg.result_status === "lost");

  const [activeTab, setActiveTab] = useState<FilterTab>(
    pendingPackages.length > 0 ? "pending" : "all"
  );

  const tabs: {
    key: FilterTab;
    label: string;
    count: number;
    icon: typeof Clock;
    activeClass: string;
  }[] = [
    {
      key: "pending",
      label: "قيد الانتظار",
      count: pendingPackages.length,
      icon: Clock,
      activeClass: "border-primary bg-primary/15 text-primary shadow-[0_0_14px_rgba(56,189,248,0.2)]",
    },
    {
      key: "won",
      label: "بكجات رابحة",
      count: wonPackages.length,
      icon: CheckCircle2,
      activeClass: "border-emerald-400/70 bg-emerald-500/15 text-emerald-300",
    },
    {
      key: "lost",
      label: "بكجات خاسرة",
      count: lostPackages.length,
      icon: XCircle,
      activeClass: "border-rose-400/70 bg-rose-500/15 text-rose-300",
    },
    {
      key: "all",
      label: "الكل",
      count: initialPackages.length,
      icon: Layers,
      activeClass: "border-primary bg-primary text-[#08121b]",
    },
  ];

  const displayedPackages =
    activeTab === "pending"
      ? pendingPackages
      : activeTab === "won"
      ? wonPackages
      : activeTab === "lost"
      ? lostPackages
      : initialPackages;

  const emptyMessage =
    activeTab === "pending"
      ? "لا توجد بكجات قيد الانتظار حالياً."
      : activeTab === "won"
      ? "لا توجد بكجات رابحة حالياً."
      : activeTab === "lost"
      ? "لا توجد بكجات خاسرة حالياً."
      : "لا توجد بكجات منشورة حالياً.";

  return (
    <div className="container mx-auto px-4 py-8 md:py-12" dir="rtl">
      <div className="mb-6 flex items-center gap-3">
        <Trophy className="text-primary" size={32} />
        <h1 className="font-cairo text-2xl font-bold text-white md:text-3xl">
          البكجات الرياضية
        </h1>
      </div>

      {/* أزرار التصنيفات جنب بعض */}
      <div className="mb-8 flex flex-wrap items-center gap-2.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-all ${
                isActive
                  ? tab.activeClass
                  : "border-border bg-surface text-silver hover:border-primary/40 hover:bg-card hover:text-white"
              }`}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  isActive && tab.key === "all"
                    ? "bg-[#08121b]/20 text-[#08121b]"
                    : "bg-background/70 text-silver"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* عرض البكجات حسب التصنيف المختار */}
      {displayedPackages.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center text-sm text-silver">
          {emptyMessage}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
          {displayedPackages.map((pkg: any) => (
            <PackageCard key={pkg.id} pkg={pkg} />
          ))}
        </div>
      )}
    </div>
  );
}
