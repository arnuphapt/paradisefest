import type { Metadata } from "next";
import { KrathongCreator } from "@/components/gifts/krathong-creator";
import { SiteHeader } from "@/components/site-header";
import { getRecentKrathongs } from "@/lib/gifts";

export const metadata: Metadata = {
  title: "ลอยกระทง | paradisefest",
  description: "ประกอบกระทง เขียนคำอธิษฐาน แล้วลอยลงแม่น้ำยามค่ำคืนร่วมกับคนอื่น",
};

export default async function CreateKrathongPage() {
  const river = await getRecentKrathongs();
  return <>
    <SiteHeader />
    <main id="main-content" className="editor-main">
      <header className="editor-heading">
        <h1>ลอยกระทง <span className="editor-title-tail">ไปกับสายน้ำ</span></h1>
        <p>แต่งกระทงของคุณ เขียนคำอธิษฐาน แล้วปล่อยลอยพร้อมกระทงของคนอื่น</p>
      </header>
      <KrathongCreator river={river} />
    </main>
  </>;
}
