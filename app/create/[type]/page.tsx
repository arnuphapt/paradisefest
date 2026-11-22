import Link from "next/link";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/card";
import { FEATURES, getFeatureByType } from "@/lib/features";

export function generateStaticParams() {
  return FEATURES.filter((feature) => feature.type !== "deeptalk").map(
    (feature) => ({
      type: feature.type,
    })
  );
}

export default async function CreateFeaturePage({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const { type } = await params;
  const feature = getFeatureByType(type);

  if (!feature) {
    notFound();
  }

  return (
    <div className="flex flex-1 flex-col bg-background text-foreground">
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-5 py-14 sm:px-8 sm:py-20">
        <Card className="p-8 sm:p-10">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="square"
              strokeLinejoin="miter"
              aria-hidden="true"
            >
              <path d="M16 10H4" />
              <path d="m9 15-5-5 5-5" />
            </svg>
            <span>กลับหน้าหลัก</span>
          </Link>

          <h1 className="mt-6 font-display text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {feature.name}
          </h1>
          <p className="mt-3 max-w-[65ch] text-base leading-relaxed text-muted">
            {feature.description}
          </p>

          <div className="mt-8 border-theme border-dashed border-border-strong px-5 py-6 text-sm leading-relaxed text-muted rounded-control">
            พื้นที่สร้างสำหรับฟีเจอร์{" "}
            <span className="font-semibold text-foreground">{feature.name}</span>{" "}
            ({feature.type}) — กำลังเตรียมหน้าสร้างในขั้นตอนถัดไป
          </div>
        </Card>
      </main>
    </div>
  );
}
