import Image from "next/image";
import { art, type Season } from "@/lib/season";

type TapeColor = "blue" | "yellow" | "pink";

/* Washi tape raster. Position with the .tape-tl / .tape-tr / .tape-tc helpers in globals.css. */
export function Tape({ color, className = "", season }: { color: TapeColor; className?: string; season?: Season }) {
  return (
    <Image
      src={art(`tape-${color}`, season)}
      alt=""
      width={2172}
      height={724}
      sizes="140px"
      aria-hidden="true"
      className={`tape ${className}`}
    />
  );
}
