"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deletePackage } from "@/actions/packages";

export default function DeletePackageButton({ packageId }: { packageId: number }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    if (confirm("هل أنت متأكد من حذف هذا البكج نهائياً؟")) {
      setLoading(true);
      const res = await deletePackage(packageId);
      if (res.success) {
        router.refresh(); // تحديث الجدول
      } else {
        alert(res.error);
        setLoading(false);
      }
    }
  };

  return (
    <button 
      onClick={handleDelete} 
      disabled={loading}
      className="text-red-500 hover:text-red-400 transition-colors disabled:opacity-50"
      title="حذف"
    >
      <Trash2 size={18} />
    </button>
  );
}