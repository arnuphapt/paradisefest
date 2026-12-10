"use client";
import { useEffect, useState } from "react";

type Left = { d: number; h: number; m: number; s: number } | "xmas";

// Counts to 25 Dec in the viewer's own time zone (local midnight), like the snow globe page did.
function timeLeft(now: Date): Left {
  const y = now.getFullYear();
  const xmas = new Date(y, 11, 25);
  if (now >= xmas && now < new Date(y, 11, 26)) return "xmas";
  const target = now < xmas ? xmas : new Date(y + 1, 11, 25);
  const s = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
}

export function XmasCountdown() {
  const [left, setLeft] = useState<Left | null>(null);
  useEffect(() => {
    const tick = () => setLeft(timeLeft(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  if (left === "xmas") return <p className="xmas-countdown-label xmas-countdown-label--day">สุขสันต์วันคริสต์มาส</p>;
  const pad = (n: number) => String(n).padStart(2, "0");
  const cells: [string, string][] = left
    ? [[String(left.d), "วัน"], [pad(left.h), "ชม."], [pad(left.m), "นาที"], [pad(left.s), "วิ"]]
    : [["–", "วัน"], ["––", "ชม."], ["––", "นาที"], ["––", "วิ"]];
  return (
    <div className="xmas-countdown" role="timer" aria-label={left ? `อีก ${left.d} วัน ${left.h} ชั่วโมง ${left.m} นาที ถึงวันคริสต์มาส` : "นับถอยหลังถึงวันคริสต์มาส"}>
      <div className="xmas-countdown-cells" aria-hidden="true">
        {cells.map(([v, unit]) => (
          <span key={unit} className="xmas-countdown-cell"><b>{v}</b><small>{unit}</small></span>
        ))}
      </div>
      <p className="xmas-countdown-label" aria-hidden="true">ก่อนถึงวันคริสต์มาส</p>
    </div>
  );
}
