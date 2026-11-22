"use client";

import { useEffect, useState } from "react";
import { loadPiixpalClient, usePiixpalReady } from "./piixpal-loader";
import type { PiixToastTone } from "./types";

export interface PixelToastOptions {
  title?: string;
  message: string;
  tone?: PiixToastTone;
  duration?: number;
}

interface FallbackToastItem extends PixelToastOptions {
  id: number;
}

const FALLBACK_EVENT = "paradisefest-fallback-toast";
let nextFallbackId = 1;

export async function triggerPixelToast(
  options: PixelToastOptions
): Promise<void> {
  const api = await loadPiixpalClient();
  if (api && typeof api.toast === "function") {
    api.toast(options.message, {
      tone: options.tone ?? "info",
      title: options.title,
      duration: options.duration ?? 4.5,
    });
    return;
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent<PixelToastOptions>(FALLBACK_EVENT, { detail: options })
    );
  }
}

export function PixelToaster({ isNight = false }: { isNight?: boolean }) {
  const ready = usePiixpalReady();
  const [fallbackItems, setFallbackItems] = useState<FallbackToastItem[]>([]);

  useEffect(() => {
    const handleFallback = (e: Event) => {
      const detail = (e as CustomEvent<PixelToastOptions>).detail;
      const id = nextFallbackId++;
      setFallbackItems((prev) => [...prev.slice(-4), { ...detail, id }]);
      const ms = (detail.duration ?? 4.5) * 1000;
      if (ms > 0) {
        window.setTimeout(() => {
          setFallbackItems((prev) => prev.filter((item) => item.id !== id));
        }, ms);
      }
    };

    window.addEventListener(FALLBACK_EVENT, handleFallback);
    return () => window.removeEventListener(FALLBACK_EVENT, handleFallback);
  }, []);

  return (
    <>
      {ready ? (
        <piix-toaster
          position="bottom-right"
          theme={isNight ? "dark" : "light"}
        />
      ) : null}
      {fallbackItems.length > 0 ? (
        <div
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 flex w-[min(360px,calc(100vw-32px))] flex-col gap-2"
        >
          {fallbackItems.map((item) => (
            <div
              key={item.id}
              role="status"
              className="flex items-start justify-between gap-3 border-theme border-border-strong bg-surface p-4 text-foreground rounded-card shadow-card"
            >
              <div>
                {item.title ? (
                  <p className="text-sm font-bold text-foreground">
                    {item.title}
                  </p>
                ) : null}
                <p className="text-sm text-muted">{item.message}</p>
              </div>
              <button
                type="button"
                aria-label="ปิดการแจ้งเตือน"
                onClick={() =>
                  setFallbackItems((prev) =>
                    prev.filter((entry) => entry.id !== item.id)
                  )
                }
                className="text-xs font-bold text-muted hover:text-foreground"
              >
                X
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </>
  );
}
