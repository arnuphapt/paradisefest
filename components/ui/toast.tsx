"use client";

import { useEffect, useRef, useState } from "react";

export type ToastTone = "info" | "ok" | "warn" | "error";

export interface ToastOptions {
  title?: string;
  message: string;
  tone?: ToastTone;
  duration?: number;
}

const TOAST_EVENT = "paradisefest-toast";
let nextId = 0;
type ToastItem = ToastOptions & { id: number };

export function toast(options: ToastOptions): Promise<void> {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: options }));
  }
  return Promise.resolve();
}

export function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([]);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const activeTimers = timers.current;
    function handleToast(event: Event) {
      const options = (event as CustomEvent<ToastOptions>).detail;
      const id = ++nextId;
      setItems((current) => [...current.slice(-3), { ...options, id }]);
      const duration = (options.duration ?? 4.5) * 1000;
      if (duration > 0) {
        activeTimers.set(
          id,
          setTimeout(() => {
            setItems((current) => current.filter((item) => item.id !== id));
            activeTimers.delete(id);
          }, duration)
        );
      }
    }
    window.addEventListener(TOAST_EVENT, handleToast);
    return () => {
      window.removeEventListener(TOAST_EVENT, handleToast);
      activeTimers.forEach((timer) => clearTimeout(timer));
      activeTimers.clear();
    };
  }, []);

  return (
    <div className="paper-toasts" aria-live="polite" aria-atomic="false">
      {items.map((item) => (
        <div
          key={item.id}
          role="status"
          className="paper-card flex items-start justify-between gap-4 p-4"
        >
          <div>
            {item.title ? <p className="font-semibold">{item.title}</p> : null}
            <p className="text-sm text-muted">{item.message}</p>
          </div>
          <button
            type="button"
            aria-label="ปิดการแจ้งเตือน"
            onClick={() => {
              clearTimeout(timers.current.get(item.id));
              timers.current.delete(item.id);
              setItems((current) =>
                current.filter((entry) => entry.id !== item.id)
              );
            }}
            className="text-sm text-muted"
          >
            ปิด
          </button>
        </div>
      ))}
    </div>
  );
}
