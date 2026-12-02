export const instant = false;

import { Trophy } from "lucide-react";
import { getAllPackages } from "@/lib/queries/packages";
import PackageCard from "@/components/PackageCard";

export default async function PackagesPage() {
  // جلب البكجات المنشورة فقط
  const packages = await getAllPackages(false);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex items-center gap-3 mb-8">
        <Trophy className="text-primary" size={32} />
        <h1 className="text-3xl font-bold">البكجات الرياضية</h1>
      </div>

      {packages.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <Trophy size={64} className="mx-auto mb-4 opacity-50" />
          <p className="text-xl">لا توجد بكجات منشورة حالياً.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {packages.map((pkg: any) => (
            <PackageCard key={pkg.id} pkg={pkg} />
          ))}
        </div>
      )}
    </div>
  );
}