"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteNotification } from "@/actions/notifications";

export default function DeleteNotificationButton({ id }: { id: number }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    if (confirm("هل أنت متأكد من حذف هذا الإشعار؟")) {
      setLoading(true);
      const res = await deleteNotification(id);
      if (res.success) router.refresh();
      else alert(res.error);
      setLoading(false);
    }
  };

  return (
    <button onClick={handleDelete} disabled={loading} className="text-red-500 hover:text-red-400 disabled:opacity-50">
      <Trash2 size={18} />
    </button>
  );
}