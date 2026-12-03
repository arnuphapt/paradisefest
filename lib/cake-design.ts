import presets from "@/content/activities/cake-presets.json";

export interface Piping { k: number; c: number }
export interface Topping { k: number; u: number; v: number; r?: number; s?: number; c?: number }
export interface CakeTier {
  sh: number; sz: number; h?: number; l: number[]; fl?: number[];
  fr: { c: number; f: number; c2?: number };
  bt?: Piping; bb?: Piping; sw?: Piping;
  pp?: (Piping & { s: number[]; w?: number[] })[];
  sp?: { k: number; d: number; seed: number; c?: number[]; at?: number[]; ak?: number[] };
  tp?: Topping[];
}
export interface CakeDesign {
  t: CakeTier[];
  wr?: { s: string; c: number; f?: number; u?: number; v?: number; sz?: number; a?: number };
  cd?: { k: number; n: number; c?: number; d?: string; p?: number[] };
  cw?: string;
}
export function presetCake(id: string): CakeDesign {
  return structuredClone((presets.find(p => p.id === id) ?? presets[0]).cake) as CakeDesign;
}
const record = (value: unknown): value is Record<string, unknown> => !!value && typeof value === "object" && !Array.isArray(value);
const n = (v: unknown, min: number, max: number): v is number => typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
const integer = (v: unknown, max: number) => n(v, 0, max) && Number.isInteger(v);
const color = (v: unknown) => integer(v, 0xffffff);
const nums = (v: unknown, limit: number, min: number, max: number): v is number[] => Array.isArray(v) && v.length <= limit && v.every(x => n(x, min, max));
const piping = (v: unknown): v is Piping => record(v) && integer(v.k, 6) && color(v.c);
// Canonical allowlist. Budgets bound geometry creation and reject malformed saves.
export function parseCakeDesign(raw: unknown): CakeDesign | null {
  if (!record(raw) || !Array.isArray(raw.t) || raw.t.length < 1 || raw.t.length > 3) return null;
  const tiers: CakeTier[] = [];
  let points = 0;
  for (const t of raw.t) {
    if (!record(t) || !integer(t.sh, 2) || !integer(t.sz, 3) || !nums(t.l, 3, 0, 7) || !t.l.length || !t.l.every(Number.isInteger) || !record(t.fr) || !color(t.fr.c) || !integer(t.fr.f, 4)) return null;
    const tier: CakeTier = { sh: t.sh as number, sz: t.sz as number, l: [...t.l], fr: { c: t.fr.c as number, f: t.fr.f as number } };
    if (t.h !== undefined) { if (!n(t.h, .6, 1.8)) return null; tier.h = t.h; }
    if (t.fl !== undefined) { if (!nums(t.fl, 2, 0, 4) || !t.fl.every(Number.isInteger)) return null; tier.fl = [...t.fl]; }
    if (t.fr.c2 !== undefined) { if (!color(t.fr.c2)) return null; tier.fr.c2 = t.fr.c2 as number; }
    for (const key of ["bt", "bb", "sw"] as const) if (t[key] !== undefined) { if (!piping(t[key])) return null; tier[key] = { k: t[key].k, c: t[key].c }; }
    if (t.pp !== undefined) {
      if (!Array.isArray(t.pp) || t.pp.length > 120) return null;
      tier.pp = [];
      for (const stroke of t.pp) {
        if (!piping(stroke) || !nums((stroke as unknown as Record<string, unknown>).s, 400, -1, 1)) return null;
        const s = (stroke as unknown as { s: number[] }).s;
        points += s.length;
        if (s.length < 2 || s.length % 2 || points > 16000) return null;
        const w = (stroke as unknown as { w?: unknown }).w;
        if (w !== undefined && (!nums(w, 200, .5, 3) || w.length !== s.length / 2)) return null;
        tier.pp.push({ k: stroke.k, c: stroke.c, s: [...s], ...(w ? { w: [...w as number[]] } : {}) });
      }
    }
    if (t.sp !== undefined) {
      const sp = t.sp;
      if (!record(sp) || !integer(sp.k, 3) || !n(sp.d, 0, 1) || !integer(sp.seed, 0xffffffff)) return null;
      tier.sp = { k: sp.k as number, d: sp.d, seed: sp.seed as number };
      if (sp.c !== undefined) { if (!nums(sp.c, 6, 0, 0xffffff) || !sp.c.every(Number.isInteger)) return null; tier.sp.c = [...sp.c]; }
      if (sp.at !== undefined) { if (!nums(sp.at, 160, 0, 1) || sp.at.length % 2) return null; tier.sp.at = [...sp.at]; }
      if (sp.ak !== undefined) { if (!nums(sp.ak, 80, 0, 3) || !sp.ak.every(Number.isInteger) || sp.ak.length !== (tier.sp.at?.length ?? 0) / 2) return null; tier.sp.ak = [...sp.ak]; }
    }
    if (t.tp !== undefined) {
      if (!Array.isArray(t.tp) || t.tp.length > 40) return null;
      tier.tp = [];
      for (const top of t.tp) {
        if (!record(top) || !integer(top.k, 11) || !n(top.u, 0, 1) || !n(top.v, -1, 1) || (top.c !== undefined && !color(top.c)) || (top.r !== undefined && !n(top.r, -Math.PI, Math.PI)) || (top.s !== undefined && !n(top.s, .5, 2))) return null;
        tier.tp.push({ k: top.k as number, u: top.u, v: top.v, ...(top.c !== undefined ? { c: top.c as number } : {}), ...(top.r !== undefined ? { r: top.r } : {}), ...(top.s !== undefined ? { s: top.s } : {}) });
      }
    }
    tiers.push(tier);
  }
  const result: CakeDesign = { t: tiers };
  if (raw.wr !== undefined) {
    const wr = raw.wr;
    if (!record(wr) || typeof wr.s !== "string" || wr.s.length > 40 || !color(wr.c)) return null;
    const writing: NonNullable<CakeDesign["wr"]> = { s: wr.s, c: wr.c as number };
    for (const [key, min, max] of [["u", 0, 1], ["v", 0, 1], ["sz", .5, 2], ["a", -1, 1], ["f", 0, 4]] as const) if (wr[key] !== undefined) { if (!n(wr[key], min, max)) return null; writing[key] = wr[key]; }
    result.wr = writing;
  }
  if (raw.cd !== undefined) {
    const cd = raw.cd;
    if (!record(cd) || !integer(cd.k, 2) || !n(cd.n, 1, 30) || !Number.isInteger(cd.n) || (cd.c !== undefined && !color(cd.c)) || (cd.d !== undefined && (typeof cd.d !== "string" || !/^\d{1,3}$/.test(cd.d))) || (cd.p !== undefined && (!nums(cd.p, 60, 0, 1) || cd.p.length !== (cd.k === 2 ? 2 : 2 * cd.n)))) return null;
    result.cd = { k: cd.k as number, n: cd.n, ...(cd.c !== undefined ? { c: cd.c as number } : {}), ...(cd.d !== undefined ? { d: cd.d as string } : {}), ...(cd.p ? { p: [...cd.p as number[]] } : {}) };
  }
  if (raw.cw !== undefined) { if (typeof raw.cw !== "string" || raw.cw.length > 24) return null; result.cw = raw.cw; }
  return result;
}
