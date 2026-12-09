import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { SiteHeader } from "@/components/site-header";
import { getGiftCounts } from "@/lib/gifts";
import { homeFontClass } from "./home-fonts";

type Tone = "night" | "green" | "paper";
type Art = { src: string; fit: "cover" | "contain"; cls: string };
type Stat = { unit: string; value?: number; counter?: "krathong" };
type Card = {
  id: string;
  href: string;
  tag: string;
  title: string;
  desc: string;
  tone: Tone;
  arts: Art[];
  cta: string;
  stat?: Stat;
  note?: string;
  clip?: boolean;
};
type Category = { id: string; title: string; cards: Card[] };

/* Add a category (e.g. "เกม") by appending to this list; a category with no cards does not render. */
const CATEGORIES: Category[] = [
  {
    id: "events",
    title: "อีเวนต์",
    cards: [
      {
        id: "krathong",
        href: "/create/krathong",
        tag: "เล่นด้วยกัน",
        title: "ลอยกระทง",
        desc: "แต่งกระทง เขียนคำอธิษฐาน\nแล้วลอยไปด้วยกัน",
        tone: "night",
        arts: [{ src: "/scrapbook/gifts/krathong.png", fit: "cover", cls: "a-krathong" }],
        stat: { counter: "krathong", unit: "กระทงที่ลอยแล้ว" },
        cta: "ลอยกระทง",
        clip: true,
      },
      {
        id: "xmas",
        href: "/create/xmas",
        tag: "เทศกาล",
        title: "คริสต์มาส",
        desc: "เลือกความสุข\nในแบบของคุณ",
        tone: "paper",
        arts: [
          { src: "/scrapbook/journal/xmas-event-landscape.png", fit: "contain", cls: "a-land" },
          { src: "/scrapbook/journal/xmas-present-closed.png", fit: "contain", cls: "a-present" },
        ],
        stat: { value: 3, unit: "แบบให้เลือกเล่น" },
        cta: "เข้าเทศกาล",
      },
    ],
  },
  {
    id: "gifts",
    title: "ของขวัญ",
    cards: [
      {
        id: "tree",
        href: "/create/xmas?mode=tree",
        tag: "ส่งให้คนพิเศษ",
        title: "ต้นคริสต์มาส",
        desc: "ฝากคำอวยพรไว้บนต้นไม้",
        note: "ทุกลูกบอลมีความหมาย",
        tone: "green",
        arts: [{ src: "/scrapbook/journal/tree-glow.webp", fit: "contain", cls: "a-tree" }],
        cta: "แต่งต้นไม้",
      },
      {
        id: "booth",
        href: "/create/xmas?mode=booth",
        tag: "เก็บความทรงจำ",
        title: "บูธคริสต์มาส",
        desc: "ถ่าย 4 ช็อต\nแต่งกรอบและสติกเกอร์",
        note: "เก็บรอยยิ้มไว้ด้วยกัน",
        tone: "paper",
        arts: [
          { src: "/scrapbook/journal/booth-photo-strip.png", fit: "contain", cls: "a-strip" },
          { src: "/scrapbook/journal/booth-journal.png", fit: "contain", cls: "a-booth" },
        ],
        cta: "เข้าบูธ",
      },
      {
        id: "globe",
        href: "/create/xmas?mode=globe",
        tag: "ส่งความรู้สึกดี",
        title: "กล่องของขวัญ",
        desc: "ซ่อนข้อความไว้\nกับลูกแก้วหิมะ",
        note: "เปิดแล้วเจอความรู้สึกดี",
        tone: "paper",
        arts: [{ src: "/scrapbook/journal/gift-globe-journal.png", fit: "contain", cls: "a-globe" }],
        cta: "ห่อของขวัญ",
      },
    ],
  },
];

const FAQ = [
  { question: "ต้องโหลดแอปไหม?", answer: "ไม่ต้อง เปิดในเบราว์เซอร์ได้เลย ใช้ได้ทั้งมือถือ แท็บเล็ต และคอมพิวเตอร์" },
  { question: "ดูแบบที่คนรับเห็นได้ไหม?", answer: "ได้ ดูตัวอย่างก่อนสร้างลิงก์ ในหน้าแต่งของขวัญตัวอย่างจะเปลี่ยนตามที่เลือก" },
  { question: "มีค่าใช้จ่ายไหม?", answer: "ใช้ฟรี สร้างได้ทั้งลิงก์และ QR Code แต่งให้พอใจแล้วใส่ชื่อผู้ส่งก่อนสร้างลิงก์" },
  {
    question: "ตอนนี้มีอะไรให้เล่นบ้าง?",
    answer: "มีลอยกระทงออนไลน์ และของขวัญคริสต์มาส 3 แบบ ได้แก่ ต้นคริสต์มาส บูธถ่ายรูป และกล่องของขวัญพร้อมลูกแก้วหิมะ เลือกแบบที่ชอบแล้วแต่งให้เป็นของคุณได้เลย",
  },
];

