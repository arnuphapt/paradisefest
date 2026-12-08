"use client";
import Image from "next/image";
import type { ActivityPayload } from "@/lib/activities";

export type XmasModeId = "tree" | "booth" | "globe";

export const XMAS_EVENT_MODES: readonly { id: XmasModeId; label: string; img: string }[] = [
  { id: "tree", label: "ต้นคริสต์มาส", img: "/scrapbook/xmas/event/tree.png" },
  { id: "booth", label: "บูธคริสต์มาส", img: "/scrapbook/xmas/event/booth.png" },
  { id: "globe", label: "กล่องของขวัญ + ลูกแก้วหิมะ", img: "/scrapbook/xmas/event/gift.png" },
];

function CheckBadge() {
  return (
    <span className="xmas-scene-check" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 13l4 4L19 7" />
      </svg>
    </span>
  );
}

function GoldStar() {
  return (
    <svg className="xmas-scene-star" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        fill="#d9b45a"
        stroke="#8a6a2a"
        strokeWidth="1.2"
        strokeLinejoin="round"
        d="M12 2.2l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17l-5.8 3.1 1.1-6.5L2.6 9l6.5-.9z"
      />
    </svg>
  );
}

export function XmasModeScene({
  mode,
  onPick,
}: {
  mode: ActivityPayload["mode"];
  onPick(id: XmasModeId): void;
}) {
  return (
    <section className="xmas-scene-picker" aria-label="เลือกของขวัญคริสต์มาส">
      <div className="xmas-scene-canvas">
        <Image
          src="/scrapbook/xmas/event/backdrop.png"
          alt=""
          width={2400}
          height={1100}
          sizes="(max-width: 699px) 1px, min(1280px, 96vw)"
          priority
          className="xmas-scene-backdrop xmas-scene-backdrop--desk"
        />
        <Image
          src="/scrapbook/xmas/event/backdrop-mobile.png"
          alt=""
          width={1080}
          height={1920}
          sizes="(min-width: 700px) 1px, 98vw"
          priority
          className="xmas-scene-backdrop xmas-scene-backdrop--mob"
        />
        <div className="xmas-scene-snow" aria-hidden="true">
          <i /><i /><i /><i /><i /><i />
        </div>

        <header className="xmas-scene-banner">
          <GoldStar />
          <h1>ของขวัญคริสต์มาส</h1>
          <p className="xmas-scene-sub">
            <span className="xmas-scene-tape" aria-hidden="true" />
            <span>เลือกของขวัญให้คนสำคัญ</span>
            <span className="xmas-scene-tape" aria-hidden="true" />
          </p>
        </header>

        <fieldset className="xmas-scene-fieldset">
          <legend className="sr-only">เลือกของขวัญคริสต์มาส</legend>
          <div className="xmas-scene-options">
            {XMAS_EVENT_MODES.map(m => {
              const checked = mode === m.id;
              return (
                <label key={m.id} className="xmas-scene-option">
                  <input
                    type="radio"
                    name="xmas-mode"
                    value={m.id}
                    checked={checked}
                    onChange={() => onPick(m.id)}
                  />
                  <span className="xmas-scene-sticker">
                    <Image
                      src={m.img}
                      alt=""
                      width={900}
                      height={1200}
                      sizes="(max-width: 699px) 38vw, 26vw"
                      priority
                    />
                    {checked ? <CheckBadge /> : null}
                  </span>
                  <span className="xmas-scene-tag">
                    <span className="xmas-scene-tape" aria-hidden="true" />
                    <GoldStar />
                    <span className="xmas-scene-label">{m.label}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      </div>
    </section>
  );
}

export function XmasModeCompact({
  mode,
  onPick,
}: {
  mode: ActivityPayload["mode"];
  onPick(id: XmasModeId): void;
}) {
  return (
    <fieldset className="activity-fieldset">
      <legend>เปลี่ยนแบบของขวัญ</legend>
      <div className="xmas-modes-compact">
        {XMAS_EVENT_MODES.map(m => {
          const checked = mode === m.id;
          return (
            <label key={m.id} className="xmas-choice xmas-mode-chip">
              <input
                type="radio"
                name="xmas-mode"
                value={m.id}
                checked={checked}
                onChange={() => onPick(m.id)}
              />
              <span className="xmas-mode-chip-img">
                <Image src={m.img} alt="" width={900} height={1200} sizes="64px" />
                {checked ? <CheckBadge /> : null}
              </span>
              <span>{m.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
