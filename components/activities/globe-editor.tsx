"use client";
import Link from "next/link";
import { useActionState, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createActivityGift, type CreateActivityState } from "@/app/create/activity-actions";
import { Button } from "@/components/ui/button";
import { ShareSheet } from "@/components/share-sheet";
import { getFeatureByType } from "@/lib/features";
import { DEFAULT_GLOBE, GLOBE_BASES, GLOBE_FALLS, GLOBE_NOTE_MAX, GLOBE_PRESENT_MAX, initialActivity, parseActivityPayload, type ActivityPayload, type Globe } from "@/lib/activities";
import { applyXmasMode } from "./xmas-options";
import { SnowGlobe } from "./snow-globe";

const initialState: CreateActivityState = { status: "idle" };
const GIFT_TITLE = getFeatureByType("xmas")!.name;
const SENDER_MAX = 24; // printed on the sticker under the base
// one idea per present, same order as the boxes
// wide screens show the live globe beside the form (keep in step with .gg-live in activities.css)
const WIDE = "(min-width: 960px)";
const subscribeWide = (cb: () => void) => { const m = matchMedia(WIDE); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); };
const IDEAS = ["สุขสันต์วันคริสต์มาสนะ", "รอวันที่ได้เจอกันอยู่นะ", "ขอบคุณสำหรับปีนี้ทั้งปีเลย", "อยู่ใกล้เธอแล้วหน้าหนาวอบอุ่นจัง", "ไปปั้นตุ๊กตาหิมะด้วยกันนะ", "โกโก้ร้อนแก้วนี้เลี้ยงเอง", "ขอให้ปีหน้าดียิ่งกว่าปีนี้", "ของขวัญที่ดีที่สุดคือเธอนั่นแหละ"];

