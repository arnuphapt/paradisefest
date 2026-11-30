import type { Metadata } from "next";
import { Anuphan, Geist_Mono, Sriracha } from "next/font/google";
import { Toaster } from "@/components/ui/toast";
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
    "สร้างช่อดอกไม้ กระทง ดูดวง ของขวัญคริสต์มาส photo booth และ deeptalk card แล้วแชร์ต่อผ่านลิงก์",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="th"
      className={`${anuphan.variable} ${sriracha.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <a href="#main-content" className="skip-link">ข้ามไปเนื้อหา</a>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
