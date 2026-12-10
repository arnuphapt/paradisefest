import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Tape } from "@/components/tape";
import { KrathongReveal } from "@/components/gifts/krathong-reveal";
import { ShareSheet } from "@/components/share-sheet";
import { SiteHeader } from "@/components/site-header";
import { getGift, getRecentKrathongs } from "@/lib/gifts";
import { ActivityReveal } from "@/components/activities/presentation";
import { XmasTree } from "@/components/activities/xmas-tree";
import { GlobeViewer } from "@/components/activities/snow-globe";
import { DEFAULT_TREE } from "@/lib/activities";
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

  if (gift.type === "xmas" && gift.payload.mode === "tree") {
    return (
      <div data-season="xmas">
      <main id="main-content" className="xt-page">
        <XmasTree
          tree={gift.payload.tree ?? DEFAULT_TREE}
          message={gift.message}
          sender={gift.sender_name}
          recipient={gift.payload.recipient}
          variant="full"
          slug={gift.slug}
        />
      </main>
      </div>
    );
  }

  if (gift.type === "xmas" && gift.payload.mode === "globe" && gift.payload.globe) {
    return (
      <div data-season="xmas">
        <GlobeViewer slug={gift.slug} globe={gift.payload.globe} sender={gift.sender_name} recipient={gift.payload.recipient} message={gift.message} />
      </div>
    );
  }

  const isXmas = gift.type === "xmas";
  const isKrathong = gift.type === "krathong";
  const yipeng = gift.type === "krathong" ? gift.payload.yipeng : undefined;
  const river = isKrathong ? await getRecentKrathongs() : [];

  return (
    <div className="contents" data-season={isXmas ? "xmas" : undefined}>
      <SiteHeader />
      <main id="main-content" className="reveal-main">
        <div className="space-y-8">
          <div className="reveal-topbar">
            <div className="strip">
              <Tape color="pink" season={isXmas ? "xmas" : undefined} className="tape-tl" />
              <header className="gift-message-header strip-paper">
                <h1>{yipeng ? (yipeng.lamp === "khomloi" ? "โคมลอยมาหาคุณ" : "ผางประทีปส่องสว่างให้คุณ") : isKrathong ? "กระทงลอยมาหาคุณ" : getFeatureByType(gift.type)?.name}</h1>
                <p>{yipeng ? "ยี่เป็งเชียงใหม่ มีคำอธิษฐานของใครคนหนึ่งมาด้วย" : isKrathong ? "ลอยมาตามน้ำ พร้อมคำอธิษฐานของใครคนหนึ่ง" : `ของขวัญจาก ${gift.sender_name} ถึงคุณ`}</p>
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

          {gift.type === "krathong" ? (
            <KrathongReveal gift={gift} river={river} />
          ) : (
            <ActivityReveal gift={gift} />
          )}
        </div>
        <footer className="reveal-footer">
          <Link href="/create/krathong" className="link-ink">
            หรืออยากลอยกระทงของตัวเองบ้าง?
          </Link>
        </footer>
      </main>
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
      <Suspense
        fallback={
          <div className="gift-reveal-stage text-center text-sm">
            กำลังเปิดของขวัญ...
          </div>
        }
      >
        <GiftRevealContent params={params} />
      </Suspense>
    </div>
  );
}
