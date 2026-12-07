import Image from "next/image";
import type { CSSProperties } from "react";
import Link from "next/link";
import { GiftVisual, Scrap, scrapFor } from "@/components/gift-visual";
import { SeasonDecor } from "@/components/season-decor";
import { Snowfall } from "@/components/snowfall";
import { Tape } from "@/components/tape";
import { SiteHeader } from "@/components/site-header";
import { FEATURES, type FeatureType } from "@/lib/features";
import { getGiftCounts } from "@/lib/gifts";
import { SEASON, art } from "@/lib/season";

// Catalogue order; any feature not listed here (a 5th tile and beyond) follows in FEATURES order.
const cardOrder: string[] = ["krathong", "xmas"];
const labels: Record<FeatureType, { title: string; action: string; pitch: string; bullets: readonly string[] }> = {
  krathong: {
    title: "ลอยกระทง",
    action: "ลองแต่งกระทง",
    pitch: "แต่งกระทง เขียนคำอธิษฐาน แล้วปล่อยให้ลอยไปตามน้ำ",
    bullets: [
      "เลือกแบบกระทงและดอกไม้ตกแต่งได้ตามใจ",
      "เขียนคำอธิษฐานพร้อมชื่อผู้ส่ง",
      "ลอยลงแม่น้ำออนไลน์ไปกับกระทงของคนอื่น",
    ],
  },
  xmas: {
    title: "ของขวัญคริสต์มาส",
    action: "ลองแต่งของขวัญ",
    pitch: "ห่อกล่อง ผูกโบว์ แล้วรอให้เขาแกะดูลูกแก้วหิมะ",
    bullets: [
      "เลือกฉากในลูกแก้ว สีฐาน และสีหิมะ",
      "เลือกกระดาษห่อ สีริบบิ้น และโบว์",
      "ส่งเป็นลิงก์ให้เขาแกะกล่องและเขย่าลูกแก้ว",
    ],
  },
};

const XMAS_MODES = [
  { id: "globe", label: "กล่องของขวัญ + ลูกแก้วหิมะ", img: "/scrapbook/xmas/options/globe.png", live: true },
  { id: "tree", label: "ต้นคริสต์มาส 3D", img: "/scrapbook/xmas/options/tree.png", live: false },
  { id: "booth", label: "บูธคริสต์มาส", img: "/scrapbook/xmas/options/booth.png", live: false },
] as const;

// Catalogue photos in /public/scrapbook/gifts/<type>.png (1536x1024). z = zoom inside the mount so the subject fills the frame, o = zoom origin (the subject centre).
// A type missing here falls back to GiftVisual; a new photo with no entry here zooms 1.5 around the centre.
const photos: Record<string, { z: number; o: string }> = {
  krathong: { z: 1.3, o: "47% 55%" },
  xmas: { z: 1.3, o: "50% 55%" },
};

const questions = [
  { question: "ตอนนี้เริ่มเล่นอะไรได้บ้าง?", answer: "มีกระทงลอยออนไลน์ และของขวัญคริสต์มาสที่ห่อกล่องผูกโบว์พร้อมลูกแก้วหิมะ เลือกแบบที่ชอบแล้วแต่งให้เป็นของคุณได้เลย" },
  { question: "ต้องโหลดแอปไหม?", answer: "ไม่ต้องโหลด เปิดในเบราว์เซอร์ได้เลย ใช้ได้ทั้งมือถือ แท็บเล็ต และคอมพิวเตอร์" },
  { question: "ลองดูแบบที่คนรับจะเห็นได้ไหม?", answer: "ได้ ในหน้าแต่งของขวัญ ตัวอย่างจะเปลี่ยนตามที่เลือก และแสดงแบบที่คนรับเห็น ดูให้พอใจก่อนค่อยกดสร้างลิงก์" },
  { question: "สร้างลิงก์ของขวัญของตัวเองได้หรือยัง?", answer: "ของขวัญที่ติดป้ายพร้อมให้เล่น สร้างได้ทั้งลิงก์และ QR Code แต่งให้พอใจแล้วใส่ชื่อผู้ส่งก่อนสร้างลิงก์" },
];

