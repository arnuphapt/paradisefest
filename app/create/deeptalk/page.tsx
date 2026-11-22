import Link from "next/link";
import { DeeptalkCreator } from "@/components/gifts/deeptalk-creator";
import { ThemeSwitcher } from "@/components/theme-switcher";

export default function CreateDeeptalkPage() {
  return (
    <div className="flex flex-1 flex-col bg-background text-foreground">
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            ← กลับหน้าหลัก
          </Link>
          <ThemeSwitcher />
        </div>

        <header className="mt-6 max-w-[65ch]">
          <h1 className="font-display text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            deeptalk card
          </h1>
          <p className="mt-2 text-base leading-relaxed text-muted">
            เลือกหมวดคำถาม ปรับรายการคำถามที่ต้องการ
            แล้วดูตัวอย่างประสบการณ์ที่ผู้รับจะได้เปิดอ่าน
          </p>
        </header>

        <div className="mt-8">
          <DeeptalkCreator />
        </div>
      </main>
    </div>
  );
}
