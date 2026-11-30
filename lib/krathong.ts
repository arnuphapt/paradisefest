// Krathong payload schema (v1): shared by the server action, lib/gifts.ts parsing and the 3D scenes.
// Pure data + validation, no three.js, so it is safe to import anywhere.

export const KRATHONG_BASES = ["banana", "lotus", "bread", "cake", "cup", "wax", "coconut", "ice", "pang_pratheep", "lotus_candle"] as const;
export type KrathongBase = (typeof KRATHONG_BASES)[number];
// cake, cup, lotus and wax stay valid so saved gifts still render; they are just no longer offered.
export const PICKER_BASES: readonly KrathongBase[] = ["banana", "pang_pratheep", "lotus_candle", "bread", "coconut", "ice"];

export const KRATHONG_KINDS = [
  "marigold",
  "rose",
  "lotus",
  "orchid",
  "jasmine",
  "crown_flower",
  "globe_amaranth",
  "pandan_knot",
  "candle",
  "incense",
  "lent_candle",
  "victory_candle",
  "lotus_candle",
  "rose_candle",
  "coconut_candle",
  "pang_pratheep",
  "khom_loi",
  "bai_sri",
  "naga",
  "swan",
  "lucky_cat",
  "coins",
  "heart",
  "flag",
] as const;
export type KrathongKind = (typeof KRATHONG_KINDS)[number];

export const KIND_GROUPS: readonly { label: string; kinds: readonly KrathongKind[] }[] = [
  {
    label: "ดอกไม้และใบไม้",
    kinds: ["marigold", "rose", "lotus", "orchid", "jasmine", "crown_flower", "globe_amaranth", "pandan_knot"],
  },
  {
    label: "เทียน ธูป และแสงไฟ",
    kinds: ["candle", "incense", "lent_candle", "victory_candle", "rose_candle", "coconut_candle", "khom_loi"],
  },
  {
    label: "ของมงคลและประดับ",
    kinds: ["bai_sri", "naga", "swan", "lucky_cat", "coins", "heart", "flag"],
  },
];

export const LIGHT_KINDS: ReadonlySet<KrathongKind> = new Set<KrathongKind>([
  "candle",
  "lent_candle",
  "victory_candle",
  "lotus_candle",
  "rose_candle",
  "coconut_candle",
  "pang_pratheep",
  "khom_loi",
]);

/** Items with a flame/ember/lantern glow: they start unlit in the builder and are lit in the candle step. */
export const isFireKind = (kind: KrathongKind) => LIGHT_KINDS.has(kind) || kind === "incense";

export const MAX_ITEMS = 24;
export const MAX_RADIUS = 0.78; // items stay inside the leaf ring (base radius is ~0.9)
export const MIN_SCALE = 0.6;
export const MAX_SCALE = 2.5;

export interface KrathongItem {
  kind: KrathongKind;
  x: number;
  z: number;
  rotY: number;
  scale: number;
  color?: string;
}

export interface KrathongPayload {
  v: 1;
  base: KrathongBase;
  items: KrathongItem[];
  showWish: boolean;
}

export const BASE_LABEL: Record<KrathongBase, string> = {
  banana: "ใบตองพับแหลม",
  lotus: "กลีบบัวชมพู",
  bread: "ขนมปังกลม",
  cake: "เค้กใบเตย",
  cup: "กลีบบัวขาว",
  wax: "เทียนบัวขาว",
  coconut: "กะลามะพร้าว",
  ice: "น้ำแข็ง",
  pang_pratheep: "ผางประทีป",
  lotus_candle: "เทียนดอกบัว",
};

export const KIND_LABEL: Record<KrathongKind, string> = {
  marigold: "ดาวเรือง",
  rose: "กุหลาบ",
  lotus: "ดอกบัว",
  orchid: "กล้วยไม้",
  jasmine: "ดอกมะลิ",
  crown_flower: "ดอกรัก",
  globe_amaranth: "บานไม่รู้โรย",
  pandan_knot: "ใบเตยพับดอก",
  candle: "เทียน",
  incense: "ธูป",
  lent_candle: "เทียนพรรษา",
  victory_candle: "เทียนชัย",
  lotus_candle: "เทียนดอกบัว",
  rose_candle: "เทียนกุหลาบ",
  coconut_candle: "เทียนกะลา",
  pang_pratheep: "ผางประทีป",
  khom_loi: "โคมไฟ",
  bai_sri: "บายศรี",
  naga: "พญานาค",
  swan: "หงส์",
  lucky_cat: "แมวกวัก",
  coins: "เหรียญมงคล",
  heart: "หัวใจ",
  flag: "ธงทอง",
};

// Colour choices per kind. The first entry is the default. Whitelisted: anything else is dropped.
export const KIND_COLORS: Partial<Record<KrathongKind, readonly string[]>> = {
  marigold: ["#f5a31a", "#ffd02e", "#ff7a1a"],
  rose: ["#d6245a", "#ff7ea8", "#f3e9e2"],
  lotus: ["#f7b6d2", "#ffffff", "#c9a0f0"],
  orchid: ["#a35bd6", "#f08ad0", "#ffffff"],
  flag: ["#e8b923", "#e0452b", "#2747c9"],
};

