"use client";

import { useEffect, useId, useRef, useState } from "react";

/** A themed disclosure of buttons: browser-independent visuals with native keyboard semantics. */
export function ChoiceMenu({ label, value, options, onChange }: {
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange(value: string): void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null), trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);
  return <div className="activity-menu" ref={root} onKeyDown={event => {
    if (event.key === "Escape") { setOpen(false); trigger.current?.focus(); }
  }}>
    <span id={`${id}-label`} className="activity-control-label">{label}</span>
    <button ref={trigger} type="button" className="activity-menu-trigger" aria-labelledby={`${id}-label ${id}-value`} aria-expanded={open} aria-controls={id} onClick={() => setOpen(v => !v)}>
      <span id={`${id}-value`}>{options.find(option => option.value === value)?.label}</span>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
    </button>
    {open ? <div id={id} className="activity-menu-options" role="group" aria-labelledby={`${id}-label`}>{options.map(option => <button type="button" key={option.value} aria-pressed={value === option.value} onClick={() => { onChange(option.value); setOpen(false); trigger.current?.focus(); }}>{option.label}{value === option.value ? <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m4 10 4 4 8-8" /></svg> : null}</button>)}</div> : null}
  </div>;
}
