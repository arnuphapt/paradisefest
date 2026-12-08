"use client";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  DEFAULT_BOOTH,
  DEFAULT_GLOBE,
  DEFAULT_TREE,
  TREE_BAUBLE_COLORS,
  type ActivityPayload,
  type Globe,
  type Tree,
  type TreeBauble,
} from "@/lib/activities";
import { readGiftPhoto } from "./photos";
import { XmasBoothOptions } from "./xmas-booth-options";

const MODES = [
  { id: "tree", label: "ต้นคริสต์มาส", img: "tree", soon: false },
  { id: "booth", label: "บูธคริสต์มาส", img: "booth", soon: false },
  { id: "globe", label: "กล่องของขวัญ + ลูกแก้วหิมะ", img: "globe", soon: false },
] as const;
const SCENES = [["cabin", "กระท่อมกลางหิมะ"], ["forest", "ป่าสน"], ["snowman", "ตุ๊กตาหิมะ"], ["couple", "คู่รัก"]] as const;
const PAPERS = [["tartan", "ลายสก็อต"], ["snowflake", "เกล็ดหิมะ"], ["kraft", "คราฟต์"], ["pine", "กิ่งสน"]] as const;
const SNOW = [["white", "ขาว"], ["gold", "ทอง"]] as const;
const BOWS = [["satin", "ผ้าซาติน"], ["twine", "เชือกป่าน"]] as const;

function Choice({ name, items, value, onPick, legend }: { name: string; items: readonly (readonly [string, string])[]; value: string; onPick(id: string): void; legend: string }) {
  return <fieldset className="activity-fieldset"><legend>{legend}</legend><div className="xmas-choices">{items.map(([id, label]) => <label key={id} className="xmas-choice"><input type="radio" name={name} value={id} checked={value === id} onChange={() => onPick(id)} /><span>{label}</span></label>)}</div></fieldset>;
}

