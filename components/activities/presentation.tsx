"use client";
import { useState } from "react";
import { KeepsakeReveal } from "./keepsake";
import { Button } from "@/components/ui/button";
import { type ActivityPayload, type ActivityType } from "@/lib/activities";
import type { ActivityGift } from "@/lib/gifts";
import { ModelStage } from "./model-stage";
import { PhotoStrip } from "./photobooth";
import { AskLetter } from "./ask";
import { TarotReading } from "./cards";
import { CoupleGame } from "./couple-game";
export function ActivityPresentation({ type, payload, title, message, sender, slug }: { type: ActivityType; payload: ActivityPayload; title: string; message: string; sender: string; slug?: string }) {
  const [blown, setBlown] = useState(false);
  return <div className={`activity-presentation activity-presentation--${type}`}>
    {type === "cake" || type === "bouquet" || type === "crochet" ? <><ModelStage type={type} payload={payload} blown={blown} sharePath={slug ? `/g/${slug}` : undefined} />{type === "cake" ? <div className="activity-celebrate"><Button onClick={() => setBlown(v => !v)} variant={blown ? "ghost" : "primary"}>{blown ? "จุดเทียนอีกครั้ง" : "อธิษฐานแล้วเป่าเทียน"}</Button>{blown ? <p className="activity-handwritten" role="status">ขอให้เป็นวันที่ใจดีกับคุณนะ</p> : null}</div> : null}</> : null}
    {type === "booth" ? <PhotoStrip payload={payload} message={message} sender={sender} /> : null}
    {type === "ask" ? <AskLetter payload={payload} title={title} message={message} slug={slug} /> : null}
    {type === "tarot" ? <TarotReading payload={payload} /> : null}
    {type === "couple-cards" ? slug ? <CoupleGame slug={slug} questionIds={payload.questionIds ?? []} /> : <div className="couple-wait"><img src="/gift-assets/couple-cards/vectors/card-back-deep.svg" width={150} height={210} alt="หลังไพ่คู่รัก" /><h2>คุณรู้ใจเขาแค่ไหน</h2><p>เลือกไว้ {payload.questionIds?.length ?? 0} คำถาม<br />สร้างลิงก์ แล้วเข้าร่วมพร้อมกันคนละเครื่อง</p></div> : null}
    {type !== "ask" ? <div className="gift-note activity-gift-note"><p className="activity-handwritten">ถึง {payload.recipient || "คนสำคัญ"}</p><h2>{title}</h2>{message ? <p className="activity-note-message">{message}</p> : !slug ? <p className="activity-help">ข้อความของคุณจะอยู่ตรงนี้</p> : null}<p className="gift-note-from">จาก {sender || "คุณ"}</p></div> : <p className="gift-note-from activity-note-signature">จาก {sender || "คุณ"}</p>}
  </div>;
}
export function ActivityReveal({ gift }: { gift: ActivityGift }) {
  return <KeepsakeReveal gift={gift}><ActivityPresentation type={gift.type} payload={gift.payload} title={gift.title} message={gift.message} sender={gift.sender_name} slug={gift.slug} /></KeepsakeReveal>;
}
