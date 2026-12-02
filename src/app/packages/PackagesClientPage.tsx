"use client";

import { useState } from "react";
import { Trophy } from "lucide-react";
import PackageCard from "@/components/PackageCard";

export default function PackagesClientPage({ initialPackages }: { initialPackages: any[] }) {
  // خليك على التصنيف الافتراضي "قيد الانتظار"
  const [activeTab, setActiveTab] = useState<"won" | "lost" | "pending">("pending");

  const filteredPackages = initialPackages.filter(pkg => {
    return pkg.result_status === activeTab;
  });

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex items-center gap-3 mb-8">
        <Trophy className="text-primary" size={32} />
        <h1 className="text-3xl font-bold">البكجات الرياضية</h1>
      </div>

      {/* التبويبات الثلاثة */}
      <div className="flex flex-wrap gap-2 mb-8 border-b border-border pb-4">
        {[
          { id: "pending", label: "قيد الانتظار" },
          { id: "won", label: "رابح" },
          { id: "lost", label: "خاسر" },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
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

      {filteredPackages.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <Trophy size={64} className="mx-auto mb-4 opacity-50" />
          <p className="text-xl">لا توجد بكجات في هذا التصنيف حالياً.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPackages.map((pkg: any) => (
            <PackageCard key={pkg.id} pkg={pkg} />
          ))}
        </div>
      )}
    </div>
  );
}