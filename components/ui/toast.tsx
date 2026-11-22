"use client";

import {
  PixelToaster,
  triggerPixelToast,
  type PixelToastOptions,
} from "@/components/themes/pixel/toast";
import { useActiveTheme } from "./use-active-theme";

export type ToastOptions = PixelToastOptions;

export function toast(options: ToastOptions): Promise<void> {
  return triggerPixelToast(options);
}

export function Toaster() {
  const theme = useActiveTheme();
  return <PixelToaster isNight={theme === "pixel-night"} />;
}