export function XmasOptions({ value, onChange }: { value: ActivityPayload; onChange(value: ActivityPayload): void }) {
  const [photoError, setPhotoError] = useState("");
  const latestRef = useRef({ value, onChange });
  const mountedRef = useRef(true);
  useEffect(() => { latestRef.current = { value, onChange }; });
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);
  const globe = value.globe;
  const tree = value.tree;
  const set = (patch: Partial<Globe>) => onChange({ version: value.version, recipient: value.recipient, mode: "globe", globe: { ...(globe ?? DEFAULT_GLOBE), ...patch } });
  const wrap = (patch: Partial<Globe["wrap"]>) => set({ wrap: { ...(globe ?? DEFAULT_GLOBE).wrap, ...patch } });
  const setTree = (patch: Partial<Tree>) => onChange({ version: value.version, recipient: value.recipient, mode: "tree", tree: { ...(tree ?? DEFAULT_TREE), ...patch } });

  const booth = value.xmasBooth;

  function pickMode(id: "globe" | "tree" | "booth") {
    if (id === "booth") {
      onChange({ version: value.version, recipient: value.recipient, mode: "booth", xmasBooth: booth ?? DEFAULT_BOOTH });
    } else if (id === "globe") {
      onChange({ version: value.version, recipient: value.recipient, mode: "globe", globe: globe ?? DEFAULT_GLOBE });
    } else {
      onChange({ version: value.version, recipient: value.recipient, mode: "tree", tree: tree ?? DEFAULT_TREE });
    }
  }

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
    <fieldset className="activity-fieldset"><legend>เลือกของขวัญคริสต์มาส</legend>
      <div className="xmas-modes">{MODES.map(m => <label key={m.id} className="xmas-choice xmas-mode">
        <input type="radio" name="xmas-mode" value={m.id} disabled={m.soon} checked={value.mode === m.id} onChange={() => pickMode(m.id)} />
        <Image src={`/scrapbook/xmas/options/${m.img}.png`} alt="" width={240} height={160} sizes="220px" />
        <span>{m.label}</span>{m.soon ? <small>เร็ว ๆ นี้</small> : null}
      </label>)}</div>
    </fieldset>
    {value.mode === "globe" && globe ? <>
      <Choice legend="ฉากในลูกแก้ว" name="xmas-scene" items={SCENES} value={globe.scene} onPick={id => set({ scene: id as Globe["scene"] })} />
      <Choice legend="สีหิมะ" name="xmas-snow" items={SNOW} value={globe.snow} onPick={id => set({ snow: id as Globe["snow"] })} />
      <label className="notebook-field xmas-color"><span>สีฐานลูกแก้ว</span><input type="color" value={globe.base} onChange={e => set({ base: e.target.value })} /></label>
      <label className="notebook-field"><span>ข้อความบนฐาน (ไม่บังคับ)</span><input autoComplete="off" maxLength={40} value={globe.text ?? ""} onChange={e => set({ text: e.target.value })} /><small>{(globe.text ?? "").length}/40</small></label>
      <Choice legend="กระดาษห่อ" name="xmas-paper" items={PAPERS} value={globe.wrap.paper} onPick={id => wrap({ paper: id as Globe["wrap"]["paper"] })} />
      <label className="notebook-field xmas-color"><span>สีริบบิ้น</span><input type="color" value={globe.wrap.ribbon} onChange={e => wrap({ ribbon: e.target.value })} /></label>
      <Choice legend="โบ" name="xmas-bow" items={BOWS} value={globe.wrap.bow} onPick={id => wrap({ bow: id as Globe["wrap"]["bow"] })} />
    </> : null}
    {value.mode === "tree" && tree ? <>
      <p className="activity-help">ดาวบนยอดต้นไม้จะเก็บข้อความหลักที่คุณเขียนในขั้น &ldquo;เขียนถึงเขา&rdquo;</p>
      <fieldset className="activity-fieldset">
        <legend>ลูกบอลบนต้นไม้ ({tree.baubles.length}/14)</legend>
        <div className="xmas-baubles">
          {tree.baubles.map((b, i) => (
            <fieldset key={i} className="xmas-bauble-row">
              <div className="xmas-bauble-head">
                <legend>ลูกบอล {i + 1}</legend>
                <div className="xmas-bauble-actions">
                  <button type="button" className="activity-tool" disabled={i === 0} onClick={() => moveBauble(i, -1)} aria-label={`ย้ายลูกบอล ${i + 1} ขึ้น`}>ขึ้น</button>
                  <button type="button" className="activity-tool" disabled={i === tree.baubles.length - 1} onClick={() => moveBauble(i, 1)} aria-label={`ย้ายลูกบอล ${i + 1} ลง`}>ลง</button>
                  <button type="button" className="activity-tool" disabled={tree.baubles.length <= 1} onClick={() => removeBauble(i)} aria-label={`ลบลูกบอล ${i + 1}`}>ลบ</button>
                </div>
              </div>
              <fieldset className="xmas-swatch-group">
                <legend className="sr-only">สีลูกบอล {i + 1}</legend>
                <div className="xmas-swatches">
                  {TREE_BAUBLE_COLORS.map(c => (
                    <label key={c.id} className="xmas-swatch" title={c.label}>
                      <input type="radio" name={`bauble-color-${i}`} value={c.id} checked={b.color === c.id} onChange={() => updateBauble(i, { color: c.id })} aria-label={`ลูกบอล ${i + 1} สี${c.label}`} />
                      <span className="xmas-swatch-dot" style={{ "--c-main": c.main, "--c-rim": c.rim } as CSSProperties} />
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="notebook-field">
                <span>ข้อความบนลูกบอล {i + 1}</span>
                <input autoComplete="off" maxLength={80} value={b.text} onChange={e => updateBauble(i, { text: e.target.value })} />
                <small>{b.text.length}/80</small>
              </label>
            </fieldset>
          ))}
        </div>
        <button type="button" className="activity-tool" disabled={tree.baubles.length >= 14} onClick={addBauble}>เพิ่มลูกบอล</button>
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
