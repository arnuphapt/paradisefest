"use client";

import { PixelCard, type PixelCardProps } from "@/components/themes/pixel/card";
import { useActiveTheme } from "./use-active-theme";

export type CardProps = PixelCardProps;

export function Card(props: CardProps) {
  const theme = useActiveTheme();
  return <PixelCard {...props} isNight={theme === "pixel-night"} />;
}