/** Full-screen night-scene snow globe creator: fill in the make form, preview the live globe, then write to the recipient and create the link. */
export function GlobeEditor() {
  const [payload, setPayload] = useState<ActivityPayload>(() => applyXmasMode(initialActivity(), "globe"));
  const [stage, setStage] = useState<"make" | "preview">("make");
  const [sender, setSender] = useState(""), [title, setTitle] = useState(GIFT_TITLE), [message, setMessage] = useState(""), [dismissed, setDismissed] = useState("");
  const [senderError, setSenderError] = useState(false), [presentError, setPresentError] = useState(false);
  const wide = useSyncExternalStore(subscribeWide, () => matchMedia(WIDE).matches, () => false);
  const [state, action, pending] = useActionState(createActivityGift, initialState);
  const feedback = useRef<HTMLDivElement>(null), send = useRef<HTMLDialogElement>(null), heading = useRef<HTMLHeadingElement>(null), senderInput = useRef<HTMLInputElement>(null), first = useRef(true);
  const ids = { from: useId(), text: useId(), presents: useId(), err: useId() };
  useEffect(() => { if (state.status !== "idle") feedback.current?.focus(); }, [state]);
  // a modal <dialog> left open in a route Next keeps hidden would make the next page inert
  useEffect(() => { const d = send.current; return () => d?.close(); }, []);
  useEffect(() => { // every stage change lands on its title
    if (first.current) { first.current = false; return; }
    heading.current?.focus({ preventScroll: true });
  }, [stage]);

  const globe = payload.globe ?? DEFAULT_GLOBE;
  const changed = () => { if (state.status === "success") setDismissed(state.slug); };
  const setGlobe = (patch: Partial<Globe>) => { changed(); setPayload(p => ({ ...p, globe: { ...(p.globe ?? DEFAULT_GLOBE), ...patch } })); };
  const setPresent = (i: number, value: string) => { setPresentError(false); setGlobe({ presents: globe.presents.map((p, n) => (n === i ? value : p)) }); };
  const filled = globe.presents.some(p => p.trim());
  const ready = parseActivityPayload("xmas", payload) !== null;
  const created = state.status === "success" && state.slug !== dismissed ? state : null;
  // the preview payload: validated shape, blank text dropped
  const preview = useMemo<Globe>(() => ({ ...globe, text: globe.text?.trim() || undefined, presents: globe.presents.map(p => p.trim()) }), [globe]);

  function toPreview() {
    if (!sender.trim()) { setSenderError(true); senderInput.current?.focus(); return; }
    if (!filled) { setPresentError(true); document.getElementById(`${ids.presents}-0`)?.focus(); return; }
    setStage("preview");
  }

  return <main id="main-content" className="xt-page gg-page">
    <header className="xt-top gg-top">
      <Link href="/" className="xt-wordmark">paradisefest</Link>
      <Link href="/create/xmas" className="te-back">← กลับไปงานคริสต์มาส</Link>
    </header>
    {stage === "make" ? <>{wide ? <div className="gg-live"><SnowGlobe globe={preview} sender={sender.trim()} /></div> : null}<div className={wide ? "gg-screen gg-screen--split" : "gg-screen"}>
      <form className="gg-make" noValidate onSubmit={e => { e.preventDefault(); toPreview(); }}>
        <h1 tabIndex={-1} ref={heading}>ห่อลูกแก้วหิมะของคุณ</h1>
        <p className="gg-lede">ซ่อนคำพูดดี ๆ ไว้ในกล่องของขวัญแต่ละกล่อง ให้เขาเปิดอ่านทีละใบ</p>
        <div className="gg-panel">
          <h2 id={`${ids.from}-h`}><b aria-hidden="true">1</b>จาก</h2>
          <p className="gg-sub" id={`${ids.from}-s`}>ชื่อบนสติกเกอร์ใต้ฐาน และชื่อผู้ส่งของลิงก์</p>
          <input ref={senderInput} className="gg-field" autoComplete="given-name" maxLength={SENDER_MAX} value={sender} placeholder="ชื่อของคุณ" aria-label="ชื่อผู้ส่ง" aria-describedby={`${ids.from}-s${senderError ? ` ${ids.err}-from` : ""}`} aria-invalid={senderError || undefined} onChange={e => { changed(); setSenderError(false); setSender(e.target.value); }} />
          {senderError ? <p className="gg-err" id={`${ids.err}-from`} role="alert">ใส่ชื่อผู้ส่งก่อนนะ</p> : null}
        </div>
        <div className="gg-panel">
          <h2 id={`${ids.text}-h`}><b aria-hidden="true">2</b>ข้อความบนหิมะ</h2>
          <p className="gg-sub" id={`${ids.text}-s`}>เขียนไว้บนพื้นหิมะหน้ากล่องของขวัญ เป็นแค่คำใบ้สั้น ๆ</p>
          <input className="gg-field" autoComplete="off" maxLength={GLOBE_NOTE_MAX} value={globe.text ?? ""} aria-label="ข้อความบนหิมะ" aria-describedby={`${ids.text}-s ${ids.text}-c`} onChange={e => setGlobe({ text: e.target.value })} />
          <p className="gg-count" id={`${ids.text}-c`}>{(globe.text ?? "").length} / {GLOBE_NOTE_MAX}</p>
        </div>
        <div className="gg-panel">
          <h2 id={`${ids.presents}-h`}><b aria-hidden="true">3</b>ข้างในกล่องของขวัญ</h2>
          <p className="gg-sub" id={`${ids.presents}-s`}>ใส่ความลับในกล่องที่อยากให้เปิด อย่างน้อยหนึ่งกล่อง กล่องที่เว้นว่างจะแค่กระโดดเฉย ๆ</p>
          <button type="button" className="gg-link gg-link--ideas" onClick={() => setGlobe({ presents: globe.presents.map((p, i) => (p.trim() ? p : IDEAS[i])) })}>เติมไอเดียให้กล่องที่ว่าง</button>
          <ol className="gg-gifts">
            {globe.presents.map((p, i) => <li key={i} className="gg-gift-row">
              <span className="gg-num" aria-hidden="true">{i + 1}</span>
              <input id={`${ids.presents}-${i}`} className="gg-field" autoComplete="off" maxLength={GLOBE_PRESENT_MAX} value={p} placeholder={`เช่น ${IDEAS[i]}`} aria-label={`ข้อความในกล่องที่ ${i + 1}`} aria-describedby={presentError ? `${ids.err}-p` : undefined} aria-invalid={presentError || undefined} onChange={e => setPresent(i, e.target.value)} />
            </li>)}
          </ol>
          {presentError ? <p className="gg-err" id={`${ids.err}-p`} role="alert">ใส่ข้อความอย่างน้อยหนึ่งกล่องนะ</p> : null}
        </div>
        <div className="gg-panel">
          <h2 id="gg-look-h"><b aria-hidden="true">4</b>หน้าตา</h2>
          <fieldset className="gg-fieldset"><legend>ของที่ตกลงมา</legend>
            <div className="gg-seg">{GLOBE_FALLS.map(f => <label key={f.id}><input type="radio" name="gg-fall" value={f.id} checked={globe.fall === f.id} onChange={() => setGlobe({ fall: f.id })} /><span>{f.label}</span></label>)}</div>
          </fieldset>
          <fieldset className="gg-fieldset"><legend>สีฐาน</legend>
            <div className="gg-seg gg-seg--swatch">{GLOBE_BASES.map(b => <label key={b.id} title={b.label}><input type="radio" name="gg-base" value={b.id} checked={globe.base === b.id} onChange={() => setGlobe({ base: b.id })} aria-label={`สีฐาน${b.label}`} /><span className="gg-swatch" style={{ background: b.color }} /></label>)}</div>
          </fieldset>
        </div>
        <div className="gg-go"><button type="submit" className="gg-cta">ดูลูกแก้วของคุณ</button></div>
      </form>
    </div></> : <>
      <SnowGlobe globe={preview} sender={sender.trim()} letter={{ recipient: payload.recipient, message: message.trim() }} actions={<>
        <button type="button" className="gg-btn" onClick={() => setStage("make")}>← แก้ไข</button>
        <button type="button" className="gg-btn gg-btn--primary" onClick={() => send.current?.showModal()}>{created ? "ลิงก์ของขวัญ" : "ส่งต่อ"}</button>
      </>} />
      <h1 className="sr-only" tabIndex={-1} ref={heading}>ตัวอย่างลูกแก้วหิมะของคุณ</h1>
    </>}
    <dialog ref={send} className="xt-dialog gg-send" aria-labelledby="gg-send-h" onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <div className="gg-send-in">
        <h2 id="gg-send-h">ฝากข้อความถึงเขา</h2>
        <form action={action}>
          <input type="hidden" name="type" value="xmas" /><input type="hidden" name="payload" value={JSON.stringify({ ...payload, globe: preview })} /><input type="hidden" name="sender_name" value={sender.trim()} /><input type="hidden" name="title" value={title} /><input type="hidden" name="message" value={message} />
          <fieldset className="activity-form-body activity-note-fields" disabled={pending}>
            <label className="notebook-field"><span>ถึงใคร</span><input autoComplete="off" maxLength={60} value={payload.recipient} onChange={e => { changed(); setPayload(p => ({ ...p, recipient: e.target.value })); }} placeholder="ชื่อหรือคำที่คุณใช้เรียกเขา" /></label>
            <label className="notebook-field"><span>ชื่อของขวัญ</span><input maxLength={80} value={title} onChange={e => { changed(); setTitle(e.target.value); }} /></label>
            <label className="notebook-field"><span>อยากบอกเขาว่าอะไร</span><textarea rows={4} maxLength={500} value={message} onChange={e => { changed(); setMessage(e.target.value); }} placeholder="ไม่ต้องเขียนยาว แค่เป็นคำของคุณ" /><small>{message.length}/500</small></label>
            <p className="activity-help">จาก {sender.trim() || "—"}</p>
            {!ready ? <p className="activity-error">ใส่ข้อความอย่างน้อยหนึ่งกล่องของขวัญก่อนนะ</p> : null}
            <Button type="submit" size="lg" disabled={!ready || !sender.trim() || pending}>{pending ? "กำลังสร้างลิงก์…" : "สร้างลิงก์ของขวัญ"}</Button>
          </fieldset>
        </form>
        <div ref={feedback} tabIndex={-1} className="activity-feedback" aria-live="polite">{state.status === "error" ? <p role="alert" className="activity-error">{state.error}</p> : null}{created ? <section className="activity-created"><h3>ของขวัญของคุณมีลิงก์แล้ว</h3><p>ส่งไปหาเขาได้เลย หรือเปิดดูแบบคนรับก่อนก็ได้</p><ShareSheet path={`/g/${created.slug}`} title={created.title} fileName={`paradisefest-${created.slug}`} /><Link href={`/g/${created.slug}`} className="link-ink" onClick={() => send.current?.close()}>เปิดดูของขวัญ</Link></section> : null}</div>
        <button type="button" className="xt-close" onClick={() => send.current?.close()}>ปิด</button>
      </div>
    </dialog>
  </main>;
}
