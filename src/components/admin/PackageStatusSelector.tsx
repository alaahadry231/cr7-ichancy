"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updatePackageStatus } from "@/actions/packages";

export default function PackageStatusSelector({
  pkgId,
  currentStatus,
  currentLossReason,
}: {
  pkgId: number;
  currentStatus: string;
  currentLossReason?: string;
}) {
  const [status, setStatus] = useState(currentStatus || "pending");
  const [lossReason, setLossReason] = useState(currentLossReason || "");
  const [loading, setLoading] = useState(false);
  const [showReasonInput, setShowReasonInput] = useState(false);
  const router = useRouter();

  const handleChange = async (newStatus: string) => {
    if (newStatus === "lost") {
      // نطلب سبب الخسارة
      setShowReasonInput(true);
      setStatus("lost");
      return;
    }

    // إذا مو خاسر، نحدث مباشرة
    setLoading(true);
    setStatus(newStatus);
    const res = await updatePackageStatus(pkgId, newStatus as any);
    if (res.success) {
      router.refresh();
    } else {
      alert(res.error);
      setStatus(currentStatus);
    }
    setLoading(false);
  };

  const handleSaveLossReason = async () => {
    setLoading(true);
    const res = await updatePackageStatus(pkgId, "lost", lossReason);
    if (res.success) {
      setShowReasonInput(false);
      router.refresh();
    } else {
      alert(res.error);
    }
    setLoading(false);
  };

  const statusConfig = {
    won: { label: "رابح", color: "bg-green-500/20 text-green-500 border-green-500/50" },
    lost: { label: "خاسر", color: "bg-red-500/20 text-red-500 border-red-500/50" },
    pending: { label: "قيد الانتظار", color: "bg-yellow-500/20 text-yellow-500 border-yellow-500/50" },
  };

  return (
    <div className="space-y-2">
      <select
        value={status}
        onChange={(e) => handleChange(e.target.value)}
        disabled={loading}
        className={`text-xs font-bold px-2 py-1 rounded-md border outline-none cursor-pointer appearance-none text-center ${
          statusConfig[status as keyof typeof statusConfig]?.color || statusConfig.pending.color
        } disabled:opacity-50`}
      >
        <option value="pending" className="bg-card text-white">قيد الانتظار</option>
        <option value="won" className="bg-card text-white">رابح</option>
        <option value="lost" className="bg-card text-white">خاسر</option>
      </select>

      {/* حقل سبب الخسارة */}
      {showReasonInput && (
        <div className="flex gap-1">
          <input
            type="text"
            value={lossReason}
            onChange={(e) => setLossReason(e.target.value)}
            placeholder="سبب الخسارة..."
            className="flex-1 bg-background border border-border rounded-md px-2 py-1 text-xs text-white focus:outline-none focus:border-primary"
          />
          <button
            onClick={handleSaveLossReason}
            disabled={loading}
            className="bg-red-500 hover:bg-red-600 text-white text-xs px-2 py-1 rounded-md transition-colors disabled:opacity-50"
          >
            حفظ
          </button>
        </div>
      )}
    </div>
  );
}