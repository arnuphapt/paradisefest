"use client";
import { useState } from "react";
import flowers from "@/content/activities/flowers.json";
import wrappers from "@/content/activities/wrappers.json";
import toys from "@/content/activities/toys.json";
import type { ActivityPayload, Stem } from "@/lib/activities";
import { ColorChoices } from "./model-options";
import { DesignChoices, DesignRange, DesignSection } from "./design-controls";
import { EditorHistory, useActivityEditor } from "./editor-context";

export const bouquetDefaults: NonNullable<ActivityPayload["bouquet"]> = { size: "medium", spread: 1.2, ribbon: "#f3b8c6", inner: "#f4efe9", pattern: "plain", background: "#fdfdfb", tag: "", headline: "" };
const capacities = { small: 10, medium: 16, large: 20 };
export function arrangeStems(stems: Stem[]): Stem[] {
  return stems.map((stem, i) => ({ ...stem, x: Math.cos(i * 2.39996) * Math.sqrt((i + .5) / Math.max(stems.length, 1)) * .85, z: Math.sin(i * 2.39996) * Math.sqrt((i + .5) / Math.max(stems.length, 1)) * .65, rotation: (i * 2.4) % 6.28 }));
}
export function BouquetDesigner({ value, onChange }: { value: ActivityPayload; onChange(payload: ActivityPayload): void }) {
  const editor = useActivityEditor();
  const [query, setQuery] = useState(""), [category, setCategory] = useState("all"), [selected, select] = useState(0);
  const config = value.bouquet ?? bouquetDefaults, stems = value.stems ?? [], index = Math.min(selected, stems.length - 1), active = stems[index];
  const limit = value.wrapper === "cone" ? 6 : capacities[config.size];
  const commit = editor?.commit ?? onChange;
  const update = (patch: Partial<NonNullable<ActivityPayload["bouquet"]>>) => commit({ ...value, bouquet: { ...config, ...patch } });
  const changeStem = (patch: Partial<Stem>) => commit({ ...value, stems: stems.map((stem, i) => i === index ? { ...stem, ...patch } : stem) });
  const filtered = flowers.filter(f => (category === "all" || f.group === category) && `${f.label} ${f.meaning}`.toLowerCase().includes(query.toLowerCase()));
  return <>
    <EditorHistory />
    <DesignSection title="กระดาษ ขนาดช่อ และโบว์" open>
      <fieldset className="activity-fieldset"><legend>ทรงกระดาษ</legend><div className="activity-choices">{wrappers.map(wrapper => <button type="button" key={wrapper.id} aria-pressed={value.wrapper === wrapper.id} onClick={() => commit({ ...value, wrapper: wrapper.id, bouquet: config, stems: stems.slice(0, wrapper.id === "cone" ? 6 : capacities[config.size]) })}>{wrapper.label}</button>)}</div></fieldset>
      <DesignChoices label="ขนาดช่อ" value={["small", "medium", "large"].indexOf(config.size)} choices={[{ th: "เล็ก · 10 ก้าน" }, { th: "กลาง · 16 ก้าน" }, { th: "ใหญ่ · 20 ก้าน" }]} onChange={i => { const size = (["small", "medium", "large"] as const)[i]; commit({ ...value, bouquet: { ...config, size }, stems: stems.slice(0, value.wrapper === "cone" ? 6 : capacities[size]) }); }} />
      {value.wrapper === "cone" ? <p className="activity-help">กระดาษทรงกรวยใส่ได้สูงสุด 6 ก้าน</p> : null}
      <DesignRange label="การบานของช่อ" value={config.spread} min={.6} max={1.8} step={.05} onChange={spread => update({ spread })} />
      <fieldset className="activity-fieldset"><legend>สีกระดาษ</legend><ColorChoices value={value.color} onChange={color => commit({ ...value, color })} /></fieldset>
      <DesignChoices label="ลายกระดาษ" value={config.pattern === "polka" ? 1 : 0} choices={[{ th: "สีเรียบ" }, { th: "ลายจุด" }]} onChange={pattern => update({ pattern: pattern ? "polka" : "plain" })} />
      {value.wrapper === "cone" ? <fieldset className="activity-fieldset"><legend>กระดาษด้านใน</legend><ColorChoices value={config.inner} onChange={inner => update({ inner })} /></fieldset> : null}
      <fieldset className="activity-fieldset"><legend>สีโบว์</legend><ColorChoices value={config.ribbon} onChange={ribbon => update({ ribbon })} /></fieldset>
      <fieldset className="activity-fieldset"><legend>พื้นหลัง</legend><ColorChoices value={config.background} onChange={background => update({ background })} /></fieldset>
    </DesignSection>
    <DesignSection title={`ดอกไม้และใบไม้ · ${stems.length}/${limit} ก้าน`} open>
      <label className="notebook-field"><span>ค้นหาดอกไม้หรือความหมาย</span><input name="flower_search" autoComplete="off" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Rose, Lily, ขาว, ชมพู…" /></label>
      <div className="flower-categories" role="group" aria-label="ชนิดดอกไม้"><button type="button" aria-pressed={category === "all"} onClick={() => setCategory("all")}>ทั้งหมด</button>{[...new Set(flowers.map(f => f.group))].map(group => <button key={group} type="button" aria-pressed={category === group} onClick={() => setCategory(group)}>{group}</button>)}</div>
      <div className="flower-library">{filtered.map(flower => { const count = stems.filter(stem => stem.flower === flower.id).length; return <button type="button" key={flower.id} disabled={stems.length >= limit} onClick={() => { const next = arrangeStems([...stems, { flower: flower.id, x: 0, z: 0, rotation: 0, scale: 1 }]); commit({ ...value, bouquet: config, stems: next }); select(next.length - 1); editor?.setTools({ selectedStem: next.length - 1 }); }}><span>{flower.label}<b>{count ? `${count} ก้าน` : "+"}</b></span><small>{flower.meaning}</small></button>; })}</div>
      {!filtered.length ? <p className="activity-help" role="status">ไม่พบดอกไม้ ลองชื่อหรือสีอื่นได้เลย</p> : null}
    </DesignSection>
    <DesignSection title="จัดตำแหน่งดอกไม้">
      <div className="activity-choices"><button type="button" aria-pressed={editor?.tools.tool === "move"} onClick={() => editor?.setTools({ tool: "move", selectedStem: Math.max(0, index) })}>ลากจัดในตัวอย่าง</button><button type="button" aria-pressed={editor?.tools.tool === "orbit"} onClick={() => editor?.setTools({ tool: "orbit" })}>หมุนดูรอบช่อ</button><button type="button" onClick={() => commit({ ...value, stems: arrangeStems(stems) })}>จัดช่ออัตโนมัติ</button></div>
      <p className="activity-help">เลือกก้านแล้วลากในตัวอย่าง หรือใช้แถบปรับตำแหน่งด้านล่างได้</p>
      <div className="activity-choices">{stems.map((stem, i) => <button type="button" key={i} aria-pressed={index === i} onClick={() => { select(i); editor?.setTools({ selectedStem: i }); }}>{i + 1} · {flowers.find(f => f.id === stem.flower)?.label}</button>)}</div>
      {active ? <><DesignRange label="ซ้าย–ขวา" value={active.x} min={-1} max={1} step={.05} onChange={x => changeStem({ x })} /><DesignRange label="หน้า–หลัง" value={active.z} min={-1} max={1} step={.05} onChange={z => changeStem({ z })} /><DesignRange label="ความสูง" value={active.scale} min={.5} max={1.5} step={.05} onChange={scale => changeStem({ scale })} /><DesignRange label="หมุนก้าน" value={active.rotation} min={0} max={6.28} step={.1} onChange={rotation => changeStem({ rotation })} /><div className="activity-choices"><button type="button" disabled={stems.length >= limit} onClick={() => commit({ ...value, stems: [...stems, { ...active, x: Math.min(1, active.x + .1) }] })}>เพิ่มก้านแบบนี้อีก</button><button type="button" onClick={() => { commit({ ...value, stems: stems.filter((_, i) => i !== index) }); select(0); editor?.setTools({ selectedStem: 0 }); }}>เอาก้านนี้ออก</button></div></> : <p className="activity-help">เพิ่มดอกไม้สักก้านก่อนนะ</p>}
    </DesignSection>
    <DesignSection title="ตุ๊กตาในช่อ">
      <div className="toy-library">{toys.map(toy => <button type="button" key={toy.id} aria-pressed={config.toy?.id === toy.id} onClick={() => update({ toy: { id: toy.id, x: 0, z: 0, scale: 1 } })}><img src={toy.drawing} alt="" width={84} height={84} loading="lazy" /><span>{toy.label}</span></button>)}</div>
      {config.toy ? <><DesignRange label="ซ้าย–ขวา" value={config.toy.x} min={-1} max={1} step={.05} onChange={x => update({ toy: { ...config.toy!, x } })} /><DesignRange label="หน้า–หลัง" value={config.toy.z} min={-1} max={1} step={.05} onChange={z => update({ toy: { ...config.toy!, z } })} /><DesignRange label="ขนาดตุ๊กตา" value={config.toy.scale} min={.5} max={1.5} step={.05} onChange={scale => update({ toy: { ...config.toy!, scale } })} /><button type="button" className="link-ink" onClick={() => update({ toy: undefined })}>เอาตุ๊กตาออกจากช่อ</button></> : null}
    </DesignSection>
    <DesignSection title="ป้ายและพวงมาลัย">
      <label className="notebook-field"><span>ป้ายผูกช่อ</span><input name="bouquet_tag" autoComplete="off" maxLength={60} value={config.tag} onChange={event => update({ tag: event.target.value })} /></label>
      <label className="notebook-field"><span>ข้อความเหนือช่อ</span><input name="bouquet_headline" autoComplete="off" maxLength={80} value={config.headline} onChange={event => update({ headline: event.target.value })} /></label>
      <div className="activity-choices"><button type="button" aria-pressed={!!config.garland} onClick={() => update({ garland: config.garland ? undefined : { flowers: 40, color: "#fffbf2", tassel: "#d9434f" } })}>{config.garland ? "เอาพวงมาลัยออก" : "เพิ่มพวงมาลัย"}</button></div>
      {config.garland ? <><DesignRange label="จำนวนดอกมะลิ" value={config.garland.flowers} min={16} max={80} onChange={flowers => update({ garland: { ...config.garland!, flowers } })} /><fieldset className="activity-fieldset"><legend>สีดอก</legend><ColorChoices value={config.garland.color} onChange={color => update({ garland: { ...config.garland!, color } })} /></fieldset><fieldset className="activity-fieldset"><legend>สีพู่</legend><ColorChoices value={config.garland.tassel} onChange={tassel => update({ garland: { ...config.garland!, tassel } })} /></fieldset></> : null}
    </DesignSection>
  </>;
}
