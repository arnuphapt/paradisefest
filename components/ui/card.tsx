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
      className={`paper-card ${interactive ? "paper-card--interactive" : ""} ${className}`}
    >
      {children}
    </div>
  );
}
