"use client";

import {
  PixelInput,
  type PixelInputProps,
} from "@/components/themes/pixel/input";
import { useActiveTheme } from "./use-active-theme";

export type InputProps = PixelInputProps;

export function Input(props: InputProps) {
  const theme = useActiveTheme();
  return <PixelInput {...props} isNight={theme === "pixel-night"} />;
}
