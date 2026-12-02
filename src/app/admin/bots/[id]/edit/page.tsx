import { Suspense } from "react";
import EditBotForm from "./EditBotForm";

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="text-center py-20 text-white">جاري التحميل...</div>}>
      <EditBotForm params={params} />
    </Suspense>
  );
}