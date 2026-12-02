import { Suspense } from "react";
import EditPackageForm from "./EditPackageForm";

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="text-center py-20 text-white">جاري التحميل...</div>}>
      <EditPackageForm params={params} />
    </Suspense>
  );
}