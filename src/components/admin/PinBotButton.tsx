"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pin, PinOff } from "lucide-react";
import { toggleBotPin } from "@/actions/bots";

export default function PinBotButton({ botId, isPinned }: { botId: number; isPinned: boolean }) {
  const [loading, setLoading] = useState(false);
  const [pinned, setPinned] = useState(isPinned);
  const router = useRouter();

  const handleToggle = async () => {
    setLoading(true);
    const res = await toggleBotPin(botId, !pinned);
    if (res.success) {
      setPinned(!pinned);
      router.refresh();
    } else {
      alert(res.error);
    }
    setLoading(false);
  };

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className={`transition-colors disabled:opacity-50 ${
        pinned ? "text-yellow-500 hover:text-yellow-400" : "text-gray-500 hover:text-yellow-500"
      }`}
      title={pinned ? "إلغاء التثبيت" : "تثبيت في الأعلى"}
    >
      {pinned ? <PinOff size={18} /> : <Pin size={18} />}
    </button>
  );
}