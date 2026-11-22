import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeeptalkReveal } from "@/components/gifts/deeptalk-reveal";
import { ShareSheet } from "@/components/share-sheet";
import { ThemeSwitcher } from "@/components/theme-switcher";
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
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-between px-5 py-10 sm:px-8 sm:py-14">
        <div className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              ← paradisefest
            </Link>
            <div className="flex flex-wrap items-center gap-2">
              <ShareSheet
                path={`/g/${gift.slug}`}
                title={gift.title}
                fileName={`paradisefest-${gift.slug}-qr`}
              />
              <ThemeSwitcher />
            </div>
          </div>

          {gift.type === "deeptalk" ? (
            <DeeptalkReveal gift={gift} keyboardScope="global" />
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
