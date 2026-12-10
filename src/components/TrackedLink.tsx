"use client";

import Link from "next/link";
import { ReactNode } from "react";

interface TrackedLinkProps {
  href: string;
  event: "bot-click" | "analysis-click";
  eventData: any;
  className?: string;
  children: ReactNode;
  target?: string;
  rel?: string;
}

export default function TrackedLink({
  href,
  event,
  eventData,
  className,
  children,
  target,
  rel,
}: TrackedLinkProps) {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    fetch(`/api/track/${event}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(eventData),
    }).catch(() => {});
  };

  if (target) {
    return (
      <a href={href} target={target} rel={rel} onClick={handleClick} className={className}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} onClick={handleClick} className={className}>
      {children}
    </Link>
  );
}