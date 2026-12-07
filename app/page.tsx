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
const cardOrder: string[] = ["deeptalk", "krathong", "bouquet", "cake", "crochet", "booth", "tarot", "couple-cards", "valentine", "xmas"];
const liveTypes = new Set<string>(["deeptalk", "krathong", "bouquet", "cake", "crochet", "booth", "tarot", "couple-cards", "xmas"]);
const labels: Partial<Record<FeatureType, { title: string; action: string; detail: string }>> = {
  krathong: { title: "ลอยกระทง", action: "ลอยกระทง", detail: "แต่งกระทง เขียนคำอธิษฐาน แล้วปล่อยให้ลอยไปตามน้ำ" },
  xmas: { title: "คริสต์มาส", action: "ดูของขวัญ", detail: "ห่อกล่อง ผูกโบว์ แล้วรอให้เขาเปิด" },
  valentine: { title: "วาเลนไทน์", action: "ดูการ์ดวาเลนไทน์", detail: "เขียนคำที่อยากบอก แนบรูปคู่ แล้วส่งให้เขาเปิดวันวาเลนไทน์" },
  deeptalk: { title: "ชวนคุยกัน", action: "เลือกการ์ดคำถาม", detail: "บางเรื่องเริ่มจากคำถามเล็ก ๆ ได้ เลือกการ์ดแล้วคุยกันทีละใบ" },
};

// Catalogue photos in /public/scrapbook/gifts/<type>.png (1536x1024). z = zoom inside the mount so the subject fills the frame, o = zoom origin (the subject centre).
// A type missing here falls back to GiftVisual; a new photo with no entry here zooms 1.5 around the centre.
const photos: Record<string, { z: number; o: string }> = {
  deeptalk: { z: 1.8, o: "47% 50%" },
  krathong: { z: 1.3, o: "47% 55%" },
  bouquet: { z: 1.4, o: "51% 48%" },
  cake: { z: 1.15, o: "50% 50%" },
  crochet: { z: 1.15, o: "50% 52%" },
  booth: { z: 1.5, o: "45% 38%" },
  tarot: { z: 1.55, o: "50% 50%" },
  "couple-cards": { z: 1.3, o: "50% 52%" },
  xmas: { z: 1.3, o: "50% 55%" },
  valentine: { z: 1.25, o: "50% 52%" },
};

const questions = [
  { question: "ตอนนี้เริ่มเล่นอะไรได้บ้าง?", answer: "มีการ์ดชวนคุย กระทง เค้ก ช่อดอกไม้ ตุ๊กตาถัก โฟโต้บูธ ไพ่ทาโรต์ และเกมทายใจคู่รัก เลือกแบบที่ชอบแล้วแต่งให้เป็นของคุณได้เลย ส่วนคริสต์มาสและวาเลนไทน์ยังทำอยู่" },
  { question: "ต้องโหลดแอปไหม?", answer: "ไม่ต้องโหลด เปิดในเบราว์เซอร์ได้เลย ใช้ได้ทั้งมือถือ แท็บเล็ต และคอมพิวเตอร์" },
  { question: "ลองดูแบบที่คนรับจะเห็นได้ไหม?", answer: "ได้ ในหน้าชวนคุยกัน ตัวอย่างจะเปลี่ยนตามการ์ดที่เลือก และแสดงแบบที่คนรับเห็น ดูให้พอใจก่อนค่อยกดสร้างลิงก์" },
  { question: "สร้างลิงก์ของขวัญของตัวเองได้หรือยัง?", answer: "ของขวัญที่ติดป้ายพร้อมให้เล่น สร้างได้ทั้งลิงก์และ QR Code แต่งให้พอใจแล้วใส่ชื่อผู้ส่งก่อนสร้างลิงก์ ส่วนเกมทายใจให้เปิดลิงก์เดียวกันคนละเครื่อง" },
];

function orderIndex(type: string) {
  const i = cardOrder.indexOf(type);
  return i === -1 ? cardOrder.length : i;
}

const swipes = ["sticker--blue", "sticker--ghost", "sticker--pea", "sticker--sun"];

// Mounts are order-driven: 1-2 large, 3-4 compact (stacked beside them), the rest a small tilted grid.
type Tier = "lg" | "compact" | "sm";
const tierOf = (i: number): Tier => (i < 2 ? "lg" : i < 4 ? "compact" : "sm");

