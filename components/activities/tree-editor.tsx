"use client";
import Link from "next/link";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { createActivityGift, type CreateActivityState } from "@/app/create/activity-actions";
import { Button } from "@/components/ui/button";
import { ShareSheet } from "@/components/share-sheet";
import { getFeatureByType } from "@/lib/features";
import { DEFAULT_TREE, initialActivity, parseActivityPayload, type ActivityPayload } from "@/lib/activities";
import { applyXmasMode, XmasOptions } from "./xmas-options";
import { XmasTree, type TreeInset } from "./xmas-tree";

const initialState: CreateActivityState = { status: "idle" };
const STEPS = ["แต่งต้นไม้", "เขียนถึงเขา", "ส่งให้เขา"];
const GIFT_TITLE = getFeatureByType("xmas")!.name;
// keep in sync with the 900px breakpoint in activities.css (.te-panel)
const DESKTOP = "(min-width: 900px)";

/** Full-screen night-scene tree editor: the live tree fills the viewport, a floating panel (side on desktop, bottom sheet on mobile) walks the creator steps. */
export function TreeEditor() {
  const [payload, setPayload] = useState<ActivityPayload>(() => applyXmasMode(initialActivity(), "tree"));
  const [step, setStep] = useState(0), [sender, setSender] = useState(""), [title, setTitle] = useState(GIFT_TITLE), [message, setMessage] = useState(""), [dismissed, setDismissed] = useState("");
  const [open, setOpen] = useState(false), [inset, setInset] = useState<TreeInset>({ r: 0, b: 0 }), [faceRequest, setFaceRequest] = useState<{ index: number }>();
  const [state, action, pending] = useActionState(createActivityGift, initialState);
  const feedback = useRef<HTMLDivElement>(null), panel = useRef<HTMLElement>(null), drag = useRef<{ y: number } | null>(null);
  const bodyId = useId(), headId = useId();
  useEffect(() => { if (state.status !== "idle") feedback.current?.focus(); }, [state]);

  // tell the scene how much of the viewport the panel covers so the tree stays visible beside/above it
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect(), side = matchMedia(DESKTOP).matches;
      const next = side ? { r: Math.round(window.innerWidth - rect.left + 8), b: 0 } : { r: 0, b: Math.round(window.innerHeight - rect.top) };
      setInset(cur => (cur.r === next.r && cur.b === next.b ? cur : next));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el); window.addEventListener("resize", measure); measure();
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  }, []);

  const changed = () => { if (state.status === "success") setDismissed(state.slug); };
  const update = (next: ActivityPayload) => {
    changed();
    // turn the tree so the bauble being added or edited faces the viewer
    const a = payload.tree?.baubles ?? [], b = next.tree?.baubles ?? [];
    const idx = b.length > a.length ? b.length - 1 : b.length === a.length ? b.findIndex((x, i) => x.text !== a[i].text || x.color !== a[i].color) : -1;
    if (idx >= 0) setFaceRequest({ index: idx });
    setPayload(next);
  };
  const ready = parseActivityPayload("xmas", payload) !== null;
  const created = state.status === "success" && state.slug !== dismissed ? state : null;
  const go = (next: number) => { setStep(next); panel.current?.querySelector(".te-body")?.scrollTo({ top: 0 }); };

  const onHandleDown = (e: React.PointerEvent) => { drag.current = { y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); };
  const onHandleUp = (e: React.PointerEvent) => {
    const d = drag.current; drag.current = null;
    if (!d) return;
    const dy = e.clientY - d.y;
    if (Math.abs(dy) > 24) { setOpen(dy < 0); e.preventDefault(); }
    else setOpen(o => !o);
  };

  const tree = payload.tree ?? DEFAULT_TREE;
  return <main id="main-content" className="xt-page te-page" data-season="xmas">
    <XmasTree variant="editor" tree={tree} message={message} sender={sender} recipient={payload.recipient} inset={inset} faceRequest={faceRequest} />
    <header className="xt-top te-top">
      <Link href="/" className="xt-wordmark">paradisefest</Link>
      <Link href="/create/xmas" className="te-back">← กลับไปงานคริสต์มาส</Link>
    </header>
    <section ref={panel} className="te-panel" aria-labelledby={headId} data-open={open}>
      <h1 id={headId} className="sr-only">ทำต้นคริสต์มาสของคุณ</h1>
      <button type="button" className="te-handle" aria-expanded={open} aria-controls={bodyId} onPointerDown={onHandleDown} onPointerUp={onHandleUp} onPointerCancel={() => { drag.current = null; }} onClick={e => { if (e.detail === 0) setOpen(o => !o); }}>
        <span className="te-grip" aria-hidden="true" />
        <span className="te-handle-text">{STEPS[step]} <small>ขั้น {step + 1}/3 · {open ? "แตะเพื่อย่อ" : "แตะเพื่อแต่งต้นไม้"}</small></span>
      </button>
      <div id={bodyId} className="te-body activity-settings">
        <nav aria-label="ขั้นตอนทำต้นไม้" className="te-steps">{STEPS.map((s, i) => <button key={s} type="button" aria-current={step === i ? "step" : undefined} onClick={() => go(i)} disabled={pending}><span>{i + 1}</span>{s}</button>)}</nav>
        <form action={action}>
          <input type="hidden" name="type" value="xmas" /><input type="hidden" name="payload" value={JSON.stringify(payload)} /><input type="hidden" name="sender_name" value={sender} /><input type="hidden" name="title" value={title} /><input type="hidden" name="message" value={message} />
          <fieldset className="activity-form-body" disabled={pending}>
            {step === 0 ? <section aria-label="แต่งต้นไม้"><XmasOptions value={payload} onChange={update} /></section> : null}
            {step === 1 ? <section className="activity-note-fields" aria-label="ข้อความถึงคนสำคัญ">
              <p className="activity-help">ข้อความหลักจะอยู่ในจดหมายที่ดาวบนยอดต้นไม้ เขาแตะดาวเพื่ออ่านได้เลย</p>
              <label className="notebook-field"><span>ถึงใคร</span><input autoComplete="off" maxLength={60} value={payload.recipient} onChange={e => update({ ...payload, recipient: e.target.value })} placeholder="ชื่อหรือคำที่คุณใช้เรียกเขา" /></label>
              <label className="notebook-field"><span>ชื่อของขวัญ</span><input maxLength={80} value={title} onChange={e => { changed(); setTitle(e.target.value); }} /></label>
              <label className="notebook-field"><span>จดหมายในดาว</span><textarea rows={4} maxLength={500} value={message} onChange={e => { changed(); setMessage(e.target.value); }} placeholder="ไม่ต้องเขียนยาว แค่เป็นคำของคุณ" /><small>{message.length}/500</small></label>
              <label className="notebook-field"><span>จากใคร <span className="activity-required">(จำเป็น)</span></span><input autoComplete="given-name" maxLength={60} value={sender} onChange={e => { changed(); setSender(e.target.value); }} placeholder="ชื่อผู้ส่ง" /></label>
            </section> : null}
            {step === 2 ? <section className="activity-send" aria-label="ส่งต้นไม้">
              <p>ลองลากหมุนต้นไม้ แตะลูกบอลและดาวดูอีกรอบ แล้วสร้างลิงก์กับ QR Code ส่งให้เขาได้เลย</p>
              <dl><div><dt>ของขวัญ</dt><dd>{title || GIFT_TITLE}</dd></div><div><dt>ถึง</dt><dd>{payload.recipient || "คนสำคัญ"}</dd></div><div><dt>จาก</dt><dd>{sender || "ยังไม่ได้ใส่ชื่อผู้ส่ง"}</dd></div></dl>
              {!ready ? <p className="activity-error">กลับไปเพิ่มข้อความบนลูกบอลให้ครบก่อนนะ</p> : null}
              {!sender.trim() ? <p className="activity-error">ใส่ชื่อผู้ส่งในขั้นเขียนถึงเขาก่อนนะ</p> : null}
              <Button type="submit" size="lg" disabled={!ready || !sender.trim() || pending}>{pending ? "กำลังสร้างลิงก์…" : "สร้างลิงก์ของขวัญ"}</Button>
            </section> : null}
            <div className="activity-step-actions">{step > 0 ? <Button variant="ghost" onClick={() => go(step - 1)}>กลับไปแก้อีกนิด</Button> : null}{step < 2 ? <Button onClick={() => go(step + 1)}>{step === 0 ? "เขียนถึงเขา" : "ตรวจแล้วส่ง"}</Button> : null}</div>
          </fieldset>
        </form>
        <div ref={feedback} tabIndex={-1} className="activity-feedback" aria-live="polite">{state.status === "error" ? <p role="alert" className="activity-error">{state.error}</p> : null}{created ? <section className="activity-created"><h2>ของขวัญของคุณมีลิงก์แล้ว</h2><p>ส่งไปหาเขาได้เลย หรือเปิดดูแบบคนรับก่อนก็ได้</p><ShareSheet path={`/g/${created.slug}`} title={created.title} fileName={`paradisefest-${created.slug}`} /><Link href={`/g/${created.slug}`} className="link-ink">เปิดดูของขวัญ</Link></section> : null}</div>
      </div>
    </section>
  </main>;
}
