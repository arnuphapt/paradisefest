"use client";

import {
  PixelTabs,
  type PixelTabItem,
  type PixelTabsProps,
} from "@/components/themes/pixel/tabs";
import { useActiveTheme } from "./use-active-theme";

export type TabItem = PixelTabItem;
export type TabsProps = PixelTabsProps;

export function Tabs(props: TabsProps) {
  const theme = useActiveTheme();
  return <PixelTabs {...props} isNight={theme === "pixel-night"} />;
}
