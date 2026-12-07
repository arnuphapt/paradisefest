"use client";
import { useState } from "react";
import { PALETTE } from "@/lib/activities";

export function ColorChoices({ value, onChange }: { value?: string; onChange(value: string): void }) {
  const [error, setError] = useState("");
  const apply = (raw: string) => { if (/^#[\da-f]{6}$/i.test(raw)) { onChange(raw); setError(""); } else setError("ใส่รหัสสี 6 หลัก เช่น #f2a7b8"); };
  return <><div className="activity-colors" role="group" aria-label="เลือกสี">{PALETTE.map(c => <button key={c} type="button" style={{ backgroundColor: c }} aria-label={`สี ${c}`} aria-pressed={value === c} onClick={() => { setError(""); onChange(c); }} />)}</div><details className="activity-custom-color"><summary>เลือกสีอื่น</summary><label className="notebook-field"><span>รหัสสี #RRGGBB</span><input key={value} name="custom_color" autoComplete="off" spellCheck={false} maxLength={7} defaultValue={value ?? "#fffbf2"} onBlur={event => apply(event.target.value)} onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); apply(event.currentTarget.value); } }} /></label>{error ? <p className="activity-error" role="alert">{error}</p> : null}</details></>;
}
