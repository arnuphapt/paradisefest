import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeeptalkReveal } from "@/components/gifts/deeptalk-reveal";
import { ShareSheet } from "@/components/share-sheet";
import { SiteHeader } from "@/components/site-header";
import { getGift, SAMPLE_GIFTS } from "@/lib/gifts";

export function generateStaticParams() {
  return SAMPLE_GIFTS.map((gift) => ({
    slug: gift.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const gift = await getGift(slug);

  if (!gift) {
    return {
      title: "ไม่พบของขวัญ — paradisefest",
    };
  }

  const title = `${gift.title || "ของขวัญ"} — จาก ${gift.sender_name} | paradisefest`;
  const description =
    gift.message || `เปิดดูของขวัญจาก ${gift.sender_name} บน paradisefest`;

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

export default async function GiftRevealPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const gift = await getGift(slug);

  if (!gift) {
    notFound();
  }

  return (
    <div className="flex flex-1 flex-col bg-background text-foreground">
      <SiteHeader />
      <main id="main-content" className="reveal-main">
        <div className="space-y-8">
          <div className="reveal-topbar">
            <header className="gift-message-header">
              <h1>มีเรื่องอยากคุยด้วย</h1>
              <p>ค่อย ๆ เปิด ค่อย ๆ เล่า ให้การ์ดใบเล็กพาเราใกล้กัน</p>
            </header>
            <div className="reveal-share">
              <ShareSheet
                path={`/g/${gift.slug}`}
                title={gift.title}
                fileName={`paradisefest-${gift.slug}-qr`}
              />
            </div>
          </div>

          {gift.type === "deeptalk" ? (
            <div className="gift-reveal-stage"><DeeptalkReveal gift={gift} keyboardScope="global" /></div>
          ) : (
            notFound()
          )}
        </div>

        <footer className="mt-12 border-t-2 border-border pt-6 text-center text-xs text-muted">
          <Link
            href="/create/deeptalk"
            className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            อยากสร้างชุดคำถามส่งให้คนสำคัญบ้างไหม?
          </Link>
        </footer>
      </main>
    </div>
  );
}
