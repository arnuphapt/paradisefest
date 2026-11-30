import Image from "next/image";
import type { CSSProperties } from "react";
import Link from "next/link";
import { GiftVisual, Scrap, scrapFor } from "@/components/gift-visual";
import { Tape } from "@/components/tape";
import { SiteHeader } from "@/components/site-header";
import { FEATURES, type FeatureType } from "@/lib/features";
import { getGiftCounts } from "@/lib/gifts";

// Catalogue order; any feature not listed here (a 7th tile and beyond) follows in FEATURES order.
const cardOrder: string[] = ["deeptalk", "xmas", "krathong", "bouquet", "tarot", "booth"];
const liveTypes = new Set<string>(["deeptalk", "krathong"]);
const labels: Record<FeatureType, { title: string; action: string; detail: string }> = {
  krathong: { title: "ลอยกระทง", action: "ลอยกระทง", detail: "ประกอบกระทง เขียนคำอธิษฐาน แล้วส่งความปรารถนาดีไปกับสายน้ำ" },
  bouquet: { title: "ช่อดอกไม้", action: "ดูช่อดอกไม้", detail: "เลือกดอกไม้ทีละก้าน กระดาษห่อ ริบบิ้น และคำที่อยากบอกเขา" },
  xmas: { title: "คริสต์มาส", action: "ดูของขวัญ", detail: "ห่อความรู้สึกดี ๆ ใส่กล่อง ผูกโบว์ แล้วรอให้เขาเปิด" },
  tarot: { title: "ไพ่ทาโรต์", action: "ดูสำรับไพ่", detail: "พักสักนิด ตั้งคำถามในใจ แล้วเปิดไพ่ค้นหาคำตอบ" },
  booth: { title: "โฟโต้บูธ", action: "ดูตู้ถ่ายรูป", detail: "เก็บสี่ช็อตที่เป็นเรา แต่งแถบรูป แล้วส่งความทรงจำให้กัน" },
  deeptalk: { title: "ชวนคุยกัน", action: "เลือกการ์ดคำถาม", detail: "บางเรื่องเริ่มได้ด้วยคำถามเล็ก ๆ เลือกการ์ด แล้วเปิดใจทีละใบ" },
};

const questions = [
  { question: "ตอนนี้เริ่มเล่นอะไรได้บ้าง?", answer: "ลองแต่งชุดการ์ด deeptalk ได้เลย เลือกหมวดความรัก เพื่อน หรือครอบครัว ใส่ชื่อและข้อความ แล้วเปิดการ์ดในตัวอย่างได้ หรือประกอบกระทง เขียนคำอธิษฐาน แล้วลอยลงแม่น้ำยามค่ำคืนได้ ส่วนของขวัญประเภทอื่นกำลังเตรียมให้ใช้งาน" },
  { question: "ต้องโหลดแอปไหม?", answer: "เปิดผ่านเบราว์เซอร์ได้เลย ทั้งบนมือถือ แท็บเล็ต และคอมพิวเตอร์" },
  { question: "ลองดูแบบที่คนรับจะเห็นได้ไหม?", answer: "ได้ ดูตัวอย่างสดแบบที่ผู้รับจะเห็นได้ทันทีขณะเลือกการ์ดคำถามในหน้าชวนคุยกัน ก่อนกดสร้างลิงก์ส่งต่อ" },
  { question: "สร้างลิงก์ของขวัญของตัวเองได้หรือยัง?", answer: "สร้างลิงก์และ QR Code สำหรับการ์ด deeptalk และกระทงลอยน้ำได้แล้ววันนี้ ส่วนของขวัญและกิจกรรมประเภทอื่นกำลังทยอยเปิดให้ใช้งาน" },
];

function orderIndex(type: string) {
  const i = cardOrder.indexOf(type);
  return i === -1 ? cardOrder.length : i;
}

type Role = "feature" | "ticket" | "page";
const swipes = ["sticker--blue", "sticker--ghost", "sticker--pea", "sticker--sun"];

export default async function HomePage() {
  const counts = await getGiftCounts();
  const features = [...FEATURES].sort((a, b) => orderIndex(a.type) - orderIndex(b.type));

  // First entry is the clipped feature, second the ticket stub; the rest are collaged on the right page.
  function keepsake(feature: (typeof FEATURES)[number], i: number) {
    const type = feature.type;
    const role: Role = i === 0 ? "feature" : i === 1 ? "ticket" : "page";
    const copy = labels[type] ?? { title: feature.name, action: "ดูรายละเอียด", detail: feature.description };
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
        <span className={`gift-status ${live ? "gift-status--ready" : ""}`}>{live ? (type === "krathong" ? "แต่งกระทงแล้วลอยได้เลย" : "ลองแต่งและเปิดการ์ดได้แล้ว") : "กำลังเตรียมให้ใช้งาน"}</span>
        <span className={`sticker sticker--sm ${live ? "sticker--sun sticker--md" : swipes[i % swipes.length]}`}>{live ? "ลองแต่งเลย →" : `${copy.action} →`}</span>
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
        <span className="margin-note" aria-hidden="true">เล่นได้แล้ววันนี้
          <svg viewBox="0 0 60 50" className="doodle"><path d="M52 44C30 46 12 34 8 8m0 0-2 14m2-14 13 6" /></svg>
        </span>
      </> : <>
        {role === "ticket" ? null : <Tape color={type === "krathong" ? "yellow" : type === "tarot" ? "blue" : "pink"} className={type === "bouquet" ? "tape-tr" : "tape-tc"} />}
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
                <p>ของขวัญออนไลน์ชิ้นเล็ก ๆ สำหรับ<span className="wavy">คนที่มีความหมายกับคุณ</span></p>
              </div>
            </div>
            <svg className="hero-burst doodle" viewBox="0 0 60 60" aria-hidden="true" stroke="#f6d33c" strokeWidth="5"><path d="M10 40l12-10M24 18l6-14M42 26l14-8" /></svg>
          </section>
          {features.slice(0, 2).map((f, i) => keepsake(f, i))}
          <Image src="/scrapbook/dried-flowers-a.png" alt="" width={1024} height={1536} sizes="120px" className="press press--left" aria-hidden="true" />
        </div>
        <section aria-label="เลือกของขวัญและกิจกรรม" className="page-right">
          {features.slice(2).map((f, i) => keepsake(f, i + 2))}
        </section>
        <section className="home-help" aria-labelledby="faq-title">
          <h2 id="faq-title" className="section-title">เรื่องที่คุณอาจอยากรู้</h2>
          <div className="faq-list">{questions.map(item => <details key={item.question}>
            <summary>{item.question}<svg aria-hidden="true" viewBox="0 0 16 16" fill="none"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" /></svg></summary>
            <p>{item.answer}</p>
          </details>)}</div>
        </section>
        <aside className="home-invitation"><Tape color="blue" className="tape-tc" /><h2>เริ่มจากบทสนทนาดี ๆ</h2><p>ไม่ต้องรอวันพิเศษ บางทีแค่มีเวลาฟังกัน<br className="hidden sm:block" />ก็เป็นของขวัญที่ดีแล้ว</p>
          <Link href="/create/deeptalk" className="sticker sticker--secondary sticker--md">ลองแต่งการ์ดคำถาม</Link>
        </aside>
      </div>
      <footer className="site-footer"><Link href="/" className="footer-wordmark">paradisefest</Link><span>ทำด้วยใจ ส่งให้คนสำคัญ</span></footer>
    </main>
  </>;
}