const NAV = [
  { label: "อีเวนต์", href: "#events" },
  { label: "ของขวัญ", href: "#gifts" },
  { label: "คำถาม", href: "#faq" },
];

function Deco({ src, width, height, className }: { src: string; width: number; height: number; className: string }) {
  return <Image src={src} alt="" width={width} height={height} sizes="160px" aria-hidden="true" className={`deco ${className}`} />;
}

const ART_SIZES = "(max-width: 699px) 60vw, (max-width: 999px) 40vw, 36vw";

function CardView({ card, counts }: { card: Card; counts: Record<string, number> }) {
  const stat = card.stat;
  const value = stat ? (stat.counter ? counts[stat.counter] : stat.value) : undefined;
  return (
    <article className={`jcard jcard--${card.tone}`} data-card={card.id}>
      <div className="jcard-face">
        <div className="jcard-body">
          <span className="jtag">{card.tag}</span>
          <h3>
            <Link href={card.href} className="jcard-link">
              {card.title}
            </Link>
          </h3>
          <p className="jdesc">{card.desc}</p>
          {value ? (
            <p className="jstat">
              <strong>{value.toLocaleString("th-TH")}</strong>
              <span>{stat!.unit}</span>
            </p>
          ) : null}
          {card.note ? <p className="jnote">{card.note}</p> : null}
          <span className="jcta" aria-hidden="true">
            {card.cta} <i>→</i>
          </span>
        </div>
        <div className="jcard-art" aria-hidden="true">
          {card.arts.map(art => (
            <span key={art.src} className={`art ${art.cls}`}>
              <Image src={art.src} alt="" fill sizes={card.tone === "night" ? "(max-width: 999px) 96vw, 60vw" : ART_SIZES} className={`jphoto jphoto--${art.fit}`} />
            </span>
          ))}
        </div>
      </div>
      {card.clip ? <Deco src="/scrapbook/journal/paperclip-brass.png" width={220} height={520} className="deco-clip" /> : null}
    </article>
  );
}

export default async function HomePage() {
  const counts = await getGiftCounts();
  const rise = (i: number) => ({ "--i": i }) as CSSProperties;

  return (
    <div className={`journal ${homeFontClass}`}>
      <SiteHeader />
      <main id="main-content" className="journal-main">
        <section className="intro paper-strip" style={rise(0)} aria-label="แนะนำ">
          <Deco src="/scrapbook/journal/dried-flowers.png" width={700} height={900} className="deco-flowers" />
          <Deco src="/scrapbook/journal/washi-rose.png" width={520} height={140} className="deco-washi" />
          <p className="intro-line">
            ของขวัญและอีเวนต์เล็ก ๆ ที่ชวนให้รู้สึกดี
            <Image src="/scrapbook/journal/doodle-heart.png" alt="" width={420} height={160} sizes="320px" aria-hidden="true" className="intro-doodle" />
          </p>
          <Deco src="/scrapbook/journal/postmark.png" width={520} height={260} className="deco-postmark" />
          <Deco src="/scrapbook/journal/stamp-flower.png" width={420} height={520} className="deco-stamp" />
        </section>

        {CATEGORIES.filter(cat => cat.cards.length > 0).map((cat, i) => (
          <section key={cat.id} id={cat.id} className="cat" style={rise(i + 1)} aria-labelledby={`${cat.id}-title`}>
            <div className="cat-head">
              <h2 id={`${cat.id}-title`}>{cat.title}</h2>
              <span className="cat-rule" aria-hidden="true" />
            </div>
            <div className="cat-grid" data-cat={cat.id}>
              {cat.cards.map(card => (
                <CardView key={card.id} card={card} counts={counts} />
              ))}
            </div>
          </section>
        ))}

        <section id="faq" className="cat faq" style={rise(CATEGORIES.length + 1)} aria-labelledby="faq-title">
          <div className="cat-head">
            <h2 id="faq-title">คำถามเล็ก ๆ</h2>
            <span className="cat-rule" aria-hidden="true" />
          </div>
          <Deco src="/scrapbook/journal/ticket-sage.png" width={520} height={300} className="deco-ticket" />
          <div className="faq-grid">
            {FAQ.map((item, i) => (
              <details key={item.question} className="faq-card paper-strip" open={i === 0}>
                <summary>
                  <span>{item.question}</span>
                  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none">
                    <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="journal-footer paper-strip">
        <Link href="/" className="footer-mark" aria-label="paradisefest หน้าหลัก">
          paradisefest
        </Link>
        <nav aria-label="ลิงก์ท้ายหน้า" className="footer-links">
          {NAV.map(n => (
            <Link key={n.href} href={n.href}>
              {n.label}
            </Link>
          ))}
        </nav>
        <span className="footer-year">2026</span>
      </footer>
    </div>
  );
}
