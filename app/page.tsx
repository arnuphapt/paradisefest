import Image from "next/image";
import type { CSSProperties } from "react";
import Link from "next/link";
import { GiftVisual, Scrap, scrapFor } from "@/components/gift-visual";
import { Tape } from "@/components/tape";
import { SiteHeader } from "@/components/site-header";
import { FEATURES, type FeatureType } from "@/lib/features";
import { getGiftCounts } from "@/lib/gifts";

// Catalogue order; any feature not listed here (a 5th tile and beyond) follows in FEATURES order.
const cardOrder: string[] = ["deeptalk", "krathong", "bouquet", "cake", "crochet", "booth", "tarot", "couple-cards", "valentine", "xmas"];
const liveTypes = new Set<string>(["deeptalk", "krathong", "bouquet", "cake", "crochet", "booth", "tarot", "couple-cards"]);
const labels: Partial<Record<FeatureType, { title: string; action: string; detail: string }>> = {
  krathong: { title: "ลอยกระทง", action: "ลอยกระทง", detail: "แต่งกระทง เขียนคำอธิษฐาน แล้วปล่อยให้ลอยไปตามน้ำ" },
  xmas: { title: "คริสต์มาส", action: "ดูของขวัญ", detail: "ห่อกล่อง ผูกโบว์ แล้วรอให้เขาเปิด" },
  valentine: { title: "วาเลนไทน์", action: "ดูการ์ดวาเลนไทน์", detail: "เขียนคำที่อยากบอก แนบรูปคู่ แล้วส่งให้เขาเปิดวันวาเลนไทน์" },
  deeptalk: { title: "ชวนคุยกัน", action: "เลือกการ์ดคำถาม", detail: "บางเรื่องเริ่มจากคำถามเล็ก ๆ ได้ เลือกการ์ดแล้วคุยกันทีละใบ" },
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

type Role = "feature" | "ticket" | "page";
const swipes = ["sticker--blue", "sticker--ghost", "sticker--pea", "sticker--sun"];

export default async function HomePage() {
  const counts = await getGiftCounts();
  const features = FEATURES.filter(feature => feature.type !== "ask").sort((a, b) => orderIndex(a.type) - orderIndex(b.type));

  // First entry is the clipped feature, xmas the ticket stub; the rest are collaged as pages.
  function keepsake(feature: (typeof FEATURES)[number], i: number) {
    const type = feature.type;
    const role: Role = i === 0 ? "feature" : type === "xmas" || type === "valentine" ? "ticket" : "page";
    const copy = labels[type] ?? { title: feature.name, action: `ลอง${feature.name}`, detail: feature.description };
    const count = counts[type] ?? 0;
    const live = liveTypes.has(type);
    const scrap = scrapFor(type);
    const body = <>
      <h2>{copy.title}</h2>
      <p>{copy.detail}</p>
      <div className="keepsake-meta">
        <span className={`stamp ${live ? "stamp--live" : "stamp--soon"}`} aria-hidden="true">{live ? "พร้อมให้เล่น" : "coming soon"}</span>
        {count > 0 ? (
          <span className="gift-status">ส่งต่อแล้ว <strong className="font-semibold tabular-nums">{count.toLocaleString("th-TH")}</strong> ชิ้น</span>
        ) : null}
        <span className={`gift-status ${live ? "gift-status--ready" : ""}`}>{live ? (type === "krathong" ? "แต่งกระทงแล้วลอยได้เลย" : type === "deeptalk" ? "ลองแต่งและเปิดการ์ดได้แล้ว" : "แต่งแล้วส่งลิงก์ให้เขาได้เลย") : "กำลังทำอยู่"}</span>
        <span className={`sticker sticker--sm ${live ? "sticker--sun sticker--md" : swipes[i % swipes.length]}`}>{live ? "ลองแต่งเลย" : copy.action}</span>
      </div>
    </>;
    return <Link key={type} href={`/create/${type}`} style={{ "--n": i } as CSSProperties}
      className={`keepsake keepsake--${role} keepsake--${type}`} aria-label={`${copy.action} — ${feature.name}`}>
      {scrap ? <Scrap color={scrap} className="keepsake-scrap" /> : null}
      {role === "feature" ? <>
        <span className="deck-card deck-card--b" aria-hidden="true" />
        <span className="deck-card deck-card--a" aria-hidden="true" />
        <Image src="/scrapbook/paperclip.png" alt="" width={1024} height={1536} sizes="48px" className="clip" aria-hidden="true" />
        <Tape color="yellow" className="tape-tc" />
        <div className="keepsake-label keepsake-label--card">
          {body}
          <div className="keepsake-art"><GiftVisual type={type} /></div>
        </div>
      </> : <>
        {role === "ticket" ? null : <Tape color={type === "krathong" ? "yellow" : "blue"} className="tape-tc" />}
        <div className="keepsake-art"><GiftVisual type={type} /></div>
        <div className="keepsake-label strip"><div className="strip-paper">{body}</div></div>
      </>}
    </Link>;
  }

  return <>
    <SiteHeader />
    <main id="main-content" className="home-main" data-spread>
      <div className="spread">
        <div className="page-left">
          <section className="hero" aria-labelledby="home-title">
            <div className="strip hero-strip">
              <Tape color="blue" className="tape-tl" />
              <div className="strip-paper">
                <h1 id="home-title">ส่ง<mark>ความรู้สึกดี ๆ</mark><br />ที่คุณทำเองกับมือ</h1>
                <p>ของขวัญออนไลน์ชิ้นเล็ก ๆ สำหรับ<span className="wavy">คนสำคัญของคุณ</span></p>
              </div>
            </div>
            <svg className="hero-burst doodle" viewBox="0 0 60 60" aria-hidden="true" stroke="#f6d33c" strokeWidth="5"><path d="M10 40l12-10M24 18l6-14M42 26l14-8" /></svg>
          </section>
          <span className="margin-note margin-note--live" aria-hidden="true">เล่นได้แล้ววันนี้
            <svg viewBox="0 0 60 50" className="doodle"><path d="M52 44C30 46 12 34 8 8m0 0-2 14m2-14 13 6" /></svg>
          </span>
          {keepsake(features[1], 1)}
          {features.slice(2).filter((_, i) => i % 2 === 0).map(f => keepsake(f, features.indexOf(f)))}
          <Image src="/scrapbook/dried-flowers-a.png" alt="" width={1024} height={1536} sizes="120px" className="press press--left" aria-hidden="true" />
          <section className="home-help" aria-labelledby="faq-title">
            <h2 id="faq-title" className="section-title">คำถามที่น่าจะมีคนถาม</h2>
            <div className="faq-list">{questions.map(item => <details key={item.question}>
              <summary>{item.question}<svg aria-hidden="true" viewBox="0 0 16 16" fill="none"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" /></svg></summary>
              <p>{item.answer}</p>
            </details>)}</div>
          </section>
        </div>
        <section id="activities" aria-label="เลือกของขวัญและกิจกรรม" className="page-right">
          {keepsake(features[0], 0)}
          <span className="margin-note margin-note--soon" aria-hidden="true">เลือกให้คนที่คิดถึง</span>
          {features.slice(2).filter((_, i) => i % 2 === 1).map(f => keepsake(f, features.indexOf(f)))}
          <aside className="home-invitation"><Tape color="blue" className="tape-tc" /><h2>เริ่มจากชวนคุยก่อนก็ได้</h2><p>ไม่ต้องรอวันพิเศษ แค่มีเวลานั่งฟังกัน<br className="hidden sm:block" />ก็นับเป็นของขวัญแล้ว</p>
            <Link href="/create/deeptalk" className="sticker sticker--secondary sticker--md">ลองแต่งการ์ดคำถาม</Link>
          </aside>
        </section>
      </div>
      <footer className="site-footer"><Link href="/" className="footer-wordmark">paradisefest</Link><span>ทำเอง ส่งให้คนที่รัก</span></footer>
    </main>
  </>;
}
