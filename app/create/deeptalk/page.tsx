import { DeeptalkCreator } from "@/components/gifts/deeptalk-creator";
import { SiteHeader } from "@/components/site-header";

export default function CreateDeeptalkPage() {
  return <>
    <SiteHeader />
    <main id="main-content" className="editor-main editor-spread" data-spread>
      <header className="editor-heading">
        <h1>การ์ดเล็ก ๆ <span className="editor-title-tail">ไว้ชวนคุย</span></h1>
        <p>เลือกคำถามที่อยากถามเขา เขียนข้อความถึงเขาสั้น ๆ<br className="hidden sm:block" />แล้วลองเปิดการ์ดดูก่อนส่ง</p>
      </header>
      <ol className="editor-steps" aria-label="ขั้นตอนแต่งการ์ด">
        <li><span>1</span>เลือกคำถาม</li>
        <li><span>2</span>เขียนข้อความ</li>
        <li><span>3</span>ดูตัวอย่าง</li>
      </ol>
      <DeeptalkCreator />
    </main>
  </>;
}
