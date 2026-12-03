import Image from "next/image";
import type { ReactNode } from "react";
import type { FeatureType } from "@/lib/features";

/* Collage art, one keepsake per gift: real cut-out rasters from /public/scrapbook,
   plus authored ink doodles for deeptalk and for any gift type without a cut-out yet. */
const INK = "#1d1a17";

const SIZES = "(min-width: 1000px) 28vw, 80vw";

type Cutout = { src: string; w: number; h: number };
const CUTOUTS: Partial<Record<FeatureType, Cutout>> = {
  xmas: { src: "/scrapbook/gift-box.png", w: 1254, h: 1254 },
  cake: { src: "/gift-assets/cake/assets/images/home/cake-6bnm9j6b.webp", w: 640, h: 582 },
  bouquet: { src: "/gift-assets/bouquet/promo.webp", w: 804, h: 1503 },
  crochet: { src: "/gift-assets/crochet/assets/images/home/bear.webp", w: 560, h: 633 },
  booth: { src: "/gift-assets/photobooth/assets/images/booths/purikura.webp", w: 720, h: 955 },
};

const SCRAPS = {
  red: "/scrapbook/scrap-red.png",
  blue: "/scrapbook/scrap-blue.png",
  green: "/scrapbook/scrap-green.png",
  pink: "/scrapbook/scrap-pink.png",
} as const;

export type ScrapColor = keyof typeof SCRAPS;

/* Which torn construction-paper scrap sits behind a gift; unknown (new) types get pink. */
export function scrapFor(type: string): ScrapColor | null {
  if (type === "deeptalk") return "red";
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

function ChatDoodle() {
  return (
    <svg viewBox="0 0 150 100" aria-hidden="true">
      <path className="doodle" fill="#fdfdfb" d="M8 12q0-8 8-8h60q8 0 8 8v30q0 8-8 8H40L24 64V50h-8q-8 0-8-8z" />
      <path className="doodle" strokeWidth={2.5} d="M30 27h.1M46 27h.1M62 27h.1" />
      <path className="doodle" fill="#f5a3c7" d="M92 40q0-7 7-7h38q7 0 7 7v22q0 7-7 7h-4v13l-14-13H99q-7 0-7-7z" />
      <path className="doodle" strokeWidth={2.5} fill="#fdfdfb" d="M119 62c-9-6-14-10-10-15 3-3 7-1 10 3 3-4 7-6 10-3 4 5-1 9-10 15z" />
    </svg>
  );
}

function HeartDoodle() {
  return (
    <svg viewBox="0 0 150 110" aria-hidden="true">
      <path className="doodle" fill="#fdfdfb" d="M10 30q0-8 8-8h114q8 0 8 8v62q0 8-8 8H18q-8 0-8-8z" />
      <path className="doodle" d="M10 30l65 40 65-40" />
      <path className="doodle" strokeWidth={2.5} fill="#e8503a" d="M75 62c-14-9-22-16-16-24 5-5 12-2 16 5 4-7 11-10 16-5 6 8-2 15-16 24z" />
    </svg>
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
  else if (type === "deeptalk") art = <ChatDoodle />;
  else if (type === "valentine" || type === "ask") art = <HeartDoodle />;
  else if (type === "tarot") art = <div className="catalogue-tarot">{[17, 6, 19].map(id => <Image key={id} src={`/gift-assets/tarot/assets/tarot/full/${String(id).padStart(2, "0")}.webp`} alt="" width={240} height={408} sizes="120px" />)}</div>;
  else if (type === "couple-cards") art = <div className="catalogue-tarot">{["light", "memory", "deep"].map(theme => <Image key={theme} src={`/gift-assets/couple-cards/vectors/card-back-${theme}.svg`} alt="" width={250} height={350} sizes="120px" />)}</div>;
  else if (cutout)art = <Image src={cutout.src} alt="" width={cutout.w} height={cutout.h} sizes={SIZES} />;
  else art = <StarArt />;
  return (
    <div className={`gift-art gift-art--${type}`} aria-hidden="true">
      {art}
    </div>
  );
}
