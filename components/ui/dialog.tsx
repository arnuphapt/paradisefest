"use client";

import {
  PixelDialog,
  type PixelDialogProps,
} from "@/components/themes/pixel/dialog";
import { useActiveTheme } from "./use-active-theme";

export type DialogProps = PixelDialogProps;

export function Dialog(props: DialogProps) {
  const theme = useActiveTheme();
  return <PixelDialog {...props} isNight={theme === "pixel-night"} />;
}
