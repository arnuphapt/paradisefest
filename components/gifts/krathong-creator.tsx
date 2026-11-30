"use client";

import Link from "next/link";
import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { createKrathongGift, type CreateKrathongState } from "@/app/create/krathong/actions";
import { ShareSheet } from "@/components/share-sheet";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { KrathongStage, composeRiver } from "@/components/krathong/stages";
import type { RiverView } from "@/components/krathong/krathong-scene";
import {
  BASE_LABEL,
  KIND_COLORS,
  KIND_GROUPS,
  KIND_LABEL,
  MAX_ITEMS,
  MAX_SCALE,
  MIN_SCALE,
  PICKER_BASES,
  clampItem,
  defaultColor,
  describeKrathong,
  isFireKind,
  spiralSpot,
  thumbUrl,
  type KrathongBase,
  type KrathongItem,
  type KrathongKind,
  type KrathongPayload,
  type RiverEntry,
} from "@/lib/krathong";

const INITIAL_STATE: CreateKrathongState = { status: "idle" };
const MAX_WISH = 200;
const NO_LIT: readonly number[] = [];
const MAX_HISTORY = 30;
const VIEWS: readonly { key: RiverView; label: string }[] = [
  { key: "normal", label: "มุมปกติ" },
  { key: "wide", label: "มุมกว้าง" },
  { key: "high", label: "มุมสูง" },
];
const STEPS = ["เลือกฐาน", "แต่ง", "จุดเทียน", "ลอย"] as const;
const BASE_SHORT: Record<KrathongBase, string> = {
  banana: "ใบตอง",
  lotus: "ดอกบัว",
  bread: "ขนมปัง",
  cake: "เค้ก",
  cup: "ถ้วย",
  wax: "เทียนบัว",
  coconut: "มะพร้าว",
  ice: "น้ำแข็ง",
  pang_pratheep: "ผางประทีป",
  lotus_candle: "เทียนดอกบัว",
};

interface HistorySnapshot {
  base: KrathongBase;
  items: KrathongItem[];
}