function orderIndex(type: string) {
  const i = cardOrder.indexOf(type);
  return i === -1 ? cardOrder.length : i;
}

const Heart = () => <svg className="faq-heart" aria-hidden="true" viewBox="0 0 16 16"><path d="M8 13.6C3.6 10.4 2 8 2 5.9 2 4.2 3.2 3 4.8 3c1.2 0 2.3.7 3.2 2 .9-1.3 2-2 3.2-2C12.8 3 14 4.2 14 5.9c0 2.1-1.6 4.5-6 7.7z" /></svg>;

export default async function HomePage() {
  const counts = await getGiftCounts();
  const features = [...FEATURES].sort((a, b) => orderIndex(a.type) - orderIndex(b.type));

  function spread(feature: (typeof FEATURES)[number], i: number) {
    const type = feature.type;
    const copy = labels[type];
    const count = counts[type] ?? 0;
    const photo = photos[type];
    const mirror = i % 2 === 1;
    return (
      <article key={type} className={`spread spread--${type}${mirror ? " spread--mirror" : ""}`}>
        <div className="spread-photo">
          <Link href={`/create/${type}`} tabIndex={-1} aria-hidden="true" style={{ "--n": i } as CSSProperties} className="mount mount--corners">
            <Scrap color={scrapFor(type) ?? "green"} className="mount-scrap" />
            <div className="mount-frame">
              <div className="mount-photo" style={photo ? { "--z": photo.z, "--o": photo.o } as CSSProperties : undefined}>
                {photo
                  ? <Image src={`/scrapbook/gifts/${type}.png`} alt="" width={1536} height={1024} sizes="(min-width: 1000px) 45vw, (min-width: 700px) 48vw, 90vw" className="mount-img" />
                  : <GiftVisual type={type} />}
              </div>
              <SeasonDecor slot="mount" />
              {i === 0 ? <Image src={art("paperclip")} alt="" width={1024} height={1536} sizes="48px" className="clip mount-clip" aria-hidden="true" /> : null}
              <Tape color={i % 2 ? "pink" : "yellow"} className="tape-tc" />
            </div>
          </Link>
        </div>

        <div className="spread-notes">
          <h3>{copy.title}</h3>
          <p className="spread-pitch">{copy.pitch}</p>
          <ul className="spread-bullets">
            {copy.bullets.map(line => <li key={line}><Heart /><span>{line}</span></li>)}
          </ul>

          {type === "xmas" ? (
            <div className="xmas-polaroids" aria-label="รูปแบบของขวัญคริสต์มาส">
              {XMAS_MODES.map(m => m.live ? (
                <Link key={m.id} href="/create/xmas" className="polaroid-mini">
                  <span className="polaroid-mini-frame">
                    <Image src={m.img} alt="" width={240} height={160} sizes="(min-width: 700px) 140px, 28vw" />
                  </span>
                  <span className="polaroid-mini-cap">{m.label}</span>
                </Link>
              ) : (
                <div key={m.id} className="polaroid-mini polaroid-mini--soon">
                  <span className="polaroid-mini-frame">
                    <Image src={m.img} alt="" width={240} height={160} sizes="(min-width: 700px) 140px, 28vw" />
                    <span className="polaroid-soon-tag">เร็ว ๆ นี้</span>
                  </span>
                  <span className="polaroid-mini-cap">{m.label}</span>
                </div>
              ))}
            </div>
          ) : null}

          <div className="spread-actions">
            <Link href={`/create/${type}`} className="sticker sticker--primary sticker--md">{copy.action}</Link>
            {count > 0 ? (
              <span className="gift-status">ส่งต่อแล้ว <strong className="font-semibold tabular-nums">{count.toLocaleString("th-TH")}</strong> ชิ้น</span>
            ) : null}
          </div>
        </div>
      </article>
    );
  }

  return <>
    {SEASON === "xmas" ? <Snowfall /> : null}
    <SiteHeader />
    <main id="main-content" className="album-stack">
      <section className="album album-hero" style={{ "--i": 0 } as CSSProperties} aria-labelledby="home-title">
        <SeasonDecor slot="lights" />
        <SeasonDecor slot="hero-ornaments" />
        <Scrap color="red" className="hero-scrap hero-scrap--red" />
        <Scrap color="green" className="hero-scrap hero-scrap--green" />
        <Scrap color="blue" className="hero-scrap hero-scrap--plaid" />
        <div className="hero-card-wrap">
          <div className="hero-card">
            <SeasonDecor slot="card" />
            <h1 id="home-title">ส่ง<mark>ความรู้สึกดี ๆ</mark><br />ที่คุณทำเองกับมือ</h1>
            <span className="hero-rule" aria-hidden="true" />
            <p>ของขวัญออนไลน์ชิ้นเล็ก ๆ สำหรับ<span className="wavy">คนสำคัญของคุณ</span></p>
            <Link href="#activities" className="sticker sticker--primary sticker--lg">เลือกของขวัญ</Link>
          </div>
        </div>
        <SeasonDecor slot="hero" />
        <Image src={art("dried-flowers-a")} alt="" width={1024} height={1536} sizes="110px" className="hero-art hero-art--sprig" aria-hidden="true" />
        <Image src={art("daisy")} alt="" width={1254} height={1254} sizes="130px" className="hero-art hero-art--daisy" aria-hidden="true" />
        <Tape color="yellow" className="hero-tape hero-tape--a" />
        <Tape color="blue" className="hero-tape hero-tape--b" />
      </section>

      <section id="activities" className="album album-catalogue" style={{ "--i": 1 } as CSSProperties} aria-labelledby="catalogue-title">
        <SeasonDecor slot="lights" />
        <SeasonDecor slot="cat-ornament" />
        <SeasonDecor slot="catalogue" />
        <h2 id="catalogue-title" className="catalogue-title">
          <span className="title-text">เลือกของขวัญ</span>
          <svg className="doodle title-sprig" viewBox="0 0 120 40" aria-hidden="true">
            <path d="M24 21C12 10 6 16 10 22c3 5 11 1 14-1 3-2 11-9 14-4s-6 10-14 4" stroke="var(--tomato-ink)" strokeWidth="2.2" />
            <path d="M24 21c-4 6-8 11-13 14m13-14c5 6 10 10 16 13" stroke="var(--tomato-ink)" strokeWidth="2.2" />
            <path d="M38 20q30-5 72-8M50 18l-5-7m5 7-3 7m17-9-5-8m5 8-3 7m17-8-5-8m5 8-3 7m17-9-5-7m5 7-3 7m15-8-4-6m4 6-2 6" stroke="#2f5a3a" strokeWidth="2" />
          </svg>
        </h2>
        <div className="spreads">{features.map((f, i) => spread(f, i))}</div>
      </section>

      <div className="album album-help" style={{ "--i": 2 } as CSSProperties}>
        <SeasonDecor slot="lights" />
        <section className="faq-sheet" aria-labelledby="faq-title">
          <SeasonDecor slot="faq" />
          <h2 id="faq-title" className="faq-title">คำถามที่น่าจะมีคนถาม</h2>
          <div className="faq-list">{questions.map(item => <details key={item.question}>
            <summary><span className="faq-q"><Heart />{item.question}</span><svg aria-hidden="true" viewBox="0 0 16 16" fill="none"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" /></svg></summary>
            <p>{item.answer}</p>
          </details>)}</div>
        </section>
      </div>

      <footer className="album-footer"><Link href="/" className="footer-wordmark">paradisefest</Link><span>ทำเอง ส่งให้คนที่รัก</span></footer>
    </main>
  </>;
}
