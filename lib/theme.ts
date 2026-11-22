export const THEME_COOKIE_NAME = "paradisefest-theme";

export const THEMES = [
  { id: "pixel", label: "Pixel" },
  { id: "pixel-night", label: "Pixel Night" },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];

export const DEFAULT_THEME: ThemeId = "pixel";

export const THEME_CHANGE_EVENT = "paradisefest-theme-change";

export function isValidTheme(value: string | null | undefined): value is ThemeId {
  return THEMES.some((theme) => theme.id === value);
}

export function getThemeInitScript(): string {
  const validIds = JSON.stringify(THEMES.map((theme) => theme.id));
  return `(function(){try{var m=document.cookie.match(/(?:^|; )${THEME_COOKIE_NAME}=([^;]*)/);var t=m?decodeURIComponent(m[1]):"${DEFAULT_THEME}";var valid=${validIds};if(valid.indexOf(t)===-1)t="${DEFAULT_THEME}";document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;
}

export function readThemeCookie(): ThemeId {
  if (typeof document === "undefined") {
    return DEFAULT_THEME;
  }
  const escaped = THEME_COOKIE_NAME.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  const value = match ? decodeURIComponent(match[1]) : null;
  return isValidTheme(value) ? value : DEFAULT_THEME;
}

export function applyTheme(theme: ThemeId): void {
  if (typeof document === "undefined") {
    return;
  }
  document.documentElement.setAttribute("data-theme", theme);
  document.cookie = `${THEME_COOKIE_NAME}=${encodeURIComponent(theme)}; path=/; max-age=31536000; SameSite=Lax`;
  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}
