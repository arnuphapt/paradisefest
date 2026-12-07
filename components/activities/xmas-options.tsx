"use client";
import Image from "next/image";
import { DEFAULT_GLOBE, type ActivityPayload, type Globe } from "@/lib/activities";

const MODES = [
  { id: "tree", label: "ต้นคริสต์มาส 3D", img: "tree", soon: true },
  { id: "booth", label: "บูธคริสต์มาส", img: "booth", soon: true },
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
  const globe = value.globe;
  const set = (patch: Partial<Globe>) => onChange({ ...value, globe: { ...(globe ?? DEFAULT_GLOBE), ...patch } });
  const wrap = (patch: Partial<Globe["wrap"]>) => set({ wrap: { ...(globe ?? DEFAULT_GLOBE).wrap, ...patch } });
  return <>
    <fieldset className="activity-fieldset"><legend>เลือกของขวัญคริสต์มาส</legend>
      <div className="xmas-modes">{MODES.map(m => <label key={m.id} className="xmas-choice xmas-mode">
        <input type="radio" name="xmas-mode" value={m.id} disabled={m.soon} checked={value.mode === m.id} onChange={() => onChange({ ...value, mode: "globe", globe: globe ?? DEFAULT_GLOBE })} />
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
  </>;
}
