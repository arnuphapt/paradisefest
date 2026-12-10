"use client";
import { useEffect, useMemo } from "react";
import xmasFrames from "@/content/activities/xmas-frames.json";
import { PhotoStrip } from "./photobooth";
import { BoothPrinter } from "./booth-printer";
import { markGiftOpenedAction } from "@/app/g/[slug]/actions";
import { DEFAULT_BOOTH, DEFAULT_TREE, type ActivityPayload, type ActivityType, type XmasBooth } from "@/lib/activities";
import type { ActivityGift } from "@/lib/gifts";
import { useActivityEditor } from "./editor-context";
import { XmasTree } from "./xmas-tree";
function XmasBoothStrip({ payload, message, sender, slug }: { payload: ActivityPayload; message: string; sender: string; slug?: string }) {
  const b = payload.xmasBooth;
  const editor = useActivityEditor();
  const strip = useMemo(
    () => ({ version: 1 as const, recipient: payload.recipient, photos: b?.photos, filter: b?.filter, stickers: b?.stickers }),
    [payload.recipient, b?.photos, b?.filter, b?.stickers],
  );
  const onStickersChange = useMemo(() => {
    if (!editor || slug) return undefined;
    return (stickers: XmasBooth["stickers"]) => {
      editor.commit({
        version: payload.version,
        recipient: payload.recipient,
        mode: "booth",
        xmasBooth: { ...(b ?? DEFAULT_BOOTH), stickers },
      });
    };
  }, [editor, slug, payload.version, payload.recipient, b]);
  const photoStrip = <PhotoStrip payload={strip} message={message} sender={sender} frame={xmasFrames.find(f => f.id === b?.frame)} onStickersChange={onStickersChange} />;
  if (!slug) return photoStrip;
  return (
    <div className="bp-scene"><BoothPrinter>{photoStrip}</BoothPrinter></div>
  );
}
export function ActivityPresentation({ type, payload, title, message, sender, slug }: { type: ActivityType; payload: ActivityPayload; title: string; message: string; sender: string; slug?: string }) {
  return <div className={`activity-presentation activity-presentation--${type}`}>
    {type === "xmas" && payload.mode === "booth" ? <XmasBoothStrip payload={payload} message={message} sender={sender} slug={slug} /> : null}
    {type === "xmas" && payload.mode === "tree" ? <XmasTree tree={payload.tree ?? DEFAULT_TREE} message={message} sender={sender} recipient={payload.recipient} /> : null}
    <div className="gift-note activity-gift-note"><p className="activity-handwritten">ถึง {payload.recipient || "คนสำคัญ"}</p><h2>{title}</h2>{message ? <p className="activity-note-message">{message}</p> : !slug ? <p className="activity-help">ข้อความของคุณจะอยู่ตรงนี้</p> : null}<p className="gift-note-from">จาก {sender || "คุณ"}</p></div>
  </div>;
}
export function ActivityReveal({ gift }: { gift: ActivityGift }) {
  useEffect(() => { void markGiftOpenedAction(gift.slug); }, [gift.slug]);
  return <ActivityPresentation type={gift.type} payload={gift.payload} title={gift.title} message={gift.message} sender={gift.sender_name} slug={gift.slug} />;
}
