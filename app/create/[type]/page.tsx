import Link from "next/link";
import { notFound } from "next/navigation";
import { GiftVisual } from "@/components/gift-visual";
import { SiteHeader } from "@/components/site-header";
import { FEATURES, getFeatureByType } from "@/lib/features";

export function generateStaticParams() {
  return FEATURES.filter(feature => feature.type !== "deeptalk").map(feature => ({ type: feature.type }));
}

export default async function CreateFeaturePage({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const feature = getFeatureByType(type);
  if (!feature) notFound();
  return <>
    <SiteHeader />
    <main id="main-content" className="editor-main">
      <div className="coming-soon">
        <div className="coming-soon-visual"><GiftVisual type={feature.type} /></div>
        <section>
          <span className="coming-soon-status">กำลังเตรียมให้ใช้งาน</span>
          <h1>{feature.name}</h1>
          <p>{feature.description}</p>
          <p>เรากำลังเตรียมของขวัญชิ้นนี้ให้คุณ<br />ระหว่างนี้ ลองส่งต่อความรู้สึกผ่านการ์ดคำถามกันก่อนไหม</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/create/deeptalk" className="paper-button paper-button--primary paper-button--md">ลองแต่งการ์ดคำถาม</Link>
            <Link href="/" className="paper-button paper-button--ghost paper-button--md">เลือกของขวัญอื่น</Link>
          </div>
        </section>
      </div>
    </main>
  </>;
}
