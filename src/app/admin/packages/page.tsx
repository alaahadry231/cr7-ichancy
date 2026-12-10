export const instant = false;

import Link from "next/link";
import { Plus, Package } from "lucide-react";
import { getAllPackages } from "@/lib/queries/packages";
import PackageStatusSelector from "@/components/admin/PackageStatusSelector";
import DeletePackageButton from "@/components/admin/DeletePackageButton";

export default async function AdminPackagesPage() {
  const packages = await getAllPackages(true);

  return (
    <div className="container mx-auto px-4 py-8 md:py-10">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">إدارة البكجات</h1>
          <p className="text-gray-400 text-sm md:text-base">إضافة، تعديل، وحذف البكجات الرياضية.</p>
        </div>
        <Link href="/admin/packages/new" className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg transition-colors w-full sm:w-auto justify-center">
          <Plus size={20} />
          إضافة بكج جديد
        </Link>
      </div>

      {packages.length === 0 ? (
        <div className="bg-card border border-border rounded-xl p-8 md:p-12 text-center flex flex-col items-center">
          <Package size={48} className="text-gray-600 mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">لا توجد بكجات حالياً</h2>
          <p className="text-gray-400 mb-6">اضغط على "إضافة بكج جديد" لتبدأ.</p>
        </div>
      ) : (
        <>
          {/* عرض الجدول على الكمبيوتر */}
          <div className="hidden md:block bg-card border border-border rounded-xl overflow-x-auto">
            <table className="w-full text-right min-w-[700px]">
              <thead className="bg-background/50 border-b border-border">
                <tr>
                  <th className="p-4 text-gray-400 font-medium">اسم البكج</th>
                  <th className="p-4 text-gray-400 font-medium">الريت</th>
                  <th className="p-4 text-gray-400 font-medium">الكود</th>
                  <th className="p-4 text-gray-400 font-medium">الحالة</th>
                  <th className="p-4 text-gray-400 font-medium">النتيجة</th>
                  <th className="p-4 text-gray-400 font-medium">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {packages.map((pkg: any) => (
                  <tr key={pkg.id} className="border-b border-border last:border-0 hover:bg-background/30">
                    <td className="p-4 text-white">{pkg.name}</td>
                    <td className="p-4 text-primary font-bold">{pkg.rate}</td>
                    <td className="p-4 text-gray-400 font-mono text-sm">{pkg.code}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${pkg.status === 'published' ? 'bg-green-500/10 text-green-500' : 'bg-gray-500/10 text-gray-500'}`}>
                        {pkg.status === 'published' ? 'منشور' : 'مخفي'}
                      </span>
                    </td>
                    <td className="p-4">
                      <PackageStatusSelector
                        pkgId={pkg.id}
                        currentStatus={pkg.result_status}
                        currentLossReason={pkg.loss_reason}
                      />
                    </td>
                    <td className="p-4 flex items-center gap-3">
                      <Link href={`/admin/packages/${pkg.id}/edit`} className="text-primary hover:text-primary-hover transition-colors font-medium">تعديل</Link>
                      <DeletePackageButton packageId={pkg.id} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* عرض البطاقات على الموبايل */}
          <div className="md:hidden space-y-4">
            {packages.map((pkg: any) => (
              <div key={pkg.id} className="bg-card border border-border rounded-xl p-4">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-bold text-white">{pkg.name}</h3>
                  <span className="bg-primary/20 text-primary px-2 py-0.5 rounded text-xs font-bold">ريت: {pkg.rate}</span>
                </div>
                <div className="space-y-2 text-sm text-gray-400 mb-4">
                  <p>الكود: <span className="text-white font-mono bg-background px-1.5 py-0.5 rounded">{pkg.code}</span></p>
                  <div className="flex items-center gap-2">
                    <span>الحالة:</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${pkg.status === 'published' ? 'bg-green-500/10 text-green-500' : 'bg-gray-500/10 text-gray-500'}`}>
                      {pkg.status === 'published' ? 'منشور' : 'مخفي'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>النتيجة:</span>
                    <PackageStatusSelector
                      pkgId={pkg.id}
                      currentStatus={pkg.result_status}
                      currentLossReason={pkg.loss_reason}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-end gap-4 border-t border-border pt-3">
                  <Link href={`/admin/packages/${pkg.id}/edit`} className="text-primary text-sm font-medium">تعديل</Link>
                  <DeletePackageButton packageId={pkg.id} />
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}