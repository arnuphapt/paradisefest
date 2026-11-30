"use client";

import type { ReactNode } from "react";

export interface CardProps {
  children: ReactNode;
  interactive?: boolean;
  className?: string;
}

export function Card({
  children,
  interactive = false,
  className = "",
}: CardProps) {
  return (
    <div
      className={`scrap-card ${interactive ? "scrap-card--interactive" : ""} ${className}`}
    >
      <div className="scrap-card-paper">{children}</div>
    </div>
  );
}
