import { Mali, Pridi } from "next/font/google";

/* Home-only faces: imported by app/page.tsx so other routes never load them. */
const pridi = Pridi({
  variable: "--font-pridi",
  subsets: ["thai", "latin"],
  weight: ["400", "500"],
  display: "swap",
});

const maliNote = Mali({
  variable: "--font-note",
  subsets: ["thai", "latin"],
  weight: ["400", "500"],
  style: "italic",
  display: "swap",
});

export const homeFontClass = `${pridi.variable} ${maliNote.variable}`;
