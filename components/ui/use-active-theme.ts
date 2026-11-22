"use client";

import { useSyncExternalStore } from "react";
import {
  DEFAULT_THEME,
  THEME_CHANGE_EVENT,
  isValidTheme,
  readThemeCookie,
  type ThemeId,
} from "@/lib/theme";

function subscribe(callback: () => void): () => void {
  window.addEventListener(THEME_CHANGE_EVENT, callback);
  return () => window.removeEventListener(THEME_CHANGE_EVENT, callback);
}

function getSnapshot(): ThemeId {
  const attr = document.documentElement.getAttribute("data-theme");
  if (isValidTheme(attr)) {
    return attr;
  }
  return readThemeCookie();
}

function getServerSnapshot(): ThemeId {
  return DEFAULT_THEME;
}

export function useActiveTheme(): ThemeId {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
