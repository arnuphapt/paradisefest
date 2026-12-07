"use client";
import { useEffect, useState, type ReactNode } from "react";
import type { ActivityGift } from "@/lib/gifts";
import type { ActivityPayload } from "@/lib/activities";
import { markGiftOpenedAction } from "@/app/g/[slug]/actions";
import { ModelStage } from "./model-stage";
import { Button } from "@/components/ui/button";

export function XmasUnbox({ payload, sender, onDone }: { payload: ActivityPayload; sender: string; onDone(): void }) {
  const [started, setStarted] = useState(false);
  return <div className="keepsake-unbox"><ModelStage type="xmas" payload={payload} boxed unboxCount={started ? 1 : 0} onUnboxed={onDone} /><h2>ของขวัญจาก {sender}</h2><Button disabled={started} onClick={() => setStarted(true)}>{started ? "กำลังแกะ…" : "แกะของขวัญ"}</Button></div>;
}
export function KeepsakeReveal({ gift, children }: { gift: ActivityGift; children: ReactNode }) {
  const [opened, setOpened] = useState(gift.payload.mode !== "globe");
  useEffect(() => { if (opened) void markGiftOpenedAction(gift.slug); }, [gift.slug, opened]);
  if (!opened) return <XmasUnbox payload={gift.payload} sender={gift.sender_name} onDone={() => setOpened(true)} />;
  return <>{children}</>;
}
