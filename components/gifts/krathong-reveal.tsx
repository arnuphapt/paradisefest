"use client";

import { useEffect, useMemo } from "react";
import { markGiftOpenedAction } from "@/app/g/[slug]/actions";
import { RiverStage, composeRiver } from "@/components/krathong/stages";
import { YIPENG_LABEL, describeKrathong, type RiverEntry } from "@/lib/krathong";
import type { KrathongGift } from "@/lib/gifts";

export function KrathongReveal({ gift, river }: { gift: KrathongGift; river: RiverEntry[] }) {
  const own = useMemo<RiverEntry>(
    () => ({ payload: gift.payload, name: gift.sender_name, wish: gift.message }),
    [gift]
  );
  useEffect(() => {
    void markGiftOpenedAction(gift.slug);
  }, [gift.slug]);
  const items = useMemo(() => composeRiver(river, own), [river, own]);
  const summary = `${gift.payload.yipeng ? YIPENG_LABEL[gift.payload.yipeng.lamp] : "กระทง"}ของ ${gift.sender_name}: ${describeKrathong(gift.payload)} คำอธิษฐาน: ${gift.message}`;

  return (
    <div className="kr-reveal">
      <div className="kr-scene-frame kr-scene-frame--reveal">
        <RiverStage items={items} summary={summary} />
      </div>
      <figure className="gift-note kr-note">
        <figcaption className="gift-note-from">จาก {gift.sender_name}</figcaption>
        <blockquote>{gift.message}</blockquote>
        <p className="kr-count">{describeKrathong(gift.payload)}</p>
      </figure>
    </div>
  );
}
