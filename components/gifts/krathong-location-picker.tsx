"use client";

import { KRATHONG_LOCATIONS, LOCATION_INFO, type KrathongLocation } from "@/lib/krathong";
import { LOCATION_PINS, LOCATION_PROVINCES, MAP_H, MAP_W, OTHER_PROVINCES } from "./thailand-map-data";

/** Real province map of Thailand (data: thailand-map-data.ts). Each pickable province and its landmark pin selects it. */
export function KrathongLocationPicker({ value, onChange }: { value: KrathongLocation; onChange(next: KrathongLocation): void }) {
  return (
    <div className="kr-map" role="group" aria-label="สถานที่ริมแม่น้ำ" style={{ aspectRatio: `${MAP_W} / ${MAP_H}` }}>
      <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="kr-map-svg" aria-hidden="true">
        <path d={OTHER_PROVINCES} className="kr-map-land" />
        {KRATHONG_LOCATIONS.map((id) => (
          <path
            key={id}
            d={LOCATION_PROVINCES[id]}
            className={`kr-map-prov${value === id ? " kr-map-prov--on" : ""}`}
            onClick={() => onChange(id)}
          />
        ))}
      </svg>
      {KRATHONG_LOCATIONS.map((id) => {
        const [x, y] = LOCATION_PINS[id];
        const info = LOCATION_INFO[id];
        return (
          <button
            key={id}
            type="button"
            className={`kr-pin${x > MAP_W * 0.55 ? " kr-pin--left" : ""}`}
            style={{ left: `${(x / MAP_W) * 100}%`, top: `${(y / MAP_H) * 100}%` }}
            aria-pressed={value === id}
            aria-label={`${info.label} (${info.landmark})`}
            onClick={() => onChange(id)}
          >
            <span className="kr-pin-dot" aria-hidden="true" />
            {value === id ? <span className="kr-pin-label">{info.label}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
