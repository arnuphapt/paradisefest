"use client";

import {
  PixelButton,
  type PixelButtonProps,
} from "@/components/themes/pixel/button";
import { useActiveTheme } from "./use-active-theme";

export type ButtonProps = PixelButtonProps;

export function Button(props: ButtonProps) {
  const theme = useActiveTheme();
  return <PixelButton {...props} isNight={theme === "pixel-night"} />;
}
