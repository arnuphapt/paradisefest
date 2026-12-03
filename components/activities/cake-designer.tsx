"use client";
import { useState } from "react";
import options from "@/content/activities/cake-options.json";
import presets from "@/content/activities/cake-presets.json";
import { presetCake, type CakeDesign, type CakeTier, type Piping } from "@/lib/cake-design";
import type { ActivityPayload } from "@/lib/activities";
import { ColorChoices } from "./model-options";
import { DesignSection, DesignChoices, DesignRange } from "./design-controls";
import { useActivityEditor, EditorHistory, type SceneTools } from "./editor-context";
import { readGiftPhoto } from "./photos";

const hex = (value: number) => `#${value.toString(16).padStart(6, "0")}`;
const numeric = (value: string) => parseInt(value.slice(1), 16);
const tools: { tool: SceneTools["tool"]; label: string }[] = [{ tool: "orbit", label: "หมุนดู" }, { tool: "pipe", label: "บีบครีม" }, { tool: "sprinkle", label: "โรยหน้า" }, { tool: "topper", label: "วางของแต่ง" }, { tool: "candle", label: "ปักเทียน" }, { tool: "erase", label: "เอาของแต่งออก" }];

export function CakeDesigner({ value, onChange }: { value: ActivityPayload; onChange(payload: ActivityPayload): void }) {
  const editor = useActivityEditor();
  const [tierIndex, setTierIndex] = useState(0), [topIndex, setTopIndex] = useState(0), [error, setError] = useState("");
  const design = value.cake ?? presetCake(value.model ?? "birthday"), index = Math.min(tierIndex, design.t.length - 1), tier = design.t[index];
  const commit = editor?.commit ?? onChange;
  const change = (next: CakeDesign) => commit({ ...value, cake: next, color: undefined });
  const updateTier = (patch: Partial<CakeTier>) => change({ ...design, t: design.t.map((item, i) => i === index ? { ...item, ...patch } : item) });
  const pipe = (key: "bt" | "bb" | "sw", label: string) => <fieldset className="activity-fieldset"><legend>{label}</legend><div className="activity-choices"><button type="button" aria-pressed={!tier[key]} onClick={() => updateTier({ [key]: undefined })}>ไม่ใส่</button>{options.piping.map((p, k) => <button type="button" key={p.th} aria-pressed={tier[key]?.k === k} onClick={() => updateTier({ [key]: { k, c: tier[key]?.c ?? 0xfffbf2 } })}>{p.th}</button>)}</div>{tier[key] ? <ColorChoices value={hex(tier[key]!.c)} onChange={color => updateTier({ [key]: { ...tier[key] as Piping, c: numeric(color) } })} /> : null}</fieldset>;
  const tool = editor?.tools.tool ?? "orbit";
  const topping = tier.tp?.[topIndex];
  return <>
    <EditorHistory />
    <DesignSection title="เริ่มจากแบบที่ชอบ" open>
      <div className="activity-choices">{presets.map(preset => <button type="button" key={preset.id} aria-pressed={value.model === preset.id} onClick={() => { commit({ ...value, model: preset.id, cake: presetCake(preset.id), color: undefined }); setTierIndex(0); editor?.setTools({ tier: 0 }); }}>{preset.th}</button>)}</div>
      <p className="activity-help">ทุกแบบปรับทรง ชั้น รส และของแต่งต่อได้</p>
    </DesignSection>
    <DesignSection title="ทรง ขนาด และเนื้อเค้ก" open>
      <fieldset className="activity-fieldset"><legend>เลือกชั้นเค้ก</legend><div className="activity-choices">{design.t.map((_, i) => <button type="button" key={i} aria-pressed={index === i} onClick={() => { setTierIndex(i); editor?.setTools({ tier: i }); }}>ชั้นที่ {i + 1}</button>)}<button type="button" disabled={design.t.length >= 3} onClick={() => { change({ ...design, t: [...design.t, { ...structuredClone(tier), sz: Math.max(0, tier.sz - 1), pp: undefined, tp: undefined }] }); setTierIndex(design.t.length); editor?.setTools({ tier: design.t.length }); }}>เพิ่มชั้น</button>{design.t.length > 1 ? <button type="button" onClick={() => { change({ ...design, t: design.t.filter((_, i) => i !== index) }); setTierIndex(0); editor?.setTools({ tier: 0 }); }}>เอาชั้นนี้ออก</button> : null}</div></fieldset>
      <DesignChoices label="ทรงเค้ก" value={tier.sh} choices={options.shapes} onChange={sh => updateTier({ sh })} />
      <DesignChoices label="ขนาด" value={tier.sz} choices={options.sizes} onChange={sz => updateTier({ sz })} />
      <DesignRange label="ความสูง" value={tier.h ?? 1} min={.6} max={1.8} step={.05} onChange={h => updateTier({ h })} />
      <DesignChoices label="ชั้นเนื้อเค้ก" value={tier.l.length - 1} choices={[{ th: "1 ชั้น" }, { th: "2 ชั้น" }, { th: "3 ชั้น" }]} onChange={count => updateTier({ l: Array.from({ length: count + 1 }, (_, i) => tier.l[i] ?? tier.l[0]), fl: Array.from({ length: count }, (_, i) => tier.fl?.[i] ?? 0) })} />
      {tier.l.map((flavor, i) => <DesignChoices key={i} label={`รสเนื้อเค้ก ${i + 1}`} value={flavor} choices={options.flavours} onChange={next => updateTier({ l: tier.l.map((f, j) => i === j ? next : f) })} />)}
      {Array.from({ length: tier.l.length - 1 }, (_, i) => <DesignChoices key={i} label={`ไส้ระหว่างชั้น ${i + 1}`} value={tier.fl?.[i] ?? 0} choices={options.fillings} onChange={next => updateTier({ fl: Array.from({ length: tier.l.length - 1 }, (_, j) => i === j ? next : tier.fl?.[j] ?? 0) })} />)}
    </DesignSection>
    <DesignSection title="ครีม สี และขอบเค้ก">
      <DesignChoices label="การปาดครีม" value={tier.fr.f} choices={options.frostingStyles} onChange={f => updateTier({ fr: { ...tier.fr, f } })} />
      <fieldset className="activity-fieldset"><legend>สีครีม</legend><ColorChoices value={hex(tier.fr.c)} onChange={color => updateTier({ fr: { ...tier.fr, c: numeric(color) } })} /></fieldset>
      {tier.fr.f === 3 ? <fieldset className="activity-fieldset"><legend>สีไล่ระดับอีกฝั่ง</legend><ColorChoices value={hex(tier.fr.c2 ?? 0xffffff)} onChange={color => updateTier({ fr: { ...tier.fr, c2: numeric(color) } })} /></fieldset> : null}
      {pipe("bb", "ขอบด้านบน")}{pipe("bt", "ขอบฐาน")}{pipe("sw", "ระบายด้านข้าง")}
    </DesignSection>
    <DesignSection title="ลงมือแต่งบนเค้ก">
      <div className="activity-tool-grid" role="group" aria-label="เครื่องมือแต่งเค้ก">{tools.map(item => <button type="button" key={item.tool} aria-pressed={tool === item.tool} onClick={() => editor?.setTools({ tool: item.tool, tier: index })}>{item.label}</button>)}</div>
      <p className="activity-help" role="status">{tool === "orbit" ? "ลากเพื่อหมุนเค้ก เลือกเครื่องมือเพื่อแต่งลงบนเค้กจริง" : tool === "pipe" ? "กดค้างแล้วลากบนเค้กเพื่อบีบครีม ยกนิ้วเพื่อจบเส้น" : tool === "sprinkle" ? "แตะบนเค้กเพื่อโรยหน้าเป็นจุด ๆ" : tool === "erase" ? "แตะของแต่งเพื่อเอาออก ย้อนกลับได้ด้วยปุ่มด้านบน" : "แตะบนเค้กเพื่อวางของแต่ง เปลี่ยนเป็นหมุนดูเมื่อจัดเสร็จ"}</p>
      {tool === "pipe" ? <DesignChoices label="หัวบีบครีม" value={editor?.tools.piping ?? 4} choices={options.piping} onChange={piping => editor?.setTools({ piping })} /> : null}
      {tool === "topper" ? <DesignChoices label="ผลไม้และของแต่ง" value={editor?.tools.topping ?? 0} choices={options.toppings} onChange={topping => editor?.setTools({ topping })} /> : null}
      {tool === "sprinkle" ? <DesignChoices label="ชนิดโรยหน้า" value={editor?.tools.sprinkle ?? 0} choices={options.sprinkles} onChange={sprinkle => editor?.setTools({ sprinkle })} /> : null}
      <fieldset className="activity-fieldset"><legend>สีของเครื่องมือ</legend><ColorChoices value={editor?.tools.color} onChange={color => editor?.setTools({ color })} /></fieldset>
      <button type="button" className="activity-tool" onClick={() => updateTier({ pp: [...(tier.pp ?? []), { k: editor?.tools.piping ?? 4, c: numeric(editor?.tools.color ?? "#fffbf2"), s: [.25, .5] }].slice(-120) })}>บีบครีมตรงกลาง</button>
      <p className="activity-help">ใช้ปุ่มและแถบปรับด้านล่างแทนการลากได้ทุกอย่าง</p>
      <DesignChoices label="โรยทั่วหน้าเค้ก" value={tier.sp?.k ?? 0} choices={options.sprinkles} onChange={k => updateTier({ sp: { k, d: tier.sp?.d ?? .2, seed: tier.sp?.seed ?? 1 } })} />
      <DesignRange label="ปริมาณ" value={tier.sp?.d ?? 0} min={0} max={1} step={.05} onChange={d => updateTier({ sp: { k: tier.sp?.k ?? 0, d, seed: tier.sp?.seed ?? 1, at: tier.sp?.at, ak: tier.sp?.ak } })} />
      <div className="activity-choices">{options.toppings.map((item, k) => <button type="button" key={item.th} disabled={(tier.tp?.length ?? 0) >= 40} onClick={() => { const tp = [...(tier.tp ?? []), { k, u: ((tier.tp?.length ?? 0) * .14 + .1) % 1, v: .7 }]; updateTier({ tp }); setTopIndex(tp.length - 1); }}>{item.th} +</button>)}</div>
      {tier.tp?.length ? <><div className="activity-choices">{tier.tp.map((item, i) => <button type="button" key={i} aria-pressed={topIndex === i} onClick={() => setTopIndex(i)}>{i + 1} · {options.toppings[item.k].th}</button>)}</div>{topping ? <><DesignRange label="รอบเค้ก" value={topping.u} min={0} max={1} step={.01} onChange={u => updateTier({ tp: tier.tp!.map((t, i) => i === topIndex ? { ...t, u } : t) })} /><DesignRange label="ตำแหน่ง" value={topping.v} min={-1} max={1} step={.05} onChange={v => updateTier({ tp: tier.tp!.map((t, i) => i === topIndex ? { ...t, v } : t) })} /><DesignRange label="ขนาด" value={topping.s ?? 1} min={.5} max={2} step={.05} onChange={s => updateTier({ tp: tier.tp!.map((t, i) => i === topIndex ? { ...t, s } : t) })} /><DesignRange label="มุมหมุน" value={topping.r ?? 0} min={-3.14} max={3.14} step={.1} onChange={r => updateTier({ tp: tier.tp!.map((t, i) => i === topIndex ? { ...t, r } : t) })} /><button type="button" className="link-ink" onClick={() => { updateTier({ tp: tier.tp!.filter((_, i) => i !== topIndex) }); setTopIndex(0); }}>เอาของแต่งชิ้นนี้ออก</button></> : null}</> : null}
      <button type="button" className="link-ink" onClick={() => updateTier({ pp: undefined, sp: undefined, tp: undefined })}>ล้างของแต่งบนชั้นนี้</button>
    </DesignSection>
    <DesignSection title="เขียนหน้าเค้กและใส่รูป">
      <label className="notebook-field"><span>คุกกี้ตัวอักษร</span><input name="cake_cookie_letters" autoComplete="off" maxLength={24} value={design.cw ?? ""} onChange={event => change({ ...design, cw: event.target.value })} /></label>
      <label className="notebook-field"><span>ข้อความบนเค้ก</span><input name="cake_writing" autoComplete="off" maxLength={40} value={design.wr?.s ?? ""} onChange={event => change({ ...design, wr: { ...design.wr, s: event.target.value, c: design.wr?.c ?? 0x6b4226, sz: design.wr?.sz ?? 1 } })} /></label>
      <ColorChoices value={hex(design.wr?.c ?? 0x6b4226)} onChange={color => change({ ...design, wr: { s: design.wr?.s ?? "", ...design.wr, c: numeric(color) } })} />
      <DesignRange label="ขนาดอักษร" value={design.wr?.sz ?? 1} min={.5} max={2} step={.1} onChange={sz => change({ ...design, wr: { s: design.wr?.s ?? "", c: design.wr?.c ?? 0x6b4226, ...design.wr, sz } })} />
      <DesignRange label="รอบหน้าเค้ก" value={design.wr?.u ?? .25} min={0} max={1} step={.01} onChange={u => change({ ...design, wr: { s: design.wr?.s ?? "", c: design.wr?.c ?? 0x6b4226, ...design.wr, u } })} />
      <DesignRange label="จากกลางถึงขอบ" value={design.wr?.v ?? 0} min={0} max={1} step={.05} onChange={v => change({ ...design, wr: { s: design.wr?.s ?? "", c: design.wr?.c ?? 0x6b4226, ...design.wr, v } })} />
      <label className="activity-upload">ใส่รูปบนแผ่นน้ำตาล<input type="file" accept="image/jpeg,image/png,image/webp" onChange={async event => { const file = event.target.files?.[0]; event.target.value = ""; if (!file) return; try { const image = await readGiftPhoto(file); commit({ ...value, cake: design, cakePhoto: { image, shape: "round", size: .65, border: true } }); setError(""); } catch { setError("เตรียมรูปไม่ได้ ลองใช้ไฟล์ JPG หรือ PNG อีกครั้ง"); } }} /></label>
      {value.cakePhoto ? <><DesignChoices label="ทรงแผ่นรูป" value={["round", "square", "heart"].indexOf(value.cakePhoto.shape)} choices={options.shapes} onChange={shape => commit({ ...value, cakePhoto: { ...value.cakePhoto!, shape: (["round", "square", "heart"] as const)[shape] } })} /><DesignRange label="ขนาดรูป" value={value.cakePhoto.size} min={.4} max={.9} step={.05} onChange={size => commit({ ...value, cakePhoto: { ...value.cakePhoto!, size } })} /><div className="activity-choices"><button type="button" aria-pressed={value.cakePhoto.border} onClick={() => commit({ ...value, cakePhoto: { ...value.cakePhoto!, border: !value.cakePhoto!.border } })}>ขอบครีมรอบรูป</button><button type="button" onClick={() => commit({ ...value, cakePhoto: undefined })}>เอารูปออก</button></div></> : null}
      {value.cakePhoto ? <DesignChoices label="วิธีทำรูป" value={value.cakePhoto.mode === "cream" ? 1 : 0} choices={[{ th: "พิมพ์แผ่นน้ำตาล" }, { th: "ระบายด้วยครีม" }]} onChange={mode => commit({ ...value, cakePhoto: { ...value.cakePhoto!, mode: mode ? "cream" : "print" } })} /> : null}
      {value.cakePhoto ? <><DesignRange label="เลื่อนรูปซ้าย–ขวา" value={value.cakePhoto.cropX ?? .5} min={0} max={1} step={.05} onChange={cropX => commit({ ...value, cakePhoto: { ...value.cakePhoto!, cropX } })} /><DesignRange label="เลื่อนรูปบน–ล่าง" value={value.cakePhoto.cropY ?? .5} min={0} max={1} step={.05} onChange={cropY => commit({ ...value, cakePhoto: { ...value.cakePhoto!, cropY } })} /><DesignRange label="ซูมรูป" value={value.cakePhoto.zoom ?? 1} min={1} max={4} step={.1} onChange={zoom => commit({ ...value, cakePhoto: { ...value.cakePhoto!, zoom } })} /></> : null}
      {error ? <p role="alert" className="activity-error">{error}</p> : null}
    </DesignSection>
    <DesignSection title="เทียนสำหรับคนรับ">
      <DesignChoices label="แบบเทียน" value={design.cd?.k ?? 0} choices={options.candles} onChange={k => change({ ...design, cd: { k, n: design.cd?.n ?? 1, c: design.cd?.c ?? 0xfffbf2, ...(k === 2 ? { d: "1" } : {}) } })} />
      <DesignRange label="จำนวนเทียน" value={design.cd?.n ?? 1} min={1} max={30} onChange={n => change({ ...design, cd: { k: design.cd?.k ?? 0, n, c: design.cd?.c ?? 0xfffbf2, d: design.cd?.d } })} />
      {design.cd?.k === 2 ? <label className="notebook-field"><span>ตัวเลขบนเทียน</span><input name="candle_digits" autoComplete="off" inputMode="numeric" maxLength={3} value={design.cd.d ?? "1"} onChange={event => { const d = event.target.value.replace(/\D/g, "").slice(0, 3); if (d) change({ ...design, cd: { ...design.cd!, d } }); }} /></label> : null}
      <ColorChoices value={hex(design.cd?.c ?? 0xfffbf2)} onChange={color => change({ ...design, cd: { k: design.cd?.k ?? 0, n: design.cd?.n ?? 1, ...design.cd, c: numeric(color) } })} />
      <button type="button" className="link-ink" onClick={() => change({ ...design, cd: undefined })}>ไม่ใส่เทียน</button>
    </DesignSection>
  </>;
}
