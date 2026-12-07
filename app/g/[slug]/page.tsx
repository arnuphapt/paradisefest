import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import { Suspense } from "react";
import { Scrap } from "@/components/gift-visual";
import { Tape } from "@/components/tape";
import { SeasonDecor } from "@/components/season-decor";
import { art } from "@/lib/season";
import { DeeptalkReveal } from "@/components/gifts/deeptalk-reveal";
import { KrathongReveal } from "@/components/gifts/krathong-reveal";
import { ShareSheet } from "@/components/share-sheet";
import { SiteHeader } from "@/components/site-header";
import { getGift, getRecentKrathongs } from "@/lib/gifts";
import { ActivityReveal } from "@/components/activities/presentation";
import { getFeatureByType } from "@/lib/features";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const gift = await getGift(slug);

  if (!gift) {
    notFound();
  }

  const title = `${gift.title || "ของขวัญ"} — จาก ${gift.sender_name} | paradisefest`;
  const description =
    (gift.type !== "krathong" && gift.message) || `เปิดดูของขวัญจาก ${gift.sender_name} บน paradisefest`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
  };
}

async function GiftRevealContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const gift = await getGift(slug);

  if (!gift) {
    notFound();
  }

  const isKrathong = gift.type === "krathong";
  const yipeng = gift.type === "krathong" ? gift.payload.yipeng : undefined;
  const river = isKrathong ? await getRecentKrathongs() : [];

  return (
    <div className="space-y-8">
      <div className="reveal-topbar">
        <div className="strip">
          <Tape color="pink" className="tape-tl" />
          <header className="gift-message-header strip-paper">
            <h1>{yipeng ? (yipeng.lamp === "khomloi" ? "โคมลอยมาหาคุณ" : "ผางประทีปส่องสว่างให้คุณ") : isKrathong ? "กระทงลอยมาหาคุณ" : gift.type === "deeptalk" ? "มีเรื่องอยากคุยด้วย" : getFeatureByType(gift.type)?.name}</h1>
            <p>{yipeng ? "ยี่เป็งเชียงใหม่ มีคำอธิษฐานของใครคนหนึ่งมาด้วย" : isKrathong ? "ลอยมาตามน้ำ พร้อมคำอธิษฐานของใครคนหนึ่ง" : gift.type === "deeptalk" ? "เปิดทีละใบ แล้วคุยกันไปเรื่อย ๆ" : `ของขวัญจาก ${gift.sender_name} ถึงคุณ`}</p>
          </header>
        </div>
        <div className="reveal-share">
          <ShareSheet
            path={`/g/${gift.slug}`}
            title={gift.title}
            fileName={`paradisefest-${gift.slug}-qr`}
          />
        </div>
      </div>

      {gift.type === "deeptalk" ? (
        <div className="gift-reveal-stage">
          <Scrap color="blue" className="stage-scrap stage-scrap--a" />
          <Scrap color="red" className="stage-scrap stage-scrap--b" />
          <Tape color="yellow" className="tape-tl" />
          <div className="stage-paper">
            <SeasonDecor slot="stage" />
            <DeeptalkReveal gift={gift} keyboardScope="global" trackOpen />
          </div>
          <Image src={art("dried-flowers-b")} alt="" width={1024} height={1536} sizes="100px" className="press press--b" aria-hidden="true" />
        </div>
      ) : gift.type === "krathong" ? (
        <KrathongReveal gift={gift} river={river} />
      ) : (
        <ActivityReveal gift={gift} />
      )}
    </div>
  );
}

export default function GiftRevealPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="flex flex-1 flex-col bg-background text-foreground">
      <SiteHeader />
      <main id="main-content" className="reveal-main">
        <Suspense
          fallback={
            <div className="gift-reveal-stage text-center text-sm">
              กำลังเปิดของขวัญ...
            </div>
          }
        >
          <GiftRevealContent params={params} />
        </Suspense>

        <footer className="reveal-footer">
          <Link href="/create/deeptalk" className="link-ink">
            อยากทำชุดคำถามส่งให้ใครบ้างไหม?
          </Link>
          <br />
          <Link href="/create/krathong" className="link-ink">
            หรืออยากลอยกระทงของตัวเองบ้าง?
          </Link>
        </footer>
      </main>
    </div>
  );
}
