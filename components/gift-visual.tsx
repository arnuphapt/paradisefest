import Image from "next/image";
import type { ReactNode } from "react";
import type { FeatureType } from "@/lib/features";
import { art } from "@/lib/season";

/* Collage art, one keepsake per gift: real cut-out rasters from /public/scrapbook,
   plus an authored ink doodle for any gift type without a cut-out yet. */
const INK = "#1d1a17";

const SIZES = "(min-width: 1000px) 28vw, 80vw";

type Cutout = { src: string; w: number; h: number };
const CUTOUTS: Partial<Record<FeatureType, Cutout>> = {
  xmas: { src: art("gift-box"), w: 1254, h: 1254 },
};

const SCRAPS = {
  red: art("scrap-red"),
  blue: art("scrap-blue"),
  green: art("scrap-green"),
  pink: art("scrap-pink"),
} as const;

export type ScrapColor = keyof typeof SCRAPS;

/* Which torn construction-paper scrap sits behind a gift; unknown (new) types get pink. */
export function scrapFor(type: string): ScrapColor | null {
  if (type === "xmas") return "green";
  if (type === "krathong") return null;
  return "pink";
}

export function Scrap({ color, className = "" }: { color: ScrapColor; className?: string }) {
  return (
    <Image
      src={SCRAPS[color]}
      alt=""
      width={1536}
      height={1024}
      sizes="(min-width: 1000px) 45vw, 100vw"
      aria-hidden="true"
      className={`scrap-img ${className}`}
    />
  );
}

function StarArt() {
  return (
    <svg viewBox="0 0 240 200" aria-hidden="true">
      <path className="doodle" fill="#fdfdfb" d="M120 28l22 48 52 6-38 36 10 52-46-26-46 26 10-52-38-36 52-6z" />
      <path className="doodle" stroke={INK} d="M34 40l4 9 9 3-9 3-4 9-4-9-9-3 9-3z" />
    </svg>
  );
}

function Polaroid() {
  return (
    <div className="polaroid">
      <Image src="/scrapbook/krathong-photo.png" alt="" width={1448} height={1086} sizes={SIZES} />
    </div>
  );
}

export function GiftVisual({ type }: { type: FeatureType | string }) {
  let art: ReactNode;
  const cutout = CUTOUTS[type as FeatureType];
  if (type === "krathong") art = <Polaroid />;
  else if (cutout) art = <Image src={cutout.src} alt="" width={cutout.w} height={cutout.h} sizes={SIZES} />;
  else art = <StarArt />;
  return (
    <div className={`gift-art gift-art--${type}`} aria-hidden="true">
      {art}
    </div>
  );
}
