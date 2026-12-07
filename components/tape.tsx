import Image from "next/image";
import { art } from "@/lib/season";

const SRC = {
  blue: art("tape-blue"),
  yellow: art("tape-yellow"),
  pink: art("tape-pink"),
} as const;

/* Washi tape raster. Position with the .tape-tl / .tape-tr / .tape-tc helpers in globals.css. */
export function Tape({ color, className = "" }: { color: keyof typeof SRC; className?: string }) {
  return (
    <Image
      src={SRC[color]}
      alt=""
      width={2172}
      height={724}
      sizes="140px"
      aria-hidden="true"
      className={`tape ${className}`}
    />
  );
}
