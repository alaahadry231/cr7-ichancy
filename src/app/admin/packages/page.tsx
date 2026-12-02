export const instant = false;

import Link from "next/link";
import { Plus, Package } from "lucide-react";
import { getAllPackages } from "@/lib/queries/packages";
import PackageStatusSelector from "@/components/admin/PackageStatusSelector";
import DeletePackageButton from "@/components/admin/DeletePackageButton";

export default async function AdminPackagesPage() {
  const packages = await getAllPackages(true);

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">إدارة البكجات</h1>
          <p className="text-gray-400">إضافة، تعديل، وحذف البكجات الرياضية.</p>
        </div>
        <Link href="/admin/packages/new" className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg transition-colors">
          <Plus size={20} />
          إضافة بكج جديد
        </Link>
      </div>

      {packages.length === 0 ? (
        <div className="bg-card border border-border rounded-xl p-12 text-center flex flex-col items-center">
          <Package size={48} className="text-gray-600 mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">لا توجد بكجات حالياً</h2>
          <p className="text-gray-400 mb-6">اضغط على "إضافة بكج جديد" لتبدأ.</p>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-right">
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
                    <PackageStatusSelector pkgId={pkg.id} currentStatus={pkg.result_status} />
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
      )}
    </div>
  );
}