import Image from "next/image";
import type { CSSProperties } from "react";
import { SEASON, art } from "@/lib/season";

type Piece = { name: string; w: number; h: number; sizes: string; cls: string; eager?: boolean };

const corner = (cls: string, sizes = "56px"): Piece => ({ name: "photo-corner", w: 1254, h: 1254, sizes, cls, eager: true });

const SLOTS: Record<"hero" | "card" | "catalogue" | "mount" | "faq" | "invitation" | "stage", Piece[]> = {
  hero: [
    { name: "sheet-music", w: 1536, h: 1024, sizes: "160px", cls: "decor-hero-music", eager: true },
    { name: "garland", w: 2172, h: 724, sizes: "(min-width: 1000px) 70vw, 90vw", cls: "decor-hero-garland", eager: true },
    { name: "twine-bow", w: 1254, h: 1254, sizes: "160px", cls: "decor-hero-bow", eager: true },
    { name: "star-gold", w: 1254, h: 1254, sizes: "56px", cls: "decor-hero-star", eager: true },
    { name: "snowflake-cream", w: 1254, h: 1254, sizes: "120px", cls: "decor-hero-flake", eager: true },
    { name: "poinsettia", w: 1254, h: 1254, sizes: "140px", cls: "decor-hero-poinsettia", eager: true },
    { name: "pinecone", w: 1254, h: 1254, sizes: "96px", cls: "decor-hero-pinecone", eager: true },
    { name: "holly-sprig", w: 1254, h: 1254, sizes: "110px", cls: "decor-hero-holly", eager: true },
    { name: "bells", w: 1254, h: 1254, sizes: "110px", cls: "decor-hero-bells", eager: true },
    { name: "candy-cane", w: 1024, h: 1536, sizes: "110px", cls: "decor-hero-cane", eager: true },
  ],
  card: [corner("decor-card-tl", "64px"), corner("decor-card-tr", "64px"), corner("decor-card-br", "64px"), corner("decor-card-bl", "64px")],
  catalogue: [
    { name: "postage-stamp", w: 1024, h: 1536, sizes: "84px", cls: "decor-cat-stamp" },
    { name: "wax-seal", w: 1254, h: 1254, sizes: "64px", cls: "decor-cat-seal" },
    { name: "gingerbread", w: 1024, h: 1536, sizes: "110px", cls: "decor-cat-ginger" },
    { name: "orange-cinnamon", w: 1254, h: 1254, sizes: "115px", cls: "decor-cat-orange" },
    { name: "mitten", w: 1024, h: 1536, sizes: "110px", cls: "decor-cat-mitten" },
    { name: "star-gold", w: 1254, h: 1254, sizes: "44px", cls: "decor-cat-star-a" },
    { name: "star-gold", w: 1254, h: 1254, sizes: "40px", cls: "decor-cat-star-b" },
  ],
  mount: [corner("decor-mount-tl"), corner("decor-mount-br")],
  faq: [
    { name: "baker-twine", w: 2172, h: 724, sizes: "160px", cls: "decor-faq-twine" },
    { name: "snowflake-cream", w: 1254, h: 1254, sizes: "56px", cls: "decor-faq-flake" },
    { name: "holly-sprig", w: 1254, h: 1254, sizes: "110px", cls: "decor-faq-holly" },
    { name: "pinecone", w: 1254, h: 1254, sizes: "96px", cls: "decor-faq-pinecone" },
  ],
  invitation: [
    { name: "poinsettia", w: 1254, h: 1254, sizes: "140px", cls: "decor-invitation-poinsettia" },
    { name: "tag-kraft", w: 1024, h: 1536, sizes: "160px", cls: "decor-invitation-tag" },
  ],
  stage: [corner("decor-stage-corner-a"), corner("decor-stage-corner-b"), { name: "star-gold", w: 1254, h: 1254, sizes: "36px", cls: "decor-stage-star" }],
};

const BULBS: { x: number; c: string; d: string }[] = [
  { x: 45, c: "#fff5d6", d: "0s" },
  { x: 118, c: "#f4c452", d: "0.7s" },
  { x: 192, c: "#c94038", d: "1.4s" },
  { x: 266, c: "#4d8b55", d: "0.3s" },
  { x: 340, c: "#fff5d6", d: "1.9s" },
  { x: 414, c: "#f4c452", d: "0.9s" },
  { x: 488, c: "#c94038", d: "2.2s" },
  { x: 562, c: "#fff5d6", d: "0.5s" },
  { x: 638, c: "#4d8b55", d: "1.6s" },
  { x: 712, c: "#f4c452", d: "1.1s" },
  { x: 786, c: "#c94038", d: "0.2s" },
  { x: 860, c: "#fff5d6", d: "2.0s" },
  { x: 934, c: "#f4c452", d: "0.8s" },
  { x: 1008, c: "#4d8b55", d: "1.5s" },
  { x: 1082, c: "#c94038", d: "0.4s" },
  { x: 1155, c: "#fff5d6", d: "1.8s" },
];

// y on the wire curve M0 6 Q600 60 1200 6
const wireY = (x: number) => { const t = x / 1200; return (1 - t) ** 2 * 6 + 2 * t * (1 - t) * 60 + t * t * 6; };

function FairyLights() {
  return (
    <svg className="fairy-lights" viewBox="0 0 1200 72" aria-hidden="true">
      <path d="M0 6 Q 600 60 1200 6" fill="none" stroke="#223a27" strokeWidth="2.5" />
      {BULBS.map((b, i) => {
        const y = wireY(b.x);
        return (
          <g key={i} className="fairy-bulb" style={{ "--d": b.d } as CSSProperties}>
            <circle cx={b.x} cy={y + 14} r="16" fill={b.c} opacity="0.3" />
            <rect x={b.x - 4} y={y - 3} width="8" height="8" rx="1.5" fill="#223a27" />
            <ellipse cx={b.x} cy={y + 14} rx="7" ry="10" fill={b.c} />
            <ellipse cx={b.x - 2.5} cy={y + 10} rx="2" ry="3.2" fill="#fff" opacity="0.55" />
          </g>
        );
      })}
    </svg>
  );
}

const ORNAMENTS: Record<"hero-ornaments" | "cat-ornament", { name: string; cls: string; eager?: boolean }[]> = {
  "hero-ornaments": [
    { name: "ornament-red", cls: "ornament-hero-a", eager: true },
    { name: "ornament-gold", cls: "ornament-hero-b", eager: true },
    { name: "ornament-plaid", cls: "ornament-hero-c", eager: true },
  ],
  "cat-ornament": [
    { name: "ornament-red", cls: "ornament-cat-a" },
  ],
};

/* Decorative seasonal cut-outs & effects. Renders nothing when SEASON is null. Positioned by app/season-xmas.css. */
export function SeasonDecor({ slot }: { slot: keyof typeof SLOTS | "lights" | keyof typeof ORNAMENTS }) {
  if (!SEASON) return null;
  if (slot === "lights") return <FairyLights />;
  if (slot === "hero-ornaments" || slot === "cat-ornament") {
    return (
      <>
        {ORNAMENTS[slot].map(o => (
          <span key={o.cls} aria-hidden="true" className={`ornament-hang ${o.cls}`}>
            <Image
              src={art(o.name)}
              alt=""
              width={1024}
              height={1536}
              sizes="84px"
              loading={o.eager ? "eager" : "lazy"}
              className="ornament-img"
            />
          </span>
        ))}
      </>
    );
  }
  return (
    <>
      {SLOTS[slot].map(p => (
        <Image
          key={p.cls}
          src={art(p.name)}
          alt=""
          width={p.w}
          height={p.h}
          sizes={p.sizes}
          loading={p.eager ? "eager" : "lazy"}
          aria-hidden="true"
          className={`season-decor ${p.cls}`}
        />
      ))}
      {slot === "mount" ? (
        <svg className="mount-sparkles" viewBox="0 0 120 80" aria-hidden="true">
          <path className="sparkle-star sp-a" d="M104 6l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
          <path className="sparkle-star sp-b" d="M113 18l1.4 3.6 3.6 1.4-3.6 1.4-1.4 3.6-1.4-3.6-3.6-1.4 3.6-1.4z" />
          <path className="sparkle-star sp-c" d="M16 56l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
          <path className="sparkle-star sp-d" d="M8 44l1.3 3.2 3.2 1.3-3.2 1.3-1.3 3.2-1.3-3.2-3.2-1.3 3.2-1.3z" />
        </svg>
      ) : null}
    </>
  );
}
