"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { usePiixpalReady } from "./piixpal-loader";
import type { PiixButtonTone } from "./types";

export interface PixelButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  type?: "button" | "submit" | "reset";
  pal?: string;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<NonNullable<PixelButtonProps["variant"]>, string> =
  {
    primary: "bg-accent text-accent-foreground hover:opacity-90",
    secondary: "bg-foreground text-background hover:opacity-90",
    ghost: "bg-surface text-foreground hover:bg-accent-soft",
  };

const SIZE_CLASSES: Record<NonNullable<PixelButtonProps["size"]>, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2.5 text-sm",
  lg: "px-6 py-3.5 text-base",
};

function getTone(
  variant: NonNullable<PixelButtonProps["variant"]>,
  isNight: boolean
): PiixButtonTone {
  if (variant === "primary") {
    return "coral";
  }
  if (variant === "secondary") {
    return isNight ? "violet" : "ink";
  }
  return isNight ? "ink" : "paper";
}

export function PixelButton({
  variant = "primary",
  size = "md",
  type = "button",
  pal,
  disabled,
  className = "",
  onClick,
  children,
  isNight = false,
  ...rest
}: PixelButtonProps & { isNight?: boolean }) {
  const ready = usePiixpalReady();
  const hasAriaAttributes = Object.entries(rest).some(
    ([name, value]) => name.startsWith("aria-") && value !== undefined
  );

  if (!ready || hasAriaAttributes) {
    return (
      <button
        type={type}
        disabled={disabled}
        onClick={onClick}
        className={`inline-flex items-center justify-center gap-2 border-theme border-border-strong font-semibold tracking-wide transition-transform rounded-control shadow-card active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
        {...rest}
      >
        {children}
      </button>
    );
  }

  return (
    <piix-button
      tone={getTone(variant, isNight)}
      size={size}
      pal={pal}
      type={type}
      disabled={disabled ? "" : undefined}
      className={className}
      onClick={
        onClick as unknown as React.MouseEventHandler<HTMLElement> | undefined
      }
    >
      {children}
    </piix-button>
  );
}
