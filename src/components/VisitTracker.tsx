"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

function getDeviceId(): string {
  try {
    let id = localStorage.getItem("cr7_device_id");
    if (!id) {
      id = `d_${Math.random().toString(36).slice(2)}_${Date.now()}`;
      localStorage.setItem("cr7_device_id", id);
    }
    return id;
  } catch {
    return "";
  }
}

function detectSource(): "app" | "web" {
  try {
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches;
    const isIosStandalone = (window.navigator as any).standalone === true;
    const isAndroidTwa = document.referrer.includes("android-app://");

    if (isStandalone || isIosStandalone || isAndroidTwa) {
      sessionStorage.setItem("cr7_source", "app");
      return "app";
    }

    if (sessionStorage.getItem("cr7_source") === "app") {
      return "app";
    }
  } catch {
    // تجاهل
  }
  return "web";
}

export default function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    const source = detectSource();
    const deviceId = getDeviceId();

    fetch("/api/track/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ page: pathname, source, deviceId }),
    }).catch(() => {});
  }, [pathname]);

  return null;
}