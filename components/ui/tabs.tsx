"use client";

import { useId, useState, type ReactNode } from "react";

export interface TabItem {
  value: string;
  label: string;
  content: ReactNode;
}

export interface TabsProps {
  items: readonly TabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  className?: string;
}

export function Tabs({
  items,
  value,
  defaultValue,
  onValueChange,
  className = "",
}: TabsProps) {
  const baseId = useId();
  const [internalValue, setInternalValue] = useState(
    defaultValue ?? items[0]?.value ?? ""
  );
  const selected = value ?? internalValue;
  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.value === selected)
  );

  function select(index: number, focus = false) {
    const item = items[index];
    if (!item) return;
    if (value === undefined) setInternalValue(item.value);
    onValueChange?.(item.value);
    if (focus) document.getElementById(`${baseId}-tab-${item.value}`)?.focus();
  }

  return (
    <div className={className}>
      <div role="tablist" aria-label="หมวดคำถาม" className="index-tabs">
        {items.map((item, index) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            id={`${baseId}-tab-${item.value}`}
            aria-selected={index === activeIndex}
            aria-controls={`${baseId}-panel`}
            tabIndex={index === activeIndex ? 0 : -1}
            onClick={() => select(index)}
            onKeyDown={(event) => {
              const next =
                event.key === "ArrowRight"
                  ? (index + 1) % items.length
                  : event.key === "ArrowLeft"
                    ? (index - 1 + items.length) % items.length
                    : event.key === "Home"
                      ? 0
                      : event.key === "End"
                        ? items.length - 1
                        : null;
              if (next !== null) {
                event.preventDefault();
                select(next, true);
              }
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${items[activeIndex]?.value}`}
        className="index-tabpanel"
      >
        {items[activeIndex]?.content}
      </div>
    </div>
  );
}