export function KrathongCreator({ river }: { river: RiverEntry[] }) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  // lit fire items, tied to the items array they were lit for: any change to items (add/remove/move/undo) resets it
  const [litState, setLitState] = useState<{ items: readonly KrathongItem[]; idx: readonly number[] }>({ items: [], idx: [] });
  const [base, setBase] = useState<KrathongBase>("banana");
  const [items, setItems] = useState<KrathongItem[]>([]);
  const [selected, setSelected] = useState(-1);
  const [history, setHistory] = useState<HistorySnapshot[]>([]);
  const [name, setName] = useState("");
  const [wish, setWish] = useState("");
  const [showWish, setShowWish] = useState(false);
  const [wishDone, setWishDone] = useState(false);
  const [view, setView] = useState<RiverView>("normal");
  const [dismissedSlug, setDismissedSlug] = useState<string | null>(null);
  const [state, formAction, pending] = useActionState(createKrathongGift, INITIAL_STATE);
  const editSnap = useRef<HistorySnapshot | null>(null);

  useEffect(() => {
    if (state.status === "error") {
      void toast({ tone: "error", title: "ลอยกระทงไม่สำเร็จ", message: state.error });
    } else if (state.status === "success") {
      void toast({ tone: "ok", title: "ลอยกระทงแล้ว", message: "ส่งลิงก์หรือ QR Code ให้คนสำคัญมาดูกระทงของคุณได้เลย" });
    }
  }, [state]);

  const created = state.status === "success" && state.slug !== dismissedSlug ? state : null;
  const selectedItem = items[selected];
  const fireIdx = useMemo(() => items.flatMap((it, i) => (isFireKind(it.kind) ? [i] : [])), [items]);
  const lit = litState.items === items ? litState.idx : NO_LIT;
  const litCount = fireIdx.filter((i) => lit.includes(i)).length;
  const allLit = litCount === fireIdx.length;
  const lightOne = (i: number) =>
    setLitState((s) => {
      const cur = s.items === items ? s.idx : NO_LIT;
      return cur.includes(i) ? s : { items, idx: [...cur, i] };
    });

  const payload = useMemo<KrathongPayload>(() => ({ v: 1, base, items, showWish }), [base, items, showWish]);
  const summary = describeKrathong(payload);

  const others = useMemo(() => composeRiver(river), [river]);
  const riverSummary = `แม่น้ำยามค่ำคืนมีกระทง ${others.length + 1} ใบ กระทงของคุณคือ${summary}${wish.trim() ? ` คำอธิษฐาน ${wish.trim()}` : ""}`;

  const pushHistory = (snapshot: HistorySnapshot) => setHistory((h) => [...h.slice(-(MAX_HISTORY - 1)), snapshot]);

  const commit = (next: KrathongItem[], sel: number) => {
    pushHistory({ base, items });
    setItems(next);
    setSelected(sel);
  };

  const selectBase = (nextBase: KrathongBase) => {
    if (nextBase === base) return;
    pushHistory({ base, items });
    setBase(nextBase);
  };

  const addItem = (kind: KrathongKind) => {
    if (items.length >= MAX_ITEMS) return;
    const { x, z } = spiralSpot(items.length);
    commit([...items, clampItem({ kind, x, z, rotY: items.length * 1.7, scale: 1.15, color: defaultColor(kind) })], items.length);
  };

  const patchItem = (i: number, patch: Partial<KrathongItem>, track = false) => {
    setItems((prev) => prev.map((it, idx) => (idx === i ? clampItem({ ...it, ...patch }) : it)));
    if (track && editSnap.current) {
      pushHistory(editSnap.current);
      editSnap.current = null;
    }
  };

  const beginEdit = () => {
    editSnap.current = { base, items };
  };

  const removeSelected = () => {
    if (selected < 0) return;
    commit(items.filter((_, i) => i !== selected), -1);
  };

  const undo = () => {
    const prev = history[history.length - 1];
    if (!prev) return;
    setHistory(history.slice(0, -1));
    setBase(prev.base);
    setItems(prev.items);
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
    setWishDone(false);
    setStep(1);
  };

  const sheetCommon = (
    <p className="kr-count" aria-live="polite">
      {summary}
    </p>
  );

  return (
    <div className={`kr-wrap${step === 4 ? " kr-wrap--river" : ""}`}>
      <section className="kr-scene" aria-label={step === 4 ? "แม่น้ำที่กระทงลอย" : "ฉากแต่งกระทง"}>
        <div className="kr-scene-frame">
          <KrathongStage
            mode={step === 4 ? "river" : step === 3 ? "light" : "edit"}
            base={base}
            items={items}
            selected={selected}
            lit={lit}
            onLight={lightOne}
            others={others}
            ownName={name.trim() || "คุณ"}
            ownWish={wish.trim()}
            view={view}
            summary={step === 4 ? riverSummary : summary}
            onSelect={setSelected}
            onMoveEnd={(i, x, z) => {
              pushHistory({ base, items });
              patchItem(i, { x, z });
            }}
            onNudge={(dx, dz) => selectedItem && patchItem(selected, { x: selectedItem.x + dx, z: selectedItem.z + dz })}
          />
        </div>
        <p className="kr-scene-hint">
          {step === 4
            ? "แตะกระทงของคนอื่นเพื่อดูชื่อผู้ลอย"
            : step === 3
              ? "ถือไฟแช็กไปใกล้ไส้เทียน แล้วกดค้างเพื่อจุด"
              : "ลากพื้นที่ว่างเพื่อหมุนกระทง ลากของตกแต่งเพื่อย้าย"}
        </p>

        {step === 4 ? (
          <>
            {!created ? (
              <Button variant="ghost" size="sm" className="kr-river-back" onClick={() => setStep(2)}>
                ย้อนไปแต่ง
              </Button>
            ) : null}
            <div className="kr-river-views" role="group" aria-label="มุมกล้อง">
              {VIEWS.map((v) => (
                <button key={v.key} type="button" className="kr-view-btn" aria-pressed={view === v.key} onClick={() => setView(v.key)}>
                  {v.label}
                </button>
              ))}
            </div>
            <div className="kr-wish">
              {!created ? (
                <form action={formAction} className="kr-wish-form">
                  <input type="hidden" name="payload" value={JSON.stringify(payload)} />
                  <div className="kr-wish-part" hidden={wishDone}>
                    <label htmlFor="krathong-wish" className="kr-wish-title">
                      คำอธิษฐานของคุณ
                    </label>
                    <textarea
                      id="krathong-wish"
                      name="message"
                      className="kr-glass"
                      rows={3}
                      maxLength={MAX_WISH}
                      required
                      value={wish}
                      onChange={(e) => setWish(e.target.value)}
                      placeholder="ขอให้..."
                    />
                    <p className="kr-wish-note">คำอธิษฐานจะลอยไปกับกระทง เลือกได้ว่าจะให้คนอื่นอ่านหรือไม่</p>
                    <Button variant="primary" size="md" disabled={!wish.trim()} onClick={() => setWishDone(true)}>
                      ต่อไป
                    </Button>
                  </div>
                  <div className="kr-wish-part" hidden={!wishDone}>
                    <label htmlFor="krathong-name" className="kr-wish-title">
                      ชื่อผู้ลอย
                    </label>
                    <input
                      id="krathong-name"
                      name="sender_name"
                      className="kr-glass"
                      placeholder="เช่น ฟ้า หรือ พี่นนท์"
                      maxLength={60}
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                    <label className="kr-wish-check">
                      <input type="checkbox" name="show_wish" checked={showWish} onChange={(e) => setShowWish(e.target.checked)} />
                      <span>ให้คนอื่นอ่านคำอธิษฐานได้ (ถ้าไม่ติ๊ก คนอื่นจะเห็นแค่กระทงกับชื่อ)</span>
                    </label>
                    {!items.length ? <p className="kr-wish-note">เพิ่มของตกแต่งอย่างน้อย 1 ชิ้นก่อนลอย</p> : null}
                    <div className="kr-wish-actions">
                      <Button variant="ghost" size="md" onClick={() => setWishDone(false)}>
                        แก้คำอธิษฐาน
                      </Button>
                      <Button type="submit" variant="primary" size="lg" disabled={pending || !items.length}>
                        {pending ? "กำลังลอย..." : "ลอยกระทง"}
                      </Button>
                    </div>
                  </div>
                </form>
              ) : (
                <div className="kr-wish-form">
                  <span className="stamp stamp--live kr-stamp">ลอยแล้ว</span>
                  <h2 className="kr-wish-title">กระทงของคุณลอยลงแม่น้ำแล้ว</h2>
                  <p className="kr-wish-note">ส่งลิงก์หรือ QR Code ให้คนสำคัญ เขาจะเห็นกระทงใบนี้ลอยอยู่ พร้อมชื่อและคำอธิษฐานของคุณ</p>
                  <div className="kr-wish-actions">
                    <ShareSheet path={`/g/${created.slug}`} title={created.title} fileName={`paradisefest-${created.slug}-qr`} />
                    <Link href={`/g/${created.slug}`} className="sticker sticker--primary sticker--sm">
                      เปิดหน้าของขวัญ
                    </Link>
                    <Button variant="ghost" size="sm" onClick={finish}>
                      ลอยอีกใบ
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : null}
      </section>

      {step !== 4 ? (
      <aside className="kr-sidebar">
        <nav className="kr-steps" aria-label="ขั้นตอนลอยกระทง">
          <div className="index-tabs">
            {STEPS.map((label, i) => {
              const n = (i + 1) as 1 | 2 | 3 | 4;
              return (
                <button
                  key={label}
                  type="button"
                  aria-current={step === n ? "step" : undefined}
                  onClick={() => setStep(n)}
                  disabled={!!created || (n === 4 && !allLit)}
                >
                  {n}. {label}
                </button>
              );
            })}
          </div>
        </nav>

        <div className="kr-sidebar-body">
          {step === 1 ? (
            <div className="kr-panel">
              <div>
                <h2 className="kr-h">เลือกตัวกระทง</h2>
                <p className="kr-lead">ฐานที่ของแต่งทุกชิ้นจะวางอยู่ — เลือกก่อน แล้วค่อยแต่ง</p>
              </div>
              <div className="kr-tile-grid" role="radiogroup" aria-label="ฐานกระทง">
                {PICKER_BASES.map((b) => {
                  const active = base === b;
                  return (
                    <button
                      key={b}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      className="kr-tile"
                      title={BASE_LABEL[b]}
                      onClick={() => selectBase(b)}
                    >
                      <span className="kr-tile-box">
                        <span className="kr-tile-thumb" style={{ backgroundImage: `url(${thumbUrl("base", b)})` }} aria-hidden="true" />
                        {active ? (
                          <span className="kr-tile-check" aria-hidden="true">
                            ✓
                          </span>
                        ) : null}
                      </span>
                      <span className="kr-tile-label">{BASE_SHORT[b]}</span>
                    </button>
                  );
                })}
              </div>

              <div className="kr-actions">
                <Button variant="primary" size="lg" onClick={() => setStep(2)}>
                  ต่อไป: แต่งกระทง
                </Button>
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="kr-panel">
              <div>
                <h2 className="kr-h">แต่งกระทง</h2>
                <p className="kr-lead">
                  เพิ่มของตกแต่ง ({items.length} / {MAX_ITEMS})
                </p>
              </div>

              <div className="kr-groups">
                {KIND_GROUPS.map((group) => (
                  <div key={group.label} className="kr-group">
                    <p className="kr-group-label">{group.label}</p>
                    <div className="kr-tile-grid">
                      {group.kinds.map((k) => {
                        return (
                          <button
                            key={k}
                            type="button"
                            className="kr-tile"
                            disabled={items.length >= MAX_ITEMS}
                            onClick={() => addItem(k)}
                          >
                            <span className="kr-tile-box">
                              <span className="kr-tile-thumb" style={{ backgroundImage: `url(${thumbUrl("kind", k)})` }} aria-hidden="true" />
                            </span>
                            <span className="kr-tile-label">{KIND_LABEL[k]}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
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
                <p className="kr-lead">ยังไม่มีของตกแต่ง กดปุ่มด้านบนเพื่อวางลงบนฐาน</p>
              )}

              {selectedItem ? (
                <fieldset className="kr-edit">
                  <legend>กำลังแก้: {KIND_LABEL[selectedItem.kind]}</legend>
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
                            pushHistory({ base, items });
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
                  <p className="kr-lead">ลากชิ้นในฉากเพื่อย้าย หรือโฟกัสที่ฉากแล้วกดปุ่มลูกศร</p>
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
                  ต่อไป: จุดเทียน
                </Button>
              </div>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="kr-panel">
              <div>
                <h2 className="kr-h">จุดเทียน</h2>
                <p className="kr-lead">
                  {fireIdx.length
                    ? "หยิบไฟแช็กแล้วกดค้างใกล้ไส้เทียนหรือปลายธูปเพื่อจุด"
                    : "กระทงนี้ไม่มีเทียนหรือธูปให้จุด ไปต่อได้เลย"}
                </p>
              </div>
              {fireIdx.length ? (
                <>
                  <p className="kr-count" aria-live="polite">
                    จุดแล้ว {litCount} / {fireIdx.length}
                  </p>
                  <div className="kr-toolbar">
                    <Button variant="ghost" size="sm" disabled={allLit} onClick={() => setLitState({ items, idx: fireIdx })}>
                      จุดให้ทั้งหมด
                    </Button>
                  </div>
                </>
              ) : null}
              <div className="kr-actions">
                <Button variant="ghost" size="md" onClick={() => setStep(2)}>
                  ย้อนไปแต่ง
                </Button>
                <Button variant="primary" size="lg" disabled={!allLit} onClick={() => setStep(4)}>
                  ต่อไป: ลอยกระทง
                </Button>
              </div>
            </div>
          ) : null}

        </div>
      </aside>
      ) : null}
    </div>
  );
}
