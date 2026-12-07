"use client";
import { KeepsakeOptions } from "./keepsake";
import { ActivityEditorProvider } from "./editor-context";
import Link from "next/link";
import { useActionState, useRef, useState, useEffect } from "react";
import { createActivityGift, type CreateActivityState } from "@/app/create/activity-actions";
import { Button } from "@/components/ui/button";
import { ShareSheet } from "@/components/share-sheet";
import { Scrap } from "@/components/gift-visual";
import { Tape } from "@/components/tape";
import { SeasonDecor } from "@/components/season-decor";
import { COUPLE_QUESTIONS } from "@/content/activities/couple";
import { initialActivity, parseActivityPayload, type ActivityPayload, type ActivityType } from "@/lib/activities";
import { getFeatureByType } from "@/lib/features";
import { CakeOptions, BouquetOptions, CrochetOptions } from "./model-options";
import { BoothOptions } from "./photobooth";
import { AskOptions } from "./ask";
import { TarotOptions } from "./cards";
import { XmasOptions } from "./xmas-options";
import { ActivityPresentation } from "./presentation";
const initialState: CreateActivityState = { status: "idle" };
const stepHeadings = ["แต่งให้เป็นของเขา", "ฝากข้อความจากใจ", "ตรวจของขวัญก่อนส่ง"];
const stepDescriptions = ["เลือกแบบและรายละเอียด ตัวอย่างจะเปลี่ยนให้ทันที", "ใส่ชื่อและข้อความที่อยากให้เขาได้อ่าน", "ดูตัวอย่างอีกครั้ง แล้วสร้างลิงก์ของคุณ"];
export function ActivityCreator({ type }: { type: ActivityType }) {
  const feature = getFeatureByType(type)!;
  const [payload, setPayload] = useState(() => initialActivity(type)), [step, setStep] = useState(0), [sender, setSender] = useState(""), [title, setTitle] = useState(type === "ask" ? "ไปเดินเล่นด้วยกันไหม" : feature.name), [message, setMessage] = useState(""), [dismissed, setDismissed] = useState("");
  const [state, action, pending] = useActionState(createActivityGift, initialState), feedback = useRef<HTMLDivElement>(null);
  useEffect(() => { if (state.status !== "idle") feedback.current?.focus(); }, [state]);
  const changed = () => { if (state.status === "success") setDismissed(state.slug); };
  const update = (next: ActivityPayload) => { changed(); setPayload(next); };
  const ready = parseActivityPayload(type, payload) !== null;
  const created = state.status === "success" && state.slug !== dismissed ? state : null;
  const [previewOpen, setPreviewOpen] = useState<boolean | null>(null);
  const previewExpanded = previewOpen ?? step === 2;
  const changeStep = (next: number) => { setStep(next); setPreviewOpen(null); };
  return <ActivityEditorProvider payload={payload} onChange={update} onInspect={() => { if (window.innerWidth <= 700) { setPreviewOpen(true); requestAnimationFrame(() => document.querySelector(".creator-preview")?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })); } }}><nav aria-label="ขั้นตอนทำของขวัญ" className="activity-step-nav">{["แต่งของขวัญ", "เขียนถึงเขา", "ส่งให้คนสำคัญ"].map((s, i) => <button key={s} type="button" aria-current={step === i ? "step" : undefined} onClick={() => changeStep(i)} disabled={pending}><span>{i + 1}</span>{s}</button>)}</nav><div className="creator-workspace activity-workspace"><section className="creator-preview" aria-label="ตัวอย่างของขวัญ"><Scrap color="blue" className="stage-scrap stage-scrap--a" /><Scrap color="pink" className="stage-scrap stage-scrap--b" /><Tape color="yellow" className="tape-tl" /><div className="stage-paper"><SeasonDecor slot="stage" /><div className="creator-preview-label"><h2>เขาจะเห็นแบบนี้</h2><span>ลองเล่นก่อนส่งได้</span><button type="button" className="activity-preview-toggle" aria-expanded={previewExpanded} aria-controls="activity-preview-content" onClick={() => setPreviewOpen(!previewExpanded)}>{previewExpanded ? "ย่อตัวอย่าง" : "ดูตัวอย่าง"}</button></div><div id="activity-preview-content" className="activity-preview-content" data-expanded={previewExpanded}><ActivityPresentation type={type} payload={payload} title={title} message={message} sender={sender} /></div></div></section><div className="creator-settings activity-settings"><form action={action}><input type="hidden" name="type" value={type} /><input type="hidden" name="payload" value={JSON.stringify(payload)} /><input type="hidden" name="sender_name" value={sender} /><input type="hidden" name="title" value={title} /><input type="hidden" name="message" value={message} />
        <fieldset className="activity-form-body" disabled={pending}>
          <div className="activity-section-heading"><h2>{stepHeadings[step]}</h2><p>{stepDescriptions[step]}</p></div>
          {step === 0 ? <section aria-label="แต่งของขวัญ">{type === "cake" ? <CakeOptions value={payload} onChange={update} /> : type === "bouquet" ? <BouquetOptions value={payload} onChange={update} /> : type === "crochet" ? <CrochetOptions value={payload} onChange={update} /> : type === "booth" ? <BoothOptions value={payload} onChange={update} /> : type === "ask" ? <AskOptions value={payload} onChange={update} /> : type === "tarot" ? <TarotOptions value={payload} onChange={update} /> : type === "xmas" ? <XmasOptions value={payload} onChange={update} /> : type === "couple-cards" ? <fieldset className="activity-fieldset"><legend>เลือกเรื่องที่อยากทายใจกัน</legend>{COUPLE_QUESTIONS.map(q => <label key={q.id} className="question-row"><input type="checkbox" checked={payload.questionIds?.includes(q.id) ?? false} onChange={() => update({ ...payload, questionIds: payload.questionIds?.includes(q.id) ? payload.questionIds.filter(id => id !== q.id) : [...(payload.questionIds ?? []), q.id] })} /><span>{q.question}</span></label>)}<p className="activity-help">แต่ละคนตอบของตัวเองและทายอีกคน คำตอบจะเปิดเมื่อทั้งสองคนตอบครบ</p></fieldset> : null}</section> : null}
          {step === 1 ? <section className="activity-note-fields" aria-label="ข้อความถึงคนสำคัญ"><h2>เขียนให้เหมือนคุยกัน</h2><label className="notebook-field"><span>ถึงใคร</span><input autoComplete="off" maxLength={60} value={payload.recipient} onChange={e => update({ ...payload, recipient: e.target.value })} placeholder="ชื่อหรือคำที่คุณใช้เรียกเขา" /></label><label className="notebook-field"><span>ชื่อของขวัญ{type === "ask" ? " / คำชวน" : ""}</span><input maxLength={80} value={title} onChange={e => { changed(); setTitle(e.target.value); }} /></label><label className="notebook-field"><span>อยากบอกเขาว่าอะไร</span><textarea rows={4} maxLength={500} value={message} onChange={e => { changed(); setMessage(e.target.value); }} placeholder="ไม่ต้องเขียนยาว แค่เป็นคำของคุณ" /><small>{message.length}/500</small></label><label className="notebook-field"><span>จากใคร <span className="activity-required">(จำเป็น)</span></span><input autoComplete="given-name" maxLength={60} value={sender} onChange={e => { changed(); setSender(e.target.value); }} placeholder="ชื่อผู้ส่ง" /></label>{type === "cake" || type === "bouquet" ? <KeepsakeOptions type={type} value={payload} onChange={update} /> : null}</section> : null}
          {step === 2 ? <section className="activity-send"><h2>พร้อมเดินทางไปหาเขาแล้ว</h2><p>เช็กตัวอย่างทางซ้ายให้พอใจ แล้วสร้างลิงก์และ QR Code ส่งให้เขาได้เลย</p><dl><div><dt>ของขวัญ</dt><dd>{title || feature.name}</dd></div><div><dt>ถึง</dt><dd>{payload.recipient || "คนสำคัญ"}</dd></div><div><dt>จาก</dt><dd>{sender || "ยังไม่ได้ใส่ชื่อผู้ส่ง"}</dd></div></dl>{!ready ? <p className="activity-error">{type === "booth" ? "เพิ่มรูปให้ครบ 4 รูปก่อนนะ" : type === "tarot" ? "เลือกไพ่ให้ครบ 3 ใบก่อนนะ" : type === "xmas" ? "เลือกกล่องของขวัญ + ลูกแก้วหิมะ แล้วกรอกให้ครบก่อนนะ" : "กลับไปเลือกแบบของขวัญให้ครบก่อนนะ"}</p> : null}{!sender.trim() ? <p className="activity-error">ใส่ชื่อผู้ส่งในขั้นเขียนถึงเขาก่อนนะ</p> : null}<Button type="submit" size="lg" disabled={!ready || !sender.trim() || pending}>{pending ? "กำลังสร้างลิงก์…" : "สร้างลิงก์ของขวัญ"}</Button></section> : null}
          <div className="activity-step-actions">{step > 0 ? <Button variant="ghost" onClick={() => changeStep(step - 1)}>กลับไปแก้อีกนิด</Button> : null}{step < 2 ? <Button onClick={() => changeStep(step + 1)}>{step === 0 ? "เขียนถึงเขา" : "ตรวจแล้วส่ง"}</Button> : null}</div>
        </fieldset>
      </form>
      <div ref={feedback} tabIndex={-1} className="activity-feedback" aria-live="polite">{state.status === "error" ? <p role="alert" className="activity-error">{state.error}</p> : null}{created ? <section className="activity-created"><Tape color="yellow" className="tape-tc" /><h2>ของขวัญของคุณมีลิงก์แล้ว</h2><p>ส่งไปหาเขาได้เลย หรือเปิดดูแบบคนรับก่อนก็ได้</p><ShareSheet path={`/g/${created.slug}`} title={created.title} fileName={`paradisefest-${created.slug}`} /><Link href={`/g/${created.slug}`} className="link-ink">{type === "couple-cards" ? "เข้าเล่นฝั่งของฉัน" : "เปิดดูของขวัญ"}</Link></section> : null}</div>
    </div>
  </div></ActivityEditorProvider>;
}
