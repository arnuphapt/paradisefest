import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import { GiftVisual, Scrap, scrapFor } from "@/components/gift-visual";
import { Tape } from "@/components/tape";
import { SiteHeader } from "@/components/site-header";
import { FEATURES, getFeatureByType } from "@/lib/features";

export function generateStaticParams() {
  return FEATURES.filter(feature => feature.type !== "deeptalk" && feature.type !== "krathong").map(feature => ({ type: feature.type }));
}

export default async function CreateFeaturePage({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const feature = getFeatureByType(type);
  if (!feature) notFound();
  return <>
    <SiteHeader />
    <main id="main-content" className="editor-main">
      <div className="coming-soon">
        <div className={`coming-soon-visual coming-soon-visual--${feature.type}`}>
          <Scrap color={scrapFor(feature.type) ?? "pink"} className="keepsake-scrap" />
          <Tape color="pink" className="tape-tl" />
          <GiftVisual type={feature.type} />
          <Image src="/scrapbook/daisy.png" alt="" width={1254} height={1254} sizes="120px" className="press press--daisy" aria-hidden="true" />
        </div>
        <section className="coming-soon-sheet">
          <Tape color="blue" className="tape-tc" />
          <span className="stamp stamp--soon coming-soon-status">กำลังเตรียมให้ใช้งาน</span>
          <h1>{feature.name}</h1>
          <p>{feature.description}</p>
          <p>เรากำลังเตรียมของขวัญชิ้นนี้ให้คุณ<br />ระหว่างนี้ ลองส่งต่อความรู้สึกผ่านการ์ดคำถามกันก่อนไหม</p>
          <div className="mt-7 flex flex-wrap gap-4">
            <Link href="/create/deeptalk" className="sticker sticker--primary sticker--md">ลองแต่งการ์ดคำถาม</Link>
            <Link href="/" className="sticker sticker--ghost sticker--md">เลือกของขวัญอื่น</Link>
          </div>
        </section>
      </div>
    </main>
  </>;
}
