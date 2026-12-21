"use client";

import { useMemo } from "react";

type Flake = {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  drift: number;
};

export default function SnowEffect() {
  const flakes = useMemo<Flake[]>(() => {
    return Array.from({ length: 28 }, (_, i) => {
      // توزيع ثابت ومرتب لتجنب اختلاف العرض بين السيرفر والمتصفح
      const seed = (i * 9301 + 49297) % 233280;
      const r1 = seed / 233280;
      const r2 = ((i * 4231 + 17291) % 233280) / 233280;
      const r3 = ((i * 7919 + 31337) % 233280) / 233280;

      return {
        id: i,
        left: r1 * 100,
        size: 3 + r2 * 5,
        duration: 8 + r3 * 10,
        delay: -r2 * 18,
        opacity: 0.25 + r1 * 0.5,
        drift: (r3 - 0.5) * 60,
      };
    });
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] overflow-hidden"
    >
      {flakes.map((flake) => (
        <span
          key={flake.id}
          className="snowflake"
          style={
            {
              left: `${flake.left}%`,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              opacity: flake.opacity,
              animationDuration: `${flake.duration}s`,
              animationDelay: `${flake.delay}s`,
              ["--drift" as string]: `${flake.drift}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}