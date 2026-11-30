"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { createKrathongGift, type CreateKrathongState } from "@/app/create/krathong/actions";
import { Scrap } from "@/components/gift-visual";
import { ShareSheet } from "@/components/share-sheet";
import { Tape } from "@/components/tape";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { EditorStage, RiverStage, composeRiver } from "@/components/krathong/stages";
import {
  BASE_LABEL,
  KIND_COLORS,
  KIND_LABEL,
  KRATHONG_BASES,
  KRATHONG_KINDS,
  MAX_ITEMS,
  MAX_SCALE,
  MIN_SCALE,
  clampItem,
  defaultColor,
  describeKrathong,
  type KrathongBase,
  type KrathongItem,
  type KrathongKind,
  type KrathongPayload,
  type RiverEntry,
} from "@/lib/krathong";

const INITIAL_STATE: CreateKrathongState = { status: "idle" };
const MAX_WISH = 200;
const MAX_HISTORY = 30;

const BASE_NOTE: Record<KrathongBase, string> = {
  banana: "พับใบตองแหลมสองชั้นรอบหยวกกล้วย แบบที่คุ้นตาที่สุด",
  lotus: "ใบตองม้วนเป็นกลีบบัวเรียงเป็นวง ดูอ่อนช้อย",
  bread: "ขนมปังก้อนกลมขอบใบตอง ย่อยสลายง่าย เป็นมิตรกับแม่น้ำ",
};

const STEPS = ["เลือกฐาน", "แต่ง", "ลอย"] as const;

function spiralSpot(n: number) {
  const a = n * 2.4;
  const r = Math.min(0.6, 0.12 + 0.07 * n);
  return { x: Math.cos(a) * r, z: Math.sin(a) * r };
}

export function KrathongCreator({ river }: { river: RiverEntry[] }) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [base, setBase] = useState<KrathongBase>("banana");
  const [items, setItems] = useState<KrathongItem[]>([]);
  const [selected, setSelected] = useState(-1);
  const [history, setHistory] = useState<KrathongItem[][]>([]);
  const [name, setName] = useState("");
  const [wish, setWish] = useState("");
  const [showWish, setShowWish] = useState(false);
  const [dismissedSlug, setDismissedSlug] = useState<string | null>(null);
  const [state, formAction, pending] = useActionState(createKrathongGift, INITIAL_STATE);
  const editSnap = useRef<KrathongItem[] | null>(null);

  useEffect(() => {
    if (state.status === "error") {
      void toast({ tone: "error", title: "ลอยกระทงไม่สำเร็จ", message: state.error });
    } else if (state.status === "success") {
      void toast({ tone: "ok", title: "ลอยกระทงแล้ว", message: "ส่งลิงก์หรือ QR Code ให้คนสำคัญมาดูกระทงของคุณได้เลย" });
    }
  }, [state]);

  const created = state.status === "success" && state.slug !== dismissedSlug ? state : null;
  const selectedItem = items[selected];

  const payload = useMemo<KrathongPayload>(() => ({ v: 1, base, items, showWish }), [base, items, showWish]);
  const summary = describeKrathong(payload);

  const ownEntry = useMemo<RiverEntry>(() => ({ payload, name: name.trim() || "คุณ", wish: wish.trim() }), [payload, name, wish]);
  const riverItems = useMemo(() => composeRiver(river, ownEntry), [river, ownEntry]);
  const riverSummary = `แม่น้ำยามค่ำคืนมีกระทง ${riverItems.length} ใบ กระทงของคุณคือ${summary}${wish.trim() ? ` คำอธิษฐาน ${wish.trim()}` : ""}`;

  const pushHistory = (snapshot: KrathongItem[]) => setHistory((h) => [...h.slice(-(MAX_HISTORY - 1)), snapshot]);

  const commit = (next: KrathongItem[], sel: number) => {
    pushHistory(items);
    setItems(next);
    setSelected(sel);
  };

  const addItem = (kind: KrathongKind) => {
    if (items.length >= MAX_ITEMS) return;
    const { x, z } = spiralSpot(items.length);
    commit([...items, clampItem({ kind, x, z, rotY: items.length * 1.7, scale: 1.5, color: defaultColor(kind) })], items.length);
  };

  const patchItem = (i: number, patch: Partial<KrathongItem>, track = false) => {
    setItems((prev) => prev.map((it, idx) => (idx === i ? clampItem({ ...it, ...patch }) : it)));
    if (track && editSnap.current) {
      pushHistory(editSnap.current);
      editSnap.current = null;
    }
  };

  const beginEdit = () => {
    editSnap.current = items;
  };

  const removeSelected = () => {
    if (selected < 0) return;
    commit(items.filter((_, i) => i !== selected), -1);
  };

  const undo = () => {
    const prev = history[history.length - 1];
    if (!prev) return;
    setHistory(history.slice(0, -1));
    setItems(prev);
    setSelected(-1);
  };

  const reset = () => {
    if (!items.length) return;
    commit([], -1);
  };

  const finish = () => {
    setDismissedSlug(state.status === "success" ? state.slug : null);
    setItems([]);
    setHistory([]);
    setSelected(-1);
    setWish("");
    setStep(1);
  };

  const sheetCommon = (
    <p className="kr-count" aria-live="polite">
      {summary}
    </p>
  );

  const stepTabs = (
    <nav className="kr-steps" aria-label="ขั้นตอนลอยกระทง">
      <div className="index-tabs">
        {STEPS.map((label, i) => {
          const n = (i + 1) as 1 | 2 | 3;
          return (
            <button key={label} type="button" aria-current={step === n ? "step" : undefined} onClick={() => setStep(n)} disabled={!!created && n !== 3}>
              {n}. {label}
            </button>
          );
        })}
      </div>
    </nav>
  );

  return (
    <div className="kr-wrap">
      {stepTabs}
      <div className="kr-workspace">
        <section className="kr-scene" aria-label={step === 3 ? "แม่น้ำที่กระทงลอย" : "ฉากแต่งกระทง"}>
          <Scrap color="blue" className="stage-scrap stage-scrap--a" />
          <Scrap color="red" className="stage-scrap stage-scrap--b" />
          <Tape color="yellow" className="tape-tl" />
          <div className="kr-scene-frame">
            {step === 3 ? (
              <RiverStage key="river" items={riverItems} summary={riverSummary} />
            ) : (
              <EditorStage
                key="editor"
                base={base}
                items={items}
                selected={selected}
                summary={summary}
                onSelect={setSelected}
                onMoveEnd={(i, x, z) => {
                  pushHistory(items);
                  patchItem(i, { x, z });
                }}
                onNudge={(dx, dz) => selectedItem && patchItem(selected, { x: selectedItem.x + dx, z: selectedItem.z + dz })}
              />
            )}
          </div>
          <p className="kr-scene-hint">{step === 3 ? "แตะกระทงของคนอื่นเพื่อดูชื่อผู้ลอย" : "ลากพื้นที่ว่างเพื่อหมุนกระทง ลากของตกแต่งเพื่อย้าย"}</p>
        </section>

        <div className="kr-sheet">
          <Card>
            {step === 1 ? (
              <div className="space-y-5">
                <h2 className="kr-h">เลือกฐานกระทง</h2>
                <fieldset className="kr-bases">
                  <legend className="sr-only">ฐานกระทง</legend>
                  {KRATHONG_BASES.map((b) => (
                    <label key={b} className="question-row">
                      <input type="radio" name="base" value={b} checked={base === b} onChange={() => setBase(b)} />
                      <span>
                        <strong>{BASE_LABEL[b]}</strong>
                        <br />
                        <span className="text-muted">{BASE_NOTE[b]}</span>
                      </span>
                    </label>
                  ))}
                </fieldset>
                <div className="kr-actions">
                  <Button variant="primary" size="lg" onClick={() => setStep(2)}>
                    ต่อไป: แต่งกระทง
                  </Button>
                </div>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="space-y-5">
                <h2 className="kr-h">แต่งกระทง</h2>
                <div>
                  <p className="kr-sub">
                    เพิ่มของตกแต่ง <span className="text-muted">({items.length} / {MAX_ITEMS})</span>
                  </p>
                  <div className="kr-add-grid">
                    {KRATHONG_KINDS.map((k) => (
                      <Button key={k} variant="ghost" size="sm" disabled={items.length >= MAX_ITEMS} onClick={() => addItem(k)}>
                        + {KIND_LABEL[k]}
                      </Button>
                    ))}
                  </div>
                </div>

                {items.length ? (
                  <div>
                    <p className="kr-sub">ชิ้นที่วางแล้ว</p>
                    <ul className="kr-items">
                      {items.map((it, i) => (
                        <li key={i}>
                          <button type="button" aria-pressed={selected === i} onClick={() => setSelected(selected === i ? -1 : i)}>
                            {KIND_LABEL[it.kind]} {items.slice(0, i + 1).filter((o) => o.kind === it.kind).length}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="text-muted">ยังไม่มีของตกแต่ง กดปุ่มด้านบนเพื่อวางลงบนฐาน</p>
                )}

                {selectedItem ? (
                  <fieldset className="kr-edit">
                    <legend>
                      กำลังแก้: {KIND_LABEL[selectedItem.kind]}
                    </legend>
                    {KIND_COLORS[selectedItem.kind] ? (
                      <div className="kr-swatches" role="group" aria-label="สี">
                        {KIND_COLORS[selectedItem.kind]!.map((c, i) => (
                          <button
                            key={c}
                            type="button"
                            className="kr-swatch"
                            style={{ background: c }}
                            aria-label={`สีที่ ${i + 1}`}
                            aria-pressed={selectedItem.color === c}
                            onClick={() => {
                              pushHistory(items);
                              patchItem(selected, { color: c });
                            }}
                          />
                        ))}
                      </div>
                    ) : null}
                    <label className="kr-range">
                      <span>ขนาด</span>
                      <input
                        type="range"
                        min={MIN_SCALE}
                        max={MAX_SCALE}
                        step={0.05}
                        value={selectedItem.scale}
                        onPointerDown={beginEdit}
                        onFocus={beginEdit}
                        onChange={(e) => patchItem(selected, { scale: Number(e.target.value) }, true)}
                      />
                    </label>
                    <label className="kr-range">
                      <span>หมุน</span>
                      <input
                        type="range"
                        min={-Math.PI}
                        max={Math.PI}
                        step={0.05}
                        value={selectedItem.rotY}
                        onPointerDown={beginEdit}
                        onFocus={beginEdit}
                        onChange={(e) => patchItem(selected, { rotY: Number(e.target.value) }, true)}
                      />
                    </label>
                    <p className="kr-sub text-muted">ลากชิ้นในฉากเพื่อย้าย หรือโฟกัสที่ฉากแล้วกดปุ่มลูกศร</p>
                    <Button variant="secondary" size="sm" onClick={removeSelected}>
                      ลบชิ้นนี้
                    </Button>
                  </fieldset>
                ) : null}

                <div className="kr-toolbar">
                  <Button variant="ghost" size="sm" onClick={undo} disabled={!history.length}>
                    ย้อนกลับ
                  </Button>
                  <Button variant="ghost" size="sm" onClick={reset} disabled={!items.length}>
                    ล้างทั้งหมด
                  </Button>
                </div>
                {sheetCommon}
                <div className="kr-actions">
                  <Button variant="ghost" size="md" onClick={() => setStep(1)}>
                    ย้อนไปเลือกฐาน
                  </Button>
                  <Button variant="primary" size="lg" onClick={() => setStep(3)}>
                    ต่อไป: คำอธิษฐาน
                  </Button>
                </div>
              </div>
            ) : null}

            {step === 3 && !created ? (
              <form action={formAction} className="space-y-5">
                <input type="hidden" name="payload" value={JSON.stringify(payload)} />
                <h2 className="kr-h">เขียนคำอธิษฐานแล้วลอย</h2>
                <Input label="ชื่อผู้ลอย" name="sender_name" placeholder="เช่น ฟ้า หรือ พี่นนท์" maxLength={60} required value={name} onChange={setName} />
                <div className="notebook-field">
                  <label htmlFor="krathong-wish">คำอธิษฐาน</label>
                  <textarea
                    id="krathong-wish"
                    name="message"
                    rows={3}
                    maxLength={MAX_WISH}
                    required
                    value={wish}
                    onChange={(e) => setWish(e.target.value)}
                    placeholder="ขอให้ทุกคนที่รักมีความสุข..."
                  />
                </div>
                <label className="question-row">
                  <input type="checkbox" name="show_wish" checked={showWish} onChange={(e) => setShowWish(e.target.checked)} />
                  <span>ให้คนอื่นอ่านคำอธิษฐานได้ (ถ้าไม่ติ๊ก คนอื่นจะเห็นแค่กระทงกับชื่อ)</span>
                </label>
                {sheetCommon}
                <div className="kr-actions">
                  <Button variant="ghost" size="md" onClick={() => setStep(2)}>
                    ย้อนไปแต่ง
                  </Button>
                  <Button type="submit" variant="primary" size="lg" disabled={pending || !items.length}>
                    {pending ? "กำลังลอย..." : "ลอยกระทง"}
                  </Button>
                </div>
                {!items.length ? <p className="text-muted">เพิ่มของตกแต่งอย่างน้อย 1 ชิ้นก่อนลอย</p> : null}
              </form>
            ) : null}

            {step === 3 && created ? (
              <div className="space-y-5">
                <span className="stamp stamp--live kr-stamp">ลอยแล้ว</span>
                <h2 className="kr-h">กระทงของคุณลอยลงแม่น้ำแล้ว</h2>
                <p className="text-sm leading-relaxed text-muted">ส่งลิงก์หรือ QR Code ให้คนสำคัญ เขาจะเห็นกระทงใบนี้ลอยอยู่ พร้อมชื่อและคำอธิษฐานของคุณ</p>
                <div className="flex flex-wrap items-center gap-3">
                  <ShareSheet path={`/g/${created.slug}`} title={created.title} fileName={`paradisefest-${created.slug}-qr`} />
                  <Link href={`/g/${created.slug}`} className="sticker sticker--primary sticker--sm">
                    เปิดหน้าของขวัญ
                  </Link>
                  <Button variant="ghost" size="sm" onClick={finish}>
                    ลอยอีกใบ
                  </Button>
                </div>
              </div>
            ) : null}
          </Card>
          <Image src="/scrapbook/dried-flowers-b.png" alt="" width={1024} height={1536} sizes="100px" className="press press--b" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
