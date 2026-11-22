import type { Metadata } from "next";
import { Chakra_Petch, Geist_Mono, Pixelify_Sans } from "next/font/google";
import { Toaster } from "@/components/ui/toast";
import { DEFAULT_THEME, getThemeInitScript } from "@/lib/theme";
import "./globals.css";

const pixelifySans = Pixelify_Sans({
  variable: "--font-pixel-latin",
  subsets: ["latin"],
});

const chakraPetch = Chakra_Petch({
  variable: "--font-pixel-thai",
  weight: ["400", "500", "600", "700"],
  subsets: ["thai", "latin"],
});

const geistMono = Geist_Mono({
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
      data-theme={DEFAULT_THEME}
      suppressHydrationWarning
      className={`${pixelifySans.variable} ${chakraPetch.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: getThemeInitScript() }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
