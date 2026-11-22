import Link from "next/link";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { Card } from "@/components/ui/card";
import { FEATURES, type FeatureType } from "@/lib/features";

function FeatureIcon({ type }: { type: FeatureType }) {
  const commonProps = {
    className: "h-6 w-6",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "square" as const,
    strokeLinejoin: "miter" as const,
    "aria-hidden": true,
  };

  switch (type) {
    case "bouquet":
      return (
        <svg {...commonProps}>
          <path d="M12 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
          <path d="M7.5 11.5a3 3 0 1 0-1-5.8" />
          <path d="M16.5 11.5a3 3 0 1 1 1-5.8" />
          <path d="M8 13l4 8 4-8Z" />
        </svg>
      );
    case "krathong":
      return (
        <svg {...commonProps}>
          <path d="M12 4v5" />
          <path d="M12 4c1.2 1.2 1.2 2.6 0 3.5-1.2-.9-1.2-2.3 0-3.5Z" />
          <path d="M4 13h16l-2 4H6l-2-4Z" />
          <path d="M3 20c2-1 4-1 6 0s4 1 6 0 4-1 6 0" />
        </svg>
      );
    case "tarot":
      return (
        <svg {...commonProps}>
          <rect x="6" y="3" width="12" height="18" />
          <path d="m12 8 1.2 2.6L16 11.8l-2.8 1.2L12 16l-1.2-3L8 11.8l2.8-1.2L12 8Z" />
        </svg>
      );
    case "xmas":
      return (
        <svg {...commonProps}>
          <rect x="3" y="8" width="18" height="4" />
          <path d="M5 12v9h14v-9" />
          <path d="M12 8v13" />
          <path d="M12 8H8.5a2 2 0 1 1 0-4C11 4 12 8 12 8Z" />
          <path d="M12 8h3.5a2 2 0 1 0 0-4C13 4 12 8 12 8Z" />
        </svg>
      );
    case "booth":
      return (
        <svg {...commonProps}>
          <rect x="6" y="3" width="12" height="18" />
          <path d="M9 7h6v4H9z" />
          <path d="M9 14h6v4H9z" />
        </svg>
      );
    case "deeptalk":
      return (
        <svg {...commonProps}>
          <rect x="4" y="5" width="14" height="15" />
          <path d="M8 3h12v14" />
          <path d="M9 11h4" />
          <path d="M9 15h3" />
        </svg>
      );
  }
}

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col bg-background text-foreground">
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-between px-5 py-12 sm:px-8 sm:py-16">
        <div>
          <header className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-[65ch]">
              <h1 className="font-display text-balance text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
                paradisefest
              </h1>
              <p className="mt-4 text-pretty text-base leading-relaxed text-muted sm:text-lg">
                เลือกสร้างของขวัญและกิจกรรมออนไลน์ในแบบของคุณ
                แล้วส่งต่อความรู้สึกผ่านลิงก์เดียวให้คนสำคัญเปิดดูได้ทันที
              </p>
            </div>
            <div className="shrink-0">
              <ThemeSwitcher />
            </div>
          </header>

          <section aria-label="ฟีเจอร์ทั้งหมด" className="mt-10 sm:mt-12">
            <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => (
                <li key={feature.type} className="flex">
                  <Link
                    href={`/create/${feature.type}`}
                    className="group flex w-full rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <Card interactive className="w-full justify-between">
                      <div>
                        <div className="inline-flex h-11 w-11 items-center justify-center border-theme border-border-strong bg-accent-soft text-accent rounded-control transition-colors group-hover:bg-accent group-hover:text-accent-foreground">
                          <FeatureIcon type={feature.type} />
                        </div>
                        <h2 className="mt-5 font-display text-xl font-bold tracking-tight text-foreground">
                          {feature.name}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-muted">
                          {feature.description}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center gap-1.5 text-sm font-semibold text-accent">
                        <span>เริ่มสร้าง</span>
                        <svg
                          className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                          viewBox="0 0 20 20"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                          strokeLinecap="square"
                          strokeLinejoin="miter"
                          aria-hidden="true"
                        >
                          <path d="M4 10h12" />
                          <path d="m11 5 5 5-5 5" />
                        </svg>
                      </div>
                    </Card>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <footer className="mt-14 border-t-2 border-border pt-6 text-sm text-muted">
          สร้างเสร็จแล้วแชร์ผ่านลิงก์หรือ QR ได้ทุกชิ้นงาน
        </footer>
      </main>
    </div>
  );
}
