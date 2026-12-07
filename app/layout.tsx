import type { Metadata } from "next";
import { Anuphan, Geist_Mono, Mali, Sriracha } from "next/font/google";
import { Toaster } from "@/components/ui/toast";
import { SEASON } from "@/lib/season";
import "./globals.css";

const anuphan = Anuphan({
  variable: "--font-sans-thai",
  subsets: ["thai", "latin"],
  display: "swap",
});

const sriracha = Sriracha({
  variable: "--font-display-thai",
  subsets: ["thai", "latin"],
  weight: "400",
  display: "swap",
});

const mali = Mali({
  variable: "--font-hand",
  subsets: ["thai", "latin"],
  weight: ["600", "700"],
  display: "swap",
});

const geistMono =Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "paradisefest — สร้างของขวัญและกิจกรรมออนไลน์",
  description:
    "กระทง การ์ดคำถาม deeptalk ของขวัญคริสต์มาส และการ์ดวาเลนไทน์ ทำเองแล้วส่งเป็นลิงก์ได้",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="th"
      data-season={SEASON ?? undefined}
      className={`${anuphan.variable} ${sriracha.variable} ${mali.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <a href="#main-content" className="skip-link">ข้ามไปเนื้อหา</a>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
