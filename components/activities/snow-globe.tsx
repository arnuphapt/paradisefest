"use client";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { markGiftOpenedAction } from "@/app/g/[slug]/actions";
import type { Globe } from "@/lib/activities";
import type { GlobeScene } from "./snow-globe-scene";

export interface GlobeLetter { recipient: string; message: string }
type Card = { kind: "present"; index: number } | { kind: "letter" };

/** The 3D snow globe: drag to turn, tap a present (or use the numbered buttons) to read its secret, flip, shake. Fills its positioned parent. */
export function SnowGlobe({ globe, sender, letter, actions }: { globe: Globe; sender: string; letter?: GlobeLetter; actions?: ReactNode }) {
  const host = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), dock = useRef<HTMLDivElement>(null), scene = useRef<GlobeScene | null>(null), dialog = useRef<HTMLDialogElement>(null), timer = useRef<number>(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading"), [attempt, setAttempt] = useState(0);
  const [flipped, setFlipped] = useState(false), [opened, setOpened] = useState<readonly number[]>([]), [card, setCard] = useState<Card | null>(null);
  const titleId = useId();
  const latest = useRef({ globe, sender });
  const withMessage = globe.presents.flatMap((p, i) => (p.trim() ? [i] : []));
  const queueCard = useCallback((next: Card) => {
    window.clearTimeout(timer.current);
    if (next.kind === "present") { const i = next.index; setOpened(o => (o.includes(i) ? o : [...o, i])); }
    timer.current = window.setTimeout(() => setCard(next), matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 380); // let the present hop first
  }, []);

  useEffect(() => { // new content repaints the live scene; only a retry builds a new one
    latest.current = { globe, sender };
    scene.current?.update(globe, sender);
  }, [globe, sender]);

  useEffect(() => {
    const parent = host.current;
    if (!parent) return;
    // a fresh canvas per scene: a disposed renderer force-loses its WebGL context, so the element can't be reused (Next keeps hidden routes alive and re-runs effects)
    const el = document.createElement("canvas");
    el.className = "gg-canvas"; el.setAttribute("role", "img");
    el.setAttribute("aria-label", "ลูกแก้วหิมะ ลากเพื่อหมุน แตะกล่องของขวัญเพื่ออ่านข้อความ หรือใช้ปุ่มกล่องของขวัญด้านล่าง");
    parent.appendChild(el);
    let cancelled = false, made: GlobeScene | null = null;
    const body = getComputedStyle(el).fontFamily, hand = getComputedStyle(document.documentElement).getPropertyValue("--font-hand").trim();
    import("./snow-globe-scene").then(m => {
      if (cancelled) return;
      const { globe, sender } = latest.current;
      made = m.createGlobeScene({
        canvas: el, globe, sender, reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
        fonts: { body, display: hand ? `${hand}, ${body}` : body },
        insets: () => ({ top: 64, bottom: stage.current && dock.current ? stage.current.clientHeight - dock.current.offsetTop : 0 }),
        onPresent: index => queueCard({ kind: "present", index }),
        onReady: () => { if (!cancelled) setStatus("ready"); },
        onError: () => { if (!cancelled) setStatus("error"); },
      });
      scene.current = made;
    }).catch(() => { if (!cancelled) setStatus("error"); });
    return () => { cancelled = true; window.clearTimeout(timer.current); made?.dispose(); scene.current = null; el.remove(); };
  }, [attempt, queueCard]);

  useEffect(() => {
    const d = dialog.current;
    if (card && d && !d.open) d.showModal();
  }, [card]);
  useEffect(() => { const d = dialog.current; return () => d?.close(); }, []); // never leave a modal open in a hidden route

  const open = (i: number) => { scene.current?.openPresent(i); queueCard({ kind: "present", index: i }); };
  const flip = () => { if (scene.current) setFlipped(scene.current.flip()); };
  const total = withMessage.length, hintOff = opened.length > 0;
  return <div ref={stage} className="gg-stage">
    <div ref={host} className="gg-canvas-host" />
    {status === "loading" ? <p className="gg-status" role="status">กำลังจัดลูกแก้วให้คุณ…</p> : null}
    {status === "error" ? <div className="gg-status" role="alert"><p>เปิดลูกแก้วสามมิติไม่ได้ ลองโหลดอีกครั้ง หรือเปิดด้วยเบราว์เซอร์ที่รองรับ WebGL</p><button type="button" className="gg-btn" onClick={() => { setStatus("loading"); setAttempt(a => a + 1); }}>ลองอีกครั้ง</button></div> : null}
    <div ref={dock} className="gg-dock">
      <p className="gg-hint" data-off={hintOff || undefined}>ลากเพื่อหมุน · แตะกล่องของขวัญ</p>
      {total > 0 ? <ul className="gg-presents" aria-label={`กล่องของขวัญ ${total} กล่อง`}>
        {withMessage.map((i, n) => <li key={i}><button type="button" className="gg-present" data-opened={opened.includes(i) || undefined} disabled={flipped} aria-label={`เปิดของขวัญกล่องที่ ${n + 1}${opened.includes(i) ? " (เปิดแล้ว)" : ""}`} onClick={() => open(i)}>{n + 1}</button></li>)}
      </ul> : null}
      <div className="gg-bar">
        {actions}
        <button type="button" className="gg-btn" aria-pressed={flipped} aria-label="พลิกลูกแก้วดูใต้ฐาน" onClick={flip}>พลิก</button>
        <button type="button" className="gg-btn" onClick={() => scene.current?.shake()}>เขย่า</button>
        {letter?.message.trim() ? <button type="button" className="gg-btn" onClick={() => queueCard({ kind: "letter" })}>อ่านจดหมาย</button> : null}
      </div>
    </div>
    <dialog ref={dialog} className="gg-card" aria-labelledby={titleId} onClose={() => setCard(null)} onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      {card ? <div className="gg-card-in">
        {card.kind === "present" ? <>
          <p className="gg-card-count" id={titleId}>{total > 1 ? `เปิดแล้ว ${opened.length} / ${total} กล่อง` : "ข้อความในกล่องของขวัญ"}</p>
          <p className="gg-card-msg">{globe.presents[card.index]}</p>
        </> : <>
          <p className="gg-card-count" id={titleId}>จดหมายถึง {letter?.recipient || "คนสำคัญ"}</p>
          <p className="gg-card-msg">{letter?.message}</p>
        </>}
        {sender ? <p className="gg-card-from">จาก {sender}</p> : null}
        <button type="button" className="gg-card-close" autoFocus onClick={() => dialog.current?.close()}>ปิด</button>
      </div> : null}
    </dialog>
  </div>;
}

/** Recipient page: the globe full-screen. Opening it marks the gift as opened. */
export function GlobeViewer({ slug, globe, sender, recipient, message }: { slug: string; globe: Globe; sender: string; recipient: string; message: string }) {
  useEffect(() => { void markGiftOpenedAction(slug); }, [slug]);
  return <main id="main-content" className="xt-page gg-page">
    <h1 className="sr-only">ลูกแก้วหิมะจาก {sender} ถึง {recipient || "คุณ"}</h1>
    <SnowGlobe globe={globe} sender={sender} letter={{ recipient, message }} />
    <header className="xt-top gg-top">
      <Link href="/" className="xt-wordmark">paradisefest</Link>
      <Link href="/create/xmas/globe" className="te-back">ทำลูกแก้วของคุณเอง</Link>
    </header>
    <p className="gg-from" aria-hidden="true">ถึง {recipient || "คุณ"} · จาก {sender}</p>
  </main>;
}
