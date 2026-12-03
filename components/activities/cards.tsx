"use client";
import { useState } from "react";
import tarot from "@/content/activities/tarot.json";
import { type ActivityPayload } from "@/lib/activities";
import { Button } from "@/components/ui/button";
const back = "/gift-assets/tarot/assets/tarot/back.webp";
const positions = ["สิ่งที่อยู่ในใจ", "สิ่งที่กำลังพบ", "เรื่องที่อยากชวนคิด"];
export function TarotOptions({ value, onChange }: { value: ActivityPayload; onChange(value: ActivityPayload): void }) {
  const [order, setOrder] = useState(tarot.map(c => c.id));
  const shuffle = () => { const next = [...order]; for (let i = next.length - 1; i > 0; i--) { const random = new Uint32Array(1); crypto.getRandomValues(random); const j = random[0] % (i + 1); [next[i], next[j]] = [next[j], next[i]]; } setOrder(next); onChange({ ...value, cards: [] }); };
  return <><label className="notebook-field"><span>อยากถามไพ่ว่าอะไร</span><textarea rows={3} maxLength={160} value={value.question ?? ""} onChange={e => onChange({ ...value, question: e.target.value })} /></label><p className="activity-help">นึกถึงคำถาม แล้วเลือกไพ่ 3 ใบ ({value.cards?.length ?? 0}/3)</p><div className="tarot-deck">{order.map((id, i) => { const chosen = value.cards?.includes(id); return <button key={id} type="button" aria-label={`เลือกไพ่ใบที่ ${i + 1}`} aria-pressed={chosen} disabled={!chosen && value.cards?.length === 3} onClick={() => onChange({ ...value, cards: chosen ? value.cards?.filter(n => n !== id) : [...(value.cards ?? []), id] })}><img src={back} width={100} height={170} alt="" />{chosen ? <span>{value.cards!.indexOf(id) + 1}</span> : null}</button>; })}</div><Button variant="ghost" onClick={shuffle}>สับไพ่แล้วเลือกใหม่</Button><p className="activity-help">อ่านเพื่อความสนุกและชวนกันคิด ไม่ต้องรีบเชื่อทุกอย่างที่ไพ่บอกนะ</p></>;
}
export function TarotReading({ payload }: { payload: ActivityPayload }) {
  const [opened, setOpened] = useState<number[]>([]);
  return <div className="tarot-reading"><p className="activity-handwritten">{payload.question || "นึกถึงเรื่องที่อยู่ในใจ"}</p><div className="tarot-three">{[0, 1, 2].map(i => { const card = tarot.find(c => c.id === payload.cards?.[i]), visible = card && opened.includes(card.id); return <div key={i}><button type="button" className="tarot-reading-card" disabled={!card} aria-label={visible ? `${card.name} อ่านแล้ว` : `เปิดไพ่ ${positions[i]}`} aria-expanded={Boolean(visible)} onClick={() => { if (card) setOpened(v => v.includes(card.id) ? v : [...v, card.id]); }}><img src={visible ? card.image : back} alt={visible ? card.name : "หลังไพ่"} width={240} height={408} />{!visible ? <span>แตะเพื่อเปิด</span> : null}</button><p>{positions[i]}</p>{visible ? <><h3>{card.name}</h3><p className="tarot-meaning">{card.meaning}</p></> : null}</div>; })}</div></div>;
}
