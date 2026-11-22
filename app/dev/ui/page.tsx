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
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            ← กลับหน้าหลัก
          </Link>
        </div>
        <UiDemo />
      </main>
    </div>
  );
}
