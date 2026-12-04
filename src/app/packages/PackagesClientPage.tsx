"use client";

import { Trophy } from "lucide-react";
import PackageCard from "@/components/PackageCard";

export default function PackagesClientPage({ initialPackages }: { initialPackages: any[] }) {
  const wonPackages = initialPackages.filter(pkg => pkg.result_status === "won");
  const lostPackages = initialPackages.filter(pkg => pkg.result_status === "lost");
  const pendingPackages = initialPackages.filter(pkg => pkg.result_status === "pending");

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="flex items-center gap-3 mb-8">
        <Trophy className="text-primary" size={32} />
        <h1 className="text-2xl md:text-3xl font-bold">البكجات الرياضية</h1>
      </div>

      <div className="space-y-10 md:space-y-12">
        {/* قسم البكجات قيد الانتظار */}
        <section>
          <h2 className="text-xl md:text-2xl font-bold mb-4 md:mb-6 text-white border-r-4 border-yellow-500 pr-3 flex items-center gap-2">
            قيد الانتظار
            <span className="text-sm font-normal text-gray-400 bg-background px-2 py-0.5 rounded-full border border-border">
              {pendingPackages.length}
            </span>
          </h2>
          {pendingPackages.length === 0 ? (
            <p className="text-gray-500">لا توجد بكجات قيد الانتظار حالياً.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {pendingPackages.map((pkg: any) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          )}
        </section>

        {/* قسم البكجات الرابحة */}
        <section>
          <h2 className="text-xl md:text-2xl font-bold mb-4 md:mb-6 text-white border-r-4 border-green-500 pr-3 flex items-center gap-2">
            بكجات رابحة
            <span className="text-sm font-normal text-gray-400 bg-background px-2 py-0.5 rounded-full border border-border">
              {wonPackages.length}
            </span>
          </h2>
          {wonPackages.length === 0 ? (
            <p className="text-gray-500">لا توجد بكجات رابحة حالياً.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {wonPackages.map((pkg: any) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          )}
        </section>

        {/* قسم البكجات الخاسرة */}
        <section>
          <h2 className="text-xl md:text-2xl font-bold mb-4 md:mb-6 text-white border-r-4 border-red-500 pr-3 flex items-center gap-2">
            بكجات خاسرة
            <span className="text-sm font-normal text-gray-400 bg-background px-2 py-0.5 rounded-full border border-border">
              {lostPackages.length}
            </span>
          </h2>
          {lostPackages.length === 0 ? (
            <p className="text-gray-500">لا توجد بكجات خاسرة حالياً.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {lostPackages.map((pkg: any) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}