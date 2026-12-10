"use client";
import { useEffect, type ReactNode } from "react";

/**
 * Receipt-printer housing with the photo strip sliding out of its slot (assets: public/scrapbook/xmas/booth).
 * Layers: the housing, then the paper clipped to start at the slot line so it slides out of the slot and over the lower lip. All geometry is in cqw of the 1800px-wide asset (see activities.css, .bp-*).
 * `onPrinted` fires when the slide ends (immediately under reduced motion). Remount (key) to print again.
 */
export function BoothPrinter({ children, onPrinted }: { children: ReactNode; onPrinted?: () => void }) {
  useEffect(() => {
    if (onPrinted && matchMedia("(prefers-reduced-motion: reduce)").matches) onPrinted();
  }, [onPrinted]);
  return (
    <div className="bp">
      <img className="bp-housing" src="/scrapbook/xmas/booth/printer.png" alt="" width={1800} height={520} />
      <div className="bp-clip">
        <div className="bp-feed" onAnimationEnd={e => { if (e.target === e.currentTarget) onPrinted?.(); }}>{children}</div>
      </div>
    </div>
  );
}
