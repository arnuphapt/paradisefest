"use client";
import { ActivityEditorProvider } from "./editor-context";
import Link from "next/link";
import { useActionState, useRef, useState, useEffect } from "react";
import { createActivityGift, type CreateActivityState } from "@/app/create/activity-actions";
import { Button } from "@/components/ui/button";
import { ShareSheet } from "@/components/share-sheet";
import { Scrap } from "@/components/gift-visual";
import { Tape } from "@/components/tape";
import { SeasonDecor } from "@/components/season-decor";
import { initialActivity, parseActivityPayload, type ActivityPayload, type ActivityType } from "@/lib/activities";
import { getFeatureByType } from "@/lib/features";
import { applyXmasMode, XmasOptions } from "./xmas-options";
import { XMAS_EVENT_MODES, XmasModeScene, type XmasModeId } from "./xmas-mode-picker";
import { ActivityPresentation } from "./presentation";
const initialState: CreateActivityState = { status: "idle" };
const stepHeadings = ["แต่งให้เป็นของเขา", "ฝากข้อความจากใจ", "ตรวจของขวัญก่อนส่ง"];
const stepDescriptions = ["เลือกแบบและรายละเอียด ตัวอย่างจะเปลี่ยนให้ทันที", "ใส่ชื่อและข้อความที่อยากให้เขาได้อ่าน", "ดูตัวอย่างอีกครั้ง แล้วสร้างลิงก์ของคุณ"];
export function ActivityCreator({ type, initialMode }: { type: ActivityType; initialMode?: string }) {
  const feature = getFeatureByType(type)!;
  const [payload, setPayload] = useState(() => { const preset = XMAS_EVENT_MODES.find(m => m.id === initialMode); return preset ? applyXmasMode(initialActivity(), preset.id) : initialActivity(); }), [step, setStep] = useState(0), [sender, setSender] = useState(""), [title, setTitle] = useState(feature.name), [message, setMessage] = useState(""), [dismissed, setDismissed] = useState("");
  const [state, action, pending] = useActionState(createActivityGift, initialState), feedback = useRef<HTMLDivElement>(null);
  useEffect(() => { if (state.status !== "idle") feedback.current?.focus(); }, [state]);
  const changed = () => { if (state.status === "success") setDismissed(state.slug); };
  const update = (next: ActivityPayload) => { changed(); setPayload(next); };
  const ready = parseActivityPayload(type, payload) !== null;
  let notReadyMessage = "กลับไปเลือกแบบของขวัญก่อนนะ";
  if (payload.mode === "tree") notReadyMessage = "กลับไปเพิ่มข้อความบนลูกบอลให้ครบก่อนนะ";
  else if (payload.mode === "booth") notReadyMessage = "กลับไปเพิ่มรูปให้ครบ 4 ภาพก่อนนะ";
  else if (payload.mode === "globe") notReadyMessage = "เลือกกล่องของขวัญ + ลูกแก้วหิมะ แล้วกรอกให้ครบก่อนนะ";
  const created = state.status === "success" && state.slug !== dismissed ? state : null;
  const [previewOpen, setPreviewOpen] = useState<boolean | null>(null);
  const previewExpanded = previewOpen ?? step === 2;
  const changeStep = (next: number) => { setStep(next); setPreviewOpen(null); };
  const pickingMode = step === 0 && !payload.mode;
  function handleScenePick(id: XmasModeId) {
    update(applyXmasMode(payload, id));
    requestAnimationFrame(() => {
      document.querySelector<HTMLInputElement>(`.xmas-modes-compact input[name="xmas-mode"][value="${id}"]`)?.focus({ preventScroll: true });
      document.querySelector(".creator-settings")?.scrollIntoView({
        block: "start",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
    });
  }
  return <ActivityEditorProvider payload={payload} onChange={update} onInspect={() => { if (window.innerWidth <= 700) { setPreviewOpen(true); requestAnimationFrame(() => document.querySelector(".creator-preview")?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })); } }}><nav aria-label="ขั้นตอนทำของขวัญ" className="activity-step-nav">{["แต่งของขวัญ", "เขียนถึงเขา", "ส่งให้คนสำคัญ"].map((s, i) => <button key={s} type="button" aria-current={step === i ? "step" : undefined} onClick={() => changeStep(i)} disabled={pending}><span>{i + 1}</span>{s}</button>)}</nav>{pickingMode ? <div data-xmas-picking=""><XmasModeScene mode={payload.mode} onPick={handleScenePick} /></div> : <div className="creator-workspace activity-workspace"><section className="creator-preview" aria-label="ตัวอย่างของขวัญ"><Scrap color="blue" season="xmas" className="stage-scrap stage-scrap--a" /><Scrap color="pink" season="xmas" className="stage-scrap stage-scrap--b" /><Tape color="yellow" season="xmas" className="tape-tl" /><div className="stage-paper"><SeasonDecor slot="stage" season="xmas" /><div className="creator-preview-label"><h2>เขาจะเห็นแบบนี้</h2><span>ลองเล่นก่อนส่งได้</span><button type="button" className="activity-preview-toggle" aria-expanded={previewExpanded} aria-controls="activity-preview-content" onClick={() => setPreviewOpen(!previewExpanded)}>{previewExpanded ? "ย่อตัวอย่าง" : "ดูตัวอย่าง"}</button></div><div id="activity-preview-content" className="activity-preview-content" data-expanded={previewExpanded}><ActivityPresentation type={type} payload={payload} title={title} message={message} sender={sender} /></div></div></section><div className="creator-settings activity-settings"><form action={action}><input type="hidden" name="type" value={type} /><input type="hidden" name="payload" value={JSON.stringify(payload)} /><input type="hidden" name="sender_name" value={sender} /><input type="hidden" name="title" value={title} /><input type="hidden" name="message" value={message} />
        <fieldset className="activity-form-body" disabled={pending}>
          <div className="activity-section-heading"><h2>{stepHeadings[step]}</h2><p>{stepDescriptions[step]}</p></div>
          {step === 0 ? <section aria-label="แต่งของขวัญ"><XmasOptions value={payload} onChange={update} /></section> : null}
          {step === 1 ? <section className="activity-note-fields" aria-label="ข้อความถึงคนสำคัญ"><h2>เขียนให้เหมือนคุยกัน</h2><label className="notebook-field"><span>ถึงใคร</span><input autoComplete="off" maxLength={60} value={payload.recipient} onChange={e => update({ ...payload, recipient: e.target.value })} placeholder="ชื่อหรือคำที่คุณใช้เรียกเขา" /></label><label className="notebook-field"><span>ชื่อของขวัญ</span><input maxLength={80} value={title} onChange={e => { changed(); setTitle(e.target.value); }} /></label><label className="notebook-field"><span>อยากบอกเขาว่าอะไร</span><textarea rows={4} maxLength={500} value={message} onChange={e => { changed(); setMessage(e.target.value); }} placeholder="ไม่ต้องเขียนยาว แค่เป็นคำของคุณ" /><small>{message.length}/500</small></label><label className="notebook-field"><span>จากใคร <span className="activity-required">(จำเป็น)</span></span><input autoComplete="given-name" maxLength={60} value={sender} onChange={e => { changed(); setSender(e.target.value); }} placeholder="ชื่อผู้ส่ง" /></label></section> : null}
          {step === 2 ? <section className="activity-send"><h2>พร้อมเดินทางไปหาเขาแล้ว</h2><p>เช็กตัวอย่างทางซ้ายให้พอใจ แล้วสร้างลิงก์และ QR Code ส่งให้เขาได้เลย</p><dl><div><dt>ของขวัญ</dt><dd>{title || feature.name}</dd></div><div><dt>ถึง</dt><dd>{payload.recipient || "คนสำคัญ"}</dd></div><div><dt>จาก</dt><dd>{sender || "ยังไม่ได้ใส่ชื่อผู้ส่ง"}</dd></div></dl>{!ready ? <p className="activity-error">{notReadyMessage}</p> : null}{!sender.trim() ? <p className="activity-error">ใส่ชื่อผู้ส่งในขั้นเขียนถึงเขาก่อนนะ</p> : null}<Button type="submit" size="lg" disabled={!ready || !sender.trim() || pending}>{pending ? "กำลังสร้างลิงก์…" : "สร้างลิงก์ของขวัญ"}</Button></section> : null}
          <div className="activity-step-actions">{step > 0 ? <Button variant="ghost" onClick={() => changeStep(step - 1)}>กลับไปแก้อีกนิด</Button> : null}{step < 2 ? <Button onClick={() => changeStep(step + 1)}>{step === 0 ? "เขียนถึงเขา" : "ตรวจแล้วส่ง"}</Button> : null}</div>
        </fieldset>
      </form>
      <div ref={feedback} tabIndex={-1} className="activity-feedback" aria-live="polite">{state.status === "error" ? <p role="alert" className="activity-error">{state.error}</p> : null}{created ? <section className="activity-created"><Tape color="yellow" season="xmas" className="tape-tc" /><h2>ของขวัญของคุณมีลิงก์แล้ว</h2><p>ส่งไปหาเขาได้เลย หรือเปิดดูแบบคนรับก่อนก็ได้</p><ShareSheet path={`/g/${created.slug}`} title={created.title} fileName={`paradisefest-${created.slug}`} /><Link href={`/g/${created.slug}`} className="link-ink">เปิดดูของขวัญ</Link></section> : null}</div>
    </div>
  </div>}</ActivityEditorProvider>;
}
