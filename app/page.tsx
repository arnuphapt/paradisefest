import Link from "next/link";
import { GiftVisual } from "@/components/gift-visual";
import { SiteHeader } from "@/components/site-header";
import { FEATURES, type FeatureType } from "@/lib/features";
import { getGiftCounts } from "@/lib/gifts";

const cardOrder: FeatureType[] = ["krathong", "xmas", "bouquet", "tarot", "booth", "deeptalk"];
const labels: Record<FeatureType, { title: string; action: string; detail: string }> = {
  krathong: { title: "ลอยกระทง", action: "ดูกระทง", detail: "ประกอบกระทง เขียนคำอธิษฐาน แล้วส่งความปรารถนาดีไปกับสายน้ำ" },
  bouquet: { title: "ช่อดอกไม้", action: "ดูช่อดอกไม้", detail: "เลือกดอกไม้ทีละก้าน กระดาษห่อ ริบบิ้น และคำที่อยากบอกเขา" },
  xmas: { title: "คริสต์มาส", action: "ดูของขวัญ", detail: "ห่อความรู้สึกดี ๆ ใส่กล่อง ผูกโบว์ แล้วรอให้เขาเปิด" },
  tarot: { title: "ไพ่ทาโรต์", action: "ดูสำรับไพ่", detail: "พักสักนิด ตั้งคำถามในใจ แล้วเปิดไพ่ค้นหาคำตอบ" },
  booth: { title: "โฟโต้บูธ", action: "ดูตู้ถ่ายรูป", detail: "เก็บสี่ช็อตที่เป็นเรา แต่งแถบรูป แล้วส่งความทรงจำให้กัน" },
  deeptalk: { title: "ชวนคุยกัน", action: "เลือกการ์ดคำถาม", detail: "บางเรื่องเริ่มได้ด้วยคำถามเล็ก ๆ เลือกการ์ด แล้วเปิดใจทีละใบ" },
};

const questions = [
  { question: "ตอนนี้เริ่มเล่นอะไรได้บ้าง?", answer: "ลองแต่งชุดการ์ด deeptalk ได้เลย เลือกหมวดความรัก เพื่อน หรือครอบครัว ใส่ชื่อและข้อความ แล้วเปิดการ์ดในตัวอย่างได้ ส่วนของขวัญประเภทอื่นกำลังเตรียมให้ใช้งาน" },
  { question: "ต้องโหลดแอปไหม?", answer: "เปิดผ่านเบราว์เซอร์ได้เลย ทั้งบนมือถือ แท็บเล็ต และคอมพิวเตอร์" },
  { question: "ลองดูแบบที่คนรับจะเห็นได้ไหม?", answer: "ได้ ดูตัวอย่างสดแบบที่ผู้รับจะเห็นได้ทันทีขณะเลือกการ์ดคำถามในหน้าชวนคุยกัน ก่อนกดสร้างลิงก์ส่งต่อ" },
  { question: "สร้างลิงก์ของขวัญของตัวเองได้หรือยัง?", answer: "สร้างลิงก์และ QR Code สำหรับการ์ด deeptalk ได้แล้ววันนี้ ส่วนของขวัญและกิจกรรมประเภทอื่นกำลังทยอยเปิดให้ใช้งาน" },
];

export default async function HomePage() {
  const counts = await getGiftCounts();
  return <>
    <SiteHeader />
    <main id="main-content" className="home-main">
      <section className="home-intro" aria-labelledby="home-title">
        <h1 id="home-title">ส่ง<span>ความรู้สึกดี ๆ</span><br />ที่คุณทำเองกับมือ</h1>
        <p>ของขวัญออนไลน์ชิ้นเล็ก ๆ สำหรับคนที่มีความหมายกับคุณ</p>
      </section>
      <section aria-label="เลือกของขวัญและกิจกรรม" className="gift-grid">
        {cardOrder.map(type => {
          const feature = FEATURES.find(item => item.type === type)!;
          const copy = labels[type];
          const count = counts[type] ?? 0;
          return <Link key={type} href={`/create/${type}`} className={`gift-tile gift-tile--${type}`} aria-label={`${copy.action} — ${feature.name}`}>
            <GiftVisual type={type} />
            <div className="gift-tile-content">
              <h2>{copy.title}</h2><p>{copy.detail}</p>
              <div className="gift-tile-bottom">
                {count > 0 ? (
                  <span className="gift-status">
                    ส่งต่อแล้ว <strong className="font-semibold tabular-nums">{count.toLocaleString("th-TH")}</strong> ชิ้น
                  </span>
                ) : null}
                <span className={`gift-status ${type === "deeptalk" ? "gift-status--ready" : ""}`}>{type === "deeptalk" ? "ลองแต่งและเปิดการ์ดได้แล้ว" : "กำลังเตรียมให้ใช้งาน"}</span>
                <span className="gift-tile-action">{copy.action}</span>
              </div>
            </div>
          </Link>;
        })}
      </section>
      <section className="home-help" aria-labelledby="faq-title">
        <div><h2 id="faq-title" className="section-title">เรื่องที่คุณอาจอยากรู้</h2>
          <div className="faq-list">{questions.map(item => <details key={item.question}>
            <summary>{item.question}<svg aria-hidden="true" viewBox="0 0 16 16" fill="none"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg></summary>
            <p>{item.answer}</p>
          </details>)}</div>
        </div>
        <aside className="home-invitation"><h2>เริ่มจากบทสนทนาดี ๆ</h2><p>ไม่ต้องรอวันพิเศษ บางทีแค่มีเวลาฟังกัน<br className="hidden sm:block" />ก็เป็นของขวัญที่ดีแล้ว</p>
          <Link href="/create/deeptalk" className="paper-button paper-button--ghost paper-button--md">ลองแต่งการ์ดคำถาม</Link>
        </aside>
      </section>
      <footer className="site-footer"><Link href="/" className="footer-wordmark">paradisefest</Link><span>ทำด้วยใจ ส่งให้คนสำคัญ</span></footer>
    </main>
  </>;
}
