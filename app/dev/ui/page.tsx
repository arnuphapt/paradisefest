import type { Metadata } from "next";
import Link from "next/link";
import { UiDemo } from "@/components/dev/ui-demo";

export const metadata: Metadata = {
  title: "Dev UI — paradisefest",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DevUiPage() {
  return (
    <div className="flex flex-1 flex-col bg-background text-foreground">
      <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-12 sm:px-8 sm:py-16">
        <div className="sheet px-6 py-8 sm:px-10">
          <div className="mb-8">
            <Link href="/" className="link-ink inline-flex items-center gap-1.5 text-sm">
              กลับหน้าหลัก
            </Link>
          </div>
          <UiDemo />
        </div>
      </main>
    </div>
  );
}