const ALLOWED_COLORS = new Set(Object.values(KIND_COLORS).flat());
const KIND_SET = new Set<string>(KRATHONG_KINDS);
const BASE_SET = new Set<string>(KRATHONG_BASES);

export function defaultColor(kind: KrathongKind): string | undefined {
  return KIND_COLORS[kind]?.[0];
}

export function spiralSpot(n: number) {
  const a = n * 2.4;
  const r = Math.min(0.6, 0.12 + 0.07 * n);
  return { x: Math.cos(a) * r, z: Math.sin(a) * r };
}

/** Picker thumbnail (public/krathong/thumbs/<prefix>-<key>.webp); one exists for every offered base and kind. */
export function thumbUrl(prefix: "base" | "kind", key: KrathongBase | KrathongKind) {
  return `/krathong/thumbs/${prefix}-${key}.webp`;
}

export function clampItem(item: KrathongItem): KrathongItem {
  let { x, z } = item;
  const r = Math.hypot(x, z);
  if (r > MAX_RADIUS) {
    x = (x / r) * MAX_RADIUS;
    z = (z / r) * MAX_RADIUS;
  }
  const rotY = ((((item.rotY + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI;
  const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, item.scale));
  const out: KrathongItem = { kind: item.kind, x: round(x), z: round(z), rotY: round(rotY), scale: round(scale) };
  if (item.color) out.color = item.color;
  return out;
}

function round(n: number) {
  return Math.round(n * 1000) / 1000;
}

function num(v: unknown, fallback: number): number {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

/** Whitelist + clamp. Returns null if the value is not a usable krathong payload. */
export function parseKrathongPayload(raw: unknown): KrathongPayload | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const rec = raw as Record<string, unknown>;
  if (rec.v !== 1 || typeof rec.base !== "string" || !BASE_SET.has(rec.base) || !Array.isArray(rec.items)) {
    return null;
  }
  const items: KrathongItem[] = [];
  for (const entry of rec.items) {
    if (items.length >= MAX_ITEMS) break;
    if (!entry || typeof entry !== "object") continue;
    const e = entry as Record<string, unknown>;
    if (typeof e.kind !== "string" || !KIND_SET.has(e.kind)) continue;
    const kind = e.kind as KrathongKind;
    const item: KrathongItem = {
      kind,
      x: num(e.x, 0),
      z: num(e.z, 0),
      rotY: num(e.rotY, 0),
      scale: num(e.scale, 1),
    };
    if (typeof e.color === "string" && ALLOWED_COLORS.has(e.color) && KIND_COLORS[kind]?.includes(e.color)) {
      item.color = e.color;
    }
    items.push(clampItem(item));
  }
  return { v: 1, base: rec.base as KrathongBase, items, showWish: rec.showWish === true };
}

/** Plain-text description for screen readers and share previews. */
export function describeKrathong(payload: KrathongPayload): string {
  const counts = new Map<KrathongKind, number>();
  for (const item of payload.items) counts.set(item.kind, (counts.get(item.kind) ?? 0) + 1);
  const parts = [...counts].map(([kind, n]) => `${KIND_LABEL[kind]} ${n}`);
  const base = `กระทงฐาน${BASE_LABEL[payload.base]}`;
  return parts.length ? `${base} ประดับด้วย ${parts.join(", ")}` : `${base} ยังไม่มีของตกแต่ง`;
}

/** A river entry as shown to everyone. Never carries a slug. */
export interface RiverEntry {
  payload: KrathongPayload;
  name: string;
  wish: string;
}

/** Deterministic decorative krathongs used when the shared river has too few real ones. */
export function decorativeKrathongs(count: number, seed = 7): RiverEntry[] {
  let s = seed;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const riverCandles: KrathongKind[] = ["candle", "lotus_candle", "rose_candle", "pang_pratheep", "coconut_candle"];
  const out: RiverEntry[] = [];
  for (let i = 0; i < count; i++) {
    const items: KrathongItem[] = [];
    const n = 5 + Math.floor(rnd() * 6);
    for (let j = 0; j < n; j++) {
      const kind = KRATHONG_KINDS[Math.floor(rnd() * 8)]; // flowers only
      const colors = KIND_COLORS[kind];
      const a = rnd() * Math.PI * 2;
      const r = Math.sqrt(rnd()) * 0.6;
      items.push(
        clampItem({ kind, x: Math.cos(a) * r, z: Math.sin(a) * r, rotY: rnd() * 6, scale: 1.0 + rnd() * 0.5, color: colors?.[Math.floor(rnd() * colors.length)] })
      );
    }
    const cKind = riverCandles[i % riverCandles.length];
    items.push({ kind: cKind, x: 0, z: 0, rotY: 0, scale: 1.1 });
    out.push({ payload: { v: 1, base: PICKER_BASES[i % PICKER_BASES.length], items, showWish: false }, name: "", wish: "" });
  }
  return out;
}
