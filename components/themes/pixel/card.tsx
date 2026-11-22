"use client";

import type { CSSProperties, ReactNode } from "react";
import { usePiixpalReady } from "./piixpal-loader";

export interface PixelCardProps {
  children: ReactNode;
  interactive?: boolean;
  className?: string;
}

export const DARK_FRAME_VARS = {
  "--theme-bg": "#13101b",
  "--theme-surface": "#211b30",
  "--theme-fg": "#f2eef8",
  "--theme-muted": "#cfc7df",
  "--theme-accent": "#ff8fa3",
  "--theme-accent-fg": "#17121f",
  "--theme-accent-soft": "#2d213d",
  "--theme-border": "#3c345e",
  "--theme-border-strong": "#e6defc",
} as CSSProperties;

export function PixelCard({
  children,
  interactive = false,
  className = "",
  isNight = false,
}: PixelCardProps & { isNight?: boolean }) {
  const ready = usePiixpalReady();

  if (!ready) {
    return (
      <div
        className={`flex flex-col border-theme border-border-strong bg-surface p-6 text-foreground rounded-card shadow-card ${
          interactive
            ? "transition-all duration-150 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:shadow-card-hover"
            : ""
        } ${className}`}
      >
        {children}
      </div>
    );
  }

  return (
    <piix-glow-card
      look="glow"
      palette={isNight ? "violet" : "sunset"}
      pixel={3}
      tilt="none"
      style={DARK_FRAME_VARS}
      className={`h-full w-full ${
        interactive
          ? "transition-transform duration-150 group-hover:-translate-y-0.5"
          : ""
      } ${className}`}
    >
      {children}
    </piix-glow-card>
  );
}
