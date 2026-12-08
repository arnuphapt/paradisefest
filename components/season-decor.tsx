import Image from "next/image";
import { art, type Season } from "@/lib/season";

type Piece = { name: string; w: number; h: number; sizes: string; cls: string; eager?: boolean };

const corner = (cls: string, sizes = "56px"): Piece => ({ name: "photo-corner", w: 1254, h: 1254, sizes, cls, eager: true });

const SLOTS: Record<"stage", Piece[]> = {
  stage: [corner("decor-stage-corner-a"), corner("decor-stage-corner-b"), { name: "star-gold", w: 1254, h: 1254, sizes: "36px", cls: "decor-stage-star" }],
};

/* Decorative seasonal cut-outs. Renders nothing without a season. Positioned by app/season-xmas.css. */
export function SeasonDecor({ slot, season }: { slot: keyof typeof SLOTS; season?: Season }) {
  if (!season) return null;
  return (
    <>
      {SLOTS[slot].map(p => (
        <Image
          key={p.cls}
          src={art(p.name, season)}
          alt=""
          width={p.w}
          height={p.h}
          sizes={p.sizes}
          loading={p.eager ? "eager" : "lazy"}
          aria-hidden="true"
          className={`season-decor ${p.cls}`}
        />
      ))}
    </>
  );
}
