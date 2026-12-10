"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  DEFAULT_BOOTH,
  DEFAULT_GLOBE,
  DEFAULT_TREE,
  TREE_BAUBLE_COLORS,
  type ActivityPayload,
  type Tree,
  type TreeBauble,
} from "@/lib/activities";
import { readGiftPhoto } from "./photos";
import { XmasBoothOptions } from "./xmas-booth-options";
import type { XmasModeId } from "./xmas-mode-picker";

export function applyXmasMode(value: ActivityPayload, id: XmasModeId): ActivityPayload {
  if (id === "booth") {
    return { version: value.version, recipient: value.recipient, mode: "booth", xmasBooth: value.xmasBooth ?? DEFAULT_BOOTH };
  }
  if (id === "globe") {
    return { version: value.version, recipient: value.recipient, mode: "globe", globe: value.globe ?? DEFAULT_GLOBE };
  }
  return { version: value.version, recipient: value.recipient, mode: "tree", tree: value.tree ?? DEFAULT_TREE };
}

export function XmasOptions({ value, onChange }: { value: ActivityPayload; onChange(value: ActivityPayload): void }) {
  const [photoError, setPhotoError] = useState("");
  const [openBauble, setOpenBauble] = useState<number | null>(null);
  const latestRef = useRef({ value, onChange });
  const mountedRef = useRef(true);
  useEffect(() => { latestRef.current = { value, onChange }; });
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);
  const tree = value.tree;
  const setTree = (patch: Partial<Tree>) => onChange({ version: value.version, recipient: value.recipient, mode: "tree", tree: { ...(tree ?? DEFAULT_TREE), ...patch } });

  const booth = value.xmasBooth;

  function updateBauble(index: number, patch: Partial<TreeBauble>) {
    if (!tree) return;
    setTree({ baubles: tree.baubles.map((b, i) => (i === index ? { ...b, ...patch } : b)) });
  }

  function moveBauble(index: number, delta: -1 | 1) {
    if (!tree) return;
    const next = [...tree.baubles];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setTree({ baubles: next });
  }

  function removeBauble(index: number) {
    if (!tree || tree.baubles.length <= 1) return;
    setTree({ baubles: tree.baubles.filter((_, i) => i !== index) });
  }

  function addBauble() {
    if (!tree || tree.baubles.length >= 14) return;
    const nextColor = TREE_BAUBLE_COLORS[tree.baubles.length % TREE_BAUBLE_COLORS.length].id;
    setTree({ baubles: [...tree.baubles, { color: nextColor, text: "สุขสันต์วันคริสต์มาสนะ" }] });
  }

  async function onPresentFile(files: FileList | null) {
    const file = files?.[0];
    const startedMode = latestRef.current.value.mode;
    if (!file || startedMode !== "tree" || (latestRef.current.value.tree?.presents.length ?? 0) >= 3) return;
    setPhotoError("");
    try {
      const dataUrl = await readGiftPhoto(file);
      if (!mountedRef.current) return;
      const cur = latestRef.current.value;
      if (cur.mode !== "tree") return;
      const curTree = cur.tree ?? DEFAULT_TREE;
      if (curTree.presents.length >= 3) return;
      const nextPayload: ActivityPayload = { version: cur.version, recipient: cur.recipient, mode: "tree", tree: { ...curTree, presents: [...curTree.presents, dataUrl] } };
      latestRef.current = { value: nextPayload, onChange: latestRef.current.onChange };
      latestRef.current.onChange(nextPayload);
    } catch (err) {
      if (mountedRef.current) setPhotoError(err instanceof Error ? err.message : "เตรียมรูปไม่สำเร็จ");
    }
  }

  return <>
    {value.mode === "tree" && tree ? <>
      <p className="activity-help">ดาวบนยอดต้นไม้จะเก็บข้อความหลักที่คุณเขียนในขั้น &ldquo;เขียนถึงเขา&rdquo;</p>
      <fieldset className="activity-fieldset xmas-bauble-set">
        <legend>ลูกบอลบนต้นไม้ <span className="xmas-bauble-count">{tree.baubles.length}/14</span></legend>
        <ol className="xmas-bauble-list">
          {tree.baubles.map((b, i) => {
            const c = TREE_BAUBLE_COLORS.find(x => x.id === b.color) ?? TREE_BAUBLE_COLORS[0];
            const open = openBauble === i;
            return (
              <li key={i} className="xmas-bauble-item" data-open={open || undefined}>
                <div className="xmas-bauble-line">
                  <button type="button" className="xmas-bauble-orb" style={{ "--c-main": c.main, "--c-rim": c.rim } as CSSProperties} aria-expanded={open} aria-controls={`bauble-opts-${i}`} aria-label={`ลูกบอล ${i + 1} สี${c.label} เปลี่ยนสีหรือย้ายลำดับ`} onClick={() => setOpenBauble(open ? null : i)} />
                  <label className="xmas-bauble-text">
                    <span className="sr-only">ข้อความบนลูกบอล {i + 1}</span>
                    <input autoComplete="off" maxLength={80} value={b.text} placeholder="เขียนคำอวยพรสั้น ๆ" onChange={e => updateBauble(i, { text: e.target.value })} />
                    <small aria-hidden="true">{b.text.length}/80</small>
                  </label>
                  <button type="button" className="xmas-bauble-remove" disabled={tree.baubles.length <= 1} onClick={() => { removeBauble(i); setOpenBauble(null); }} aria-label={`ลบลูกบอล ${i + 1}`}>
                    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                  </button>
                </div>
                {open ? (
                  <div id={`bauble-opts-${i}`} className="xmas-bauble-opts">
                    <fieldset className="xmas-swatch-group">
                      <legend className="sr-only">สีลูกบอล {i + 1}</legend>
                      <div className="xmas-swatches">
                        {TREE_BAUBLE_COLORS.map(sc => (
                          <label key={sc.id} className="xmas-swatch" title={sc.label}>
                            <input type="radio" name={`bauble-color-${i}`} value={sc.id} checked={b.color === sc.id} onChange={() => updateBauble(i, { color: sc.id })} aria-label={`ลูกบอล ${i + 1} สี${sc.label}`} />
                            <span className="xmas-swatch-dot" style={{ "--c-main": sc.main, "--c-rim": sc.rim } as CSSProperties} />
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <div className="xmas-bauble-move">
                      <button type="button" disabled={i === 0} onClick={() => { moveBauble(i, -1); setOpenBauble(i - 1); }} aria-label={`ย้ายลูกบอล ${i + 1} ขึ้น`}>↑ ย้ายขึ้น</button>
                      <button type="button" disabled={i === tree.baubles.length - 1} onClick={() => { moveBauble(i, 1); setOpenBauble(i + 1); }} aria-label={`ย้ายลูกบอล ${i + 1} ลง`}>↓ ย้ายลง</button>
                    </div>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
        <button type="button" className="xmas-bauble-add" disabled={tree.baubles.length >= 14} onClick={() => { addBauble(); setOpenBauble(null); }}>+ เพิ่มลูกบอล</button>
      </fieldset>
      <fieldset className="activity-fieldset">
        <legend>กล่องของขวัญใต้ต้นไม้ ({tree.presents.length}/3 รูป)</legend>
        {tree.presents.length > 0 ? (
          <div className="xmas-presents">
            {tree.presents.map((src, i) => (
              <div key={i} className="xmas-present-thumb">
                <img src={src} alt={`รูปของขวัญใต้ต้นไม้ ${i + 1}`} width={140} height={105} />
                <button type="button" className="activity-tool" onClick={() => setTree({ presents: tree.presents.filter((_, idx) => idx !== i) })}>ลบรูป</button>
              </div>
            ))}
          </div>
        ) : null}
        {tree.presents.length < 3 ? (
          <label className="activity-tool xmas-upload-btn">
            <span>เพิ่มรูปของขวัญ</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={e => { void onPresentFile(e.target.files); e.target.value = ""; }} />
          </label>
        ) : null}
        {photoError ? <p role="alert" className="activity-error">{photoError}</p> : null}
      </fieldset>
    </> : null}
    {value.mode === "booth" && booth ? <XmasBoothOptions value={value} booth={booth} onChange={onChange} /> : null}
  </>;
}
