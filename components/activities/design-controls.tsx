"use client";
import type { ReactNode } from "react";
export function DesignSection({ title, children, open = false }: { title: string; children: ReactNode; open?: boolean }) {
  return <details className="design-section" open={open}><summary>{title}<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary><div className="design-section-content">{children}</div></details>;
}
export function DesignChoices({ label, value, choices, onChange }: { label: string; value: number; choices: readonly { th: string }[]; onChange(value: number): void }) {
  return <fieldset className="activity-fieldset"><legend>{label}</legend><div className="activity-choices">{choices.map((choice, index) => <button type="button" key={choice.th} aria-pressed={value === index} onClick={() => onChange(index)}>{choice.th}</button>)}</div></fieldset>;
}
export function DesignRange({ label, value, min, max, step = 1, onChange }: { label: string; value: number; min: number; max: number; step?: number; onChange(value: number): void }) {
  return <label className="activity-range"><span>{label}<output>{new Intl.NumberFormat("th-TH", { maximumFractionDigits: 2 }).format(value)}</output></span><input type="range" min={min} max={max} step={step} value={value} onChange={event => onChange(Number(event.target.value))} /></label>;
}
