"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { usePiixpalReady } from "./piixpal-loader";

export interface PixelTabItem {
  value: string;
  label: string;
  content: ReactNode;
}

export interface PixelTabsProps {
  items: readonly PixelTabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  className?: string;
}

export function PixelTabs({
  items,
  value,
  defaultValue,
  onValueChange,
  className = "",
  isNight = false,
}: PixelTabsProps & { isNight?: boolean }) {
  const ready = usePiixpalReady();
  const baseId = useId();
  const tabsRef = useRef<HTMLElement>(null);
  const [internalValue, setInternalValue] = useState(
    () => defaultValue ?? items[0]?.value ?? ""
  );

  const activeValue = value ?? internalValue;
  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.value === activeValue)
  );

  useEffect(() => {
    if (!ready) return;
    tabsRef.current?.setAttribute("selected", String(activeIndex));
  }, [ready, activeIndex]);

  useEffect(() => {
    if (!ready) return;
    const el = tabsRef.current;
    if (!el) return;

    const handleChange = (e: Event) => {
      const idx = (e as CustomEvent<{ index: number }>).detail?.index;
      if (typeof idx === "number" && items[idx]) {
        const nextValue = items[idx].value;
        if (value === undefined) {
          setInternalValue(nextValue);
        }
        onValueChange?.(nextValue);
      }
    };

    el.addEventListener("change", handleChange);
    return () => el.removeEventListener("change", handleChange);
  }, [ready, items, value, onValueChange]);

  const selectIndex = (idx: number) => {
    const item = items[idx];
    if (!item) return;
    if (value === undefined) {
      setInternalValue(item.value);
    }
    onValueChange?.(item.value);
  };

  if (!ready) {
    return (
      <div className={className}>
        <div
          role="tablist"
          className="inline-flex flex-wrap gap-1 border-theme border-border-strong bg-surface p-1 rounded-control shadow-card"
        >
          {items.map((item, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={item.value}
                id={`${baseId}-tab-${item.value}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`${baseId}-panel-${item.value}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => selectIndex(idx)}
                onKeyDown={(e) => {
                  const len = items.length;
                  let nextIdx: number;
                  switch (e.key) {
                    case "ArrowRight":
                      nextIdx = (idx + 1) % len;
                      break;
                    case "ArrowLeft":
                      nextIdx = (idx - 1 + len) % len;
                      break;
                    case "Home":
                      nextIdx = 0;
                      break;
                    case "End":
                      nextIdx = len - 1;
                      break;
                    default:
                      return;
                  }
                  if (nextIdx >= 0) {
                    e.preventDefault();
                    selectIndex(nextIdx);
                    document
                      .getElementById(`${baseId}-tab-${items[nextIdx].value}`)
                      ?.focus();
                  }
                }}
                className={`px-3.5 py-2 text-xs font-semibold tracking-wide rounded-control transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  isSelected
                    ? "bg-accent text-accent-foreground"
                    : "text-foreground hover:bg-accent-soft"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <div
          id={`${baseId}-panel-${items[activeIndex]?.value ?? ""}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${items[activeIndex]?.value ?? ""}`}
          className="pt-4"
        >
          {items[activeIndex]?.content}
        </div>
      </div>
    );
  }

  return (
    <piix-tabs
      ref={tabsRef}
      palette={isNight ? "violet" : "#1c1829,#c42847,#fffbf0"}
      pixel={3}
      className={className}
    >
      {items.map((item) => (
        <div
          key={item.value}
          {...({ label: item.label } as React.HTMLAttributes<HTMLDivElement>)}
        >
          {item.content}
        </div>
      ))}
    </piix-tabs>
  );
}