function photoSizes(i: number) {
  if (i === 0) return "(min-width: 1000px) 30vw, (min-width: 700px) 45vw, 92vw";
  if (i < 2) return "(min-width: 1000px) 30vw, 45vw";
  if (i < 4) return "(min-width: 1000px) 14vw, 45vw";
  return "(min-width: 1000px) 30vw, 45vw";
}

const Heart = () => <svg className="faq-heart" aria-hidden="true" viewBox="0 0 16 16"><path d="M8 13.6C3.6 10.4 2 8 2 5.9 2 4.2 3.2 3 4.8 3c1.2 0 2.3.7 3.2 2 .9-1.3 2-2 3.2-2C12.8 3 14 4.2 14 5.9c0 2.1-1.6 4.5-6 7.7z" /></svg>;

export default async function HomePage() {
  const counts = await getGiftCounts();
  const features = FEATURES.filter(feature => feature.type !== "ask").sort((a, b) => orderIndex(a.type) - orderIndex(b.type));

  function mount(feature: (typeof FEATURES)[number], i: number) {
    const type = feature.type;
    const tier = tierOf(i);
    const mounting = tier !== "sm" || i % 2 === 0 ? "corners" : "washi";
    const copy = labels[type] ?? { title: feature.name, action: `ลอง${feature.name}`, detail: feature.description };
    const count = counts[type] ?? 0;
    const live = liveTypes.has(type);
    const photo = photos[type];
    return <Link key={type} href={`/create/${type}`} style={{ "--n": i } as CSSProperties}
      className={`mount mount--${tier} mount--${mounting}${live ? "" : " mount--soon"}`} aria-label={`${copy.action} — ${feature.name}`}>
      <Scrap color={scrapFor(type) ?? "green"} className="mount-scrap" />
      <div className="mount-frame">
        <div className="mount-photo" style={photo ? { "--z": photo.z, "--o": photo.o } as CSSProperties : undefined}>
          {photo
            ? <Image src={`/scrapbook/gifts/${type}.png`} alt="" width={1536} height={1024} sizes={photoSizes(i)} className="mount-img" />
            : <GiftVisual type={type} />}
        </div>
        {mounting === "corners" ? <SeasonDecor slot="mount" /> : null}
        {i === 0 ? <Image src={art("paperclip")} alt="" width={1024} height={1536} sizes="48px" className="clip mount-clip" aria-hidden="true" /> : null}
        {mounting === "washi" || i === 1 ? <Tape color={i % 2 ? "pink" : "yellow"} className="tape-tc" /> : null}
      </div>
      <div className="mount-label">
        <h3>{copy.title}</h3>
        <p>{copy.detail}</p>
        <div className="mount-meta">
          <span className={`stamp ${live ? "stamp--live" : "stamp--soon"}`} aria-hidden="true">{live ? "พร้อมให้เล่น" : "coming soon"}</span>
          {count > 0 ? (
            <span className="gift-status">ส่งต่อแล้ว <strong className="font-semibold tabular-nums">{count.toLocaleString("th-TH")}</strong> ชิ้น</span>
          ) : null}
          <span className={`sticker sticker--sm ${live ? "sticker--sun sticker--md" : swipes[i % swipes.length]}`}>{live ? "ลองแต่งเลย" : copy.action}</span>
        </div>
      </div>
    </Link>;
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
        <div className="mounts mounts-lead">{features.slice(0, 4).map((f, i) => mount(f, i))}</div>
        {features.length > 4 ? <div className="mounts mounts-grid">{features.slice(4).map((f, i) => mount(f, i + 4))}</div> : null}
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
        <aside className="invite-tag">
          <SeasonDecor slot="invitation" />
          <div className="invite-body">
            <h2>เริ่มจากชวนคุยก่อนก็ได้</h2>
            <p>ไม่ต้องรอวันพิเศษ แค่มีเวลานั่งฟังกัน ก็นับเป็นของขวัญแล้ว</p>
            <Link href="/create/deeptalk" className="sticker sticker--secondary sticker--md">ลองแต่งการ์ดคำถาม</Link>
          </div>
        </aside>
      </div>

      <footer className="album-footer"><Link href="/" className="footer-wordmark">paradisefest</Link><span>ทำเอง ส่งให้คนที่รัก</span></footer>
    </main>
  </>;
}
