"use client";

import { useLayoutEffect } from "react";
import { Button } from "@/components/ui/button";
import { useActiveTheme } from "@/components/ui/use-active-theme";
import { THEMES, applyTheme, readThemeCookie } from "@/lib/theme";

export function ThemeSwitcher() {
  const activeTheme = useActiveTheme();

  // Re-apply stored cookie theme after React Strict Mode dev remounts reset <html> attributes.
  useLayoutEffect(() => {
    const cookieTheme = readThemeCookie();
    if (document.documentElement.getAttribute("data-theme") !== cookieTheme) {
      document.documentElement.setAttribute("data-theme", cookieTheme);
    }
  }, []);

  return (
    <div
      role="group"
      aria-label="เลือกธีม"
      className="inline-flex flex-wrap items-center gap-2"
    >
      {THEMES.map((theme) => {
        const isActive = activeTheme === theme.id;
        return (
          <Button
            key={theme.id}
            size="sm"
            variant={isActive ? "primary" : "ghost"}
            aria-pressed={isActive}
            onClick={() => applyTheme(theme.id)}
          >
            {theme.label}
          </Button>
        );
      })}
    </div>
  );
}
