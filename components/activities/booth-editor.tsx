"use client";
import Link from "next/link";
import { useActionState, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createActivityGift, type CreateActivityState } from "@/app/create/activity-actions";
import { Button } from "@/components/ui/button";
import { ShareSheet } from "@/components/share-sheet";
import stickerGroups from "@/content/activities/stickerGroups.json";
import xmasFrames from "@/content/activities/xmas-frames.json";
import { getFeatureByType } from "@/lib/features";
import { DEFAULT_BOOTH, initialActivity, parseActivityPayload, STICKER_GROUP_SIZE, stickerLabel, stickerUrl, type ActivityPayload, type XmasBooth } from "@/lib/activities";
import { BoothPrinter } from "./booth-printer";
import { BoothShoot } from "./booth-shoot";
import { PhotoStrip } from "./photobooth";
import { applyXmasMode } from "./xmas-options";

const initialState: CreateActivityState = { status: "idle" };
const GIFT_TITLE = getFeatureByType("xmas")!.name;
const STEPS = [["shoot", "ถ่ายรูป"], ["print", "ปริ้นและแต่ง"], ["write", "เขียนถึงเขา"], ["send", "ส่งให้เขา"]] as const;
type Step = (typeof STEPS)[number][0];
const TITLES: Record<Step, string> = { shoot: "ถ่ายรูป 4 ช็อต", print: "ปริ้นรูปของคุณ", write: "เขียนถึงเขา", send: "ส่งให้คนสำคัญ" };
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Camera-first Christmas photo booth: shoot 4 frames, watch the strip print out of the printer, decorate it, then write and send. */
export function BoothEditor() {
  const [payload, setPayload] = useState<ActivityPayload>(() => applyXmasMode(initialActivity(), "booth"));
  const [step, setStep] = useState<Step>("shoot");
  const [sender, setSender] = useState(""), [title, setTitle] = useState(GIFT_TITLE), [message, setMessage] = useState(""), [dismissed, setDismissed] = useState("");
  const [group, setGroup] = useState(stickerGroups[0]?.k ?? "xmas");
  const [printKey, setPrintKey] = useState(0), [printed, setPrinted] = useState(false), [note, setNote] = useState("");
  const [state, action, pending] = useActionState(createActivityGift, initialState);
  const feedback = useRef<HTMLDivElement>(null), heading = useRef<HTMLHeadingElement>(null), first = useRef(true);
  useEffect(() => { if (state.status !== "idle") feedback.current?.focus(); }, [state]);
  // focus management: every step change lands on its title (and the print step on the stage at the top)
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    heading.current?.focus({ preventScroll: true });
    if (step === "print") window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" });
  }, [step]);

  const booth = payload.xmasBooth ?? DEFAULT_BOOTH;
  const changed = () => { if (state.status === "success") setDismissed(state.slug); };
  const setBooth = (patch: Partial<XmasBooth>) => { changed(); setPayload(p => ({ ...p, xmasBooth: { ...(p.xmasBooth ?? DEFAULT_BOOTH), ...patch } })); };
  const setPhoto = (slot: number, dataUrl: string) => setPayload(p => {
    const cur = p.xmasBooth ?? DEFAULT_BOOTH, photos = [...cur.photos];
    photos[Math.min(slot, photos.length)] = dataUrl;
    return { ...p, xmasBooth: { ...cur, photos: photos.slice(0, 4) } };
  });
  const ready = parseActivityPayload("xmas", payload) !== null;
  const created = state.status === "success" && state.slug !== dismissed ? state : null;
  const frame = xmasFrames.find(f => f.id === booth.frame);
  const strip = useMemo(() => ({ version: 1 as const, recipient: payload.recipient, photos: booth.photos, filter: booth.filter, stickers: booth.stickers }), [payload.recipient, booth.photos, booth.filter, booth.stickers]);

  const goPrint = () => { setPrinted(false); setPrintKey(k => k + 1); setNote("กำลังปริ้นรูป"); setStep("print"); };
  const onPrinted = useCallback(() => { setPrinted(true); setNote("ปริ้นเสร็จแล้ว ลากสติกเกอร์ไปวางบนแถบรูปได้เลย"); }, []);
  const addSticker = (index: number) => {
    const n = booth.stickers.length;
    if (n >= 12) return;
    setBooth({ stickers: [...booth.stickers, { group, index, x: Math.round((0.22 + (n % 3) * 0.28) * 1000) / 1000, y: Math.round(Math.min(0.88, 0.2 + Math.floor(n / 3) * 0.2) * 1000) / 1000 }] });
  };
  const stepIndex = STEPS.findIndex(s => s[0] === step);

  return <main id="main-content" className="bt-page">
    <header className="bt-top">
      <Link href="/" className="bt-wordmark">paradisefest</Link>
      <Link href="/create/xmas" className="bt-back">← กลับไปงานคริสต์มาส</Link>
    </header>
    <div className="bt-head">
      <h1>บูธคริสต์มาส<span className="bt-h1-tail"> ที่ทำด้วยใจ</span></h1>
      <ol className="bt-steps" aria-label="ขั้นตอนทำรูปจากบูธ">{STEPS.map(([id, label], i) => <li key={id} aria-current={step === id ? "step" : undefined} data-done={i < stepIndex}><span>{i + 1}</span>{label}</li>)}</ol>
      <h2 ref={heading} tabIndex={-1} className="bt-step-title">{TITLES[step]}</h2>
    </div>
    <p className="sr-only" role="status" aria-live="polite">{note}</p>

    {step === "shoot" ? <BoothShoot booth={booth} onBooth={setBooth} onPhoto={setPhoto} onPrint={goPrint} say={setNote} /> : <div className="bt-work" data-step={step}>
      <div className="bt-stage">
        <BoothPrinter key={printKey} onPrinted={onPrinted}>
          <PhotoStrip payload={strip} message={message} sender={sender} frame={frame} onStickersChange={step === "print" && printed ? stickers => setBooth({ stickers }) : undefined} />
        </BoothPrinter>
      </div>

      <section className="bt-panel activity-settings" aria-label={TITLES[step]}>
        {step === "print" ? <>
          <p className="activity-help">{printed ? "ลากสติกเกอร์บนแถบรูปเพื่อย้าย หรือโฟกัสแล้วกดลูกศร / Delete เพื่อเลื่อนและลบ" : "แถบรูปกำลังออกจากเครื่อง รอแป๊บนึงนะ"}</p>
          <div className="bt-groups" role="group" aria-label="ชุดสติกเกอร์">
            {stickerGroups.map(g => <button key={g.k} type="button" className="activity-tool" aria-pressed={group === g.k} onClick={() => setGroup(g.k)}>{g.th}</button>)}
          </div>
          <div className="bt-stickers" role="group" aria-label={`สติกเกอร์ ${booth.stickers.length}/12`}>
            {Array.from({ length: STICKER_GROUP_SIZE }, (_, i) => i + 1).map(index => (
              <button key={`${group}-${index}`} type="button" aria-label={`เพิ่มสติกเกอร์ ${stickerLabel(group, index)}`} disabled={!printed || booth.stickers.length >= 12} onClick={() => addSticker(index)}>
                <img src={stickerUrl(group, index)} alt="" width={56} height={56} loading="lazy" />
              </button>
            ))}
          </div>
          {booth.stickers.length > 0 ? <div className="bt-placed">{booth.stickers.map((s, i) => <button key={`${s.group}-${s.index}-${i}`} type="button" className="activity-tool" aria-label={`ลบสติกเกอร์ ${stickerLabel(s.group, s.index)}`} onClick={() => setBooth({ stickers: booth.stickers.filter((_, n) => n !== i) })}>{stickerLabel(s.group, s.index)} ×</button>)}</div> : null}
          <div className="bt-actions">
            <Button variant="ghost" onClick={() => setStep("shoot")}>ถ่ายใหม่</Button>
            <Button variant="ghost" disabled={!printed} onClick={goPrint}>ปริ้นใหม่</Button>
            <Button disabled={!printed} onClick={() => setStep("write")}>เขียนถึงเขา</Button>
          </div>
        </> : <>
        <form action={action}>
          <input type="hidden" name="type" value="xmas" /><input type="hidden" name="payload" value={JSON.stringify(payload)} /><input type="hidden" name="sender_name" value={sender} /><input type="hidden" name="title" value={title} /><input type="hidden" name="message" value={message} />
          <fieldset className="activity-form-body" disabled={pending}>
            {step === "write" ? <section className="activity-note-fields" aria-label="ข้อความถึงคนสำคัญ">
              <label className="notebook-field"><span>ถึงใคร</span><input autoComplete="off" maxLength={60} value={payload.recipient} onChange={e => { changed(); setPayload(p => ({ ...p, recipient: e.target.value })); }} placeholder="ชื่อหรือคำที่คุณใช้เรียกเขา" /></label>
              <label className="notebook-field"><span>ชื่อของขวัญ</span><input maxLength={80} value={title} onChange={e => { changed(); setTitle(e.target.value); }} /></label>
              <label className="notebook-field"><span>อยากบอกเขาว่าอะไร</span><textarea rows={4} maxLength={500} value={message} onChange={e => { changed(); setMessage(e.target.value); }} placeholder="ไม่ต้องเขียนยาว แค่เป็นคำของคุณ" /><small>{message.length}/500</small></label>
              <label className="notebook-field"><span>จากใคร <span className="activity-required">(จำเป็น)</span></span><input autoComplete="given-name" maxLength={60} value={sender} onChange={e => { changed(); setSender(e.target.value); }} placeholder="ชื่อผู้ส่ง" /></label>
            </section> : <section className="activity-send" aria-label="ส่งรูปจากบูธ">
              <p>เช็กแถบรูปด้านข้างให้พอใจ แล้วสร้างลิงก์และ QR Code ส่งให้เขาได้เลย</p>
              <dl><div><dt>ของขวัญ</dt><dd>{title || GIFT_TITLE}</dd></div><div><dt>ถึง</dt><dd>{payload.recipient || "คนสำคัญ"}</dd></div><div><dt>จาก</dt><dd>{sender || "ยังไม่ได้ใส่ชื่อผู้ส่ง"}</dd></div></dl>
              {!ready ? <p className="activity-error">กลับไปถ่ายรูปให้ครบ 4 ภาพก่อนนะ</p> : null}
              {!sender.trim() ? <p className="activity-error">ใส่ชื่อผู้ส่งในขั้นเขียนถึงเขาก่อนนะ</p> : null}
              <Button type="submit" size="lg" disabled={!ready || !sender.trim() || pending}>{pending ? "กำลังสร้างลิงก์…" : "สร้างลิงก์ของขวัญ"}</Button>
            </section>}
            <div className="activity-step-actions">
              <Button variant="ghost" onClick={() => setStep(step === "write" ? "print" : "write")}>{step === "write" ? "กลับไปแต่งสติกเกอร์" : "กลับไปแก้อีกนิด"}</Button>
              {step === "write" ? <Button onClick={() => setStep("send")}>ตรวจแล้วส่ง</Button> : null}
            </div>
          </fieldset>
        </form>
        <div ref={feedback} tabIndex={-1} className="activity-feedback" aria-live="polite">{state.status === "error" ? <p role="alert" className="activity-error">{state.error}</p> : null}{created ? <section className="activity-created"><h2>ของขวัญของคุณมีลิงก์แล้ว</h2><p>ส่งไปหาเขาได้เลย หรือเปิดดูแบบคนรับก่อนก็ได้</p><ShareSheet path={`/g/${created.slug}`} title={created.title} fileName={`paradisefest-${created.slug}`} /><Link href={`/g/${created.slug}`} className="link-ink">เปิดดูของขวัญ</Link></section> : null}</div>
      </>}
      </section>
    </div>}
  </main>;
}
