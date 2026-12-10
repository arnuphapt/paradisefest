import Image from "next/image";
import Link from "next/link";
import { XmasCountdown } from "./xmas-countdown";

export type XmasModeId = "tree" | "booth" | "globe";

export const XMAS_EVENT_MODES: readonly { id: XmasModeId; label: string; img: string }[] = [
  { id: "tree", label: "ต้นคริสต์มาส", img: "/scrapbook/xmas/event/tree.png" },
  { id: "booth", label: "บูธคริสต์มาส", img: "/scrapbook/xmas/event/booth.png" },
  { id: "globe", label: "กล่องของขวัญ + ลูกแก้วหิมะ", img: "/scrapbook/xmas/event/gift.png" },
];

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

export function XmasModeScene() {
  return (
    <section className="xmas-scene-picker">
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
          <XmasCountdown />
        </header>

        <nav className="xmas-scene-nav" aria-label="เลือกของขวัญคริสต์มาส">
          <div className="xmas-scene-options">
            {XMAS_EVENT_MODES.map(m => (
              <Link key={m.id} href={`/create/xmas/${m.id}`} className="xmas-scene-option">
                <span className="xmas-scene-sticker">
                  <Image src={m.img} alt="" width={900} height={1200} sizes="(max-width: 699px) 38vw, 26vw" priority />
                </span>
                <span className="xmas-scene-tag">
                  <span className="xmas-scene-tape" aria-hidden="true" />
                  <GoldStar />
                  <span className="xmas-scene-label">{m.label}</span>
                </span>
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </section>
  );
}
