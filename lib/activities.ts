import xmasFrames from "@/content/activities/xmas-frames.json";
import stickerGroups from "@/content/activities/stickerGroups.json";
export const STICKER_GROUP_SIZE = 12;
const STICKER_GROUP_KEYS = new Set(stickerGroups.map(g => g.k));
export const XMAS_STICKER_LABELS = [
  "หมวกซานต้า",
  "เขากวางเรนเดียร์",
  "จมูกแดง",
  "ลูกกวาดไม้เท้า",
  "ขนมปังขิง",
  "ตุ๊กตาหิมะ",
  "กล่องของขวัญ",
  "มิสเซิลโท",
  "กระดิ่ง",
  "ดาวทอง",
  "ถุงมือ",
  "โกโก้ร้อน",
] as const;
export const stickerUrl = (group: string, index: number) =>
  group === "xmas"
    ? `/scrapbook/xmas/booth/sticker-${String(index).padStart(2, "0")}.png`
    : `/gift-assets/photobooth/assets/images/booth-props/${group}${String(index).padStart(2, "0")}.webp`;
export const stickerLabel = (group: string, index: number) => {
  if (group === "xmas") return XMAS_STICKER_LABELS[index - 1] ?? `สติกเกอร์ ${index}`;
  const g = stickerGroups.find(item => item.k === group);
  return `${g?.th ?? group} ${index}`;
};
export const ACTIVITY_TYPES = ["xmas"] as const;
export type ActivityType = typeof ACTIVITY_TYPES[number];
export const isActivityType = (value: string): value is ActivityType => (ACTIVITY_TYPES as readonly string[]).includes(value);
export const PALETTE = ["#f2c94c", "#f2a7b8", "#d9434f", "#fffbf2", "#b9a3e3", "#8ec5e8", "#6e9b4e", "#6b4226", "#2a2826", "#b07a4f"] as const;
export const GLOBE_FALLS = [{ id: "snow", label: "หิมะ" }, { id: "glitter", label: "กลิตเตอร์" }, { id: "hearts", label: "หัวใจ" }] as const;
export const GLOBE_BASES = [
  { id: "berry", label: "เบอร์รี", color: "#7a1524" },
  { id: "ink", label: "ม่วงน้ำเงิน", color: "#2e2b45" },
  { id: "linen", label: "ลินิน", color: "#e5d6c2" },
  { id: "mint", label: "มินต์", color: "#d8e7e4" },
  { id: "pink", label: "ชมพู", color: "#f2c6e3" },
] as const;
export const GLOBE_PRESENT_COUNT = 8, GLOBE_PRESENT_MAX = 60, GLOBE_NOTE_MAX = 40;
export type GlobeFallId = typeof GLOBE_FALLS[number]["id"];
export type GlobeBaseId = typeof GLOBE_BASES[number]["id"];
/** `presents[i]` is the secret in present i (scene order, Gift_1 ... Gift_7); blank = that box only hops. At least one is non-blank. `text` is the line written on the snow. */
export interface Globe { fall: GlobeFallId; base: GlobeBaseId; text?: string; presents: string[] }
export const DEFAULT_GLOBE: Globe = { fall: "snow", base: "berry", text: "เปิดกล่องของขวัญดูสิ", presents: Array.from({ length: GLOBE_PRESENT_COUNT }, () => "") };
export const TREE_BAUBLE_COLORS = [
  { id: "red", label: "แดง", main: "#e8412c", rim: "#7d1408" },
  { id: "blue", label: "น้ำเงิน", main: "#2d5bff", rim: "#0f236e" },
  { id: "gold", label: "ทอง", main: "#f5c451", rim: "#8c5a08" },
  { id: "mint", label: "มินต์", main: "#3fd18a", rim: "#0d5a32" },
  { id: "pink", label: "ชมพู", main: "#ff8fc8", rim: "#9c2a63" },
  { id: "berry", label: "เบอร์รี", main: "#b3122e", rim: "#4a0410" },
  { id: "cream", label: "ครีม", main: "#f6efe2", rim: "#a89a80" },
  { id: "sky", label: "ฟ้า", main: "#8fd0ff", rim: "#1d5c94" },
  { id: "orange", label: "ส้ม", main: "#ff6a1f", rim: "#8a2a00" },
  { id: "lilac", label: "ไลแลค", main: "#c8b6ff", rim: "#4d2fa0" },
  { id: "green", label: "เขียว", main: "#2f8f4e", rim: "#0b3d1e" },
  { id: "silver", label: "เงิน", main: "#ffffff", rim: "#9aa7b4" },
] as const;
export const treeBaubleS = (i: number, n: number) => (n === 1 ? 0.5 : 0.14 + (0.72 * i) / (n - 1));
export const treeBaubleAngle = (i: number, n: number) => treeBaubleS(i, n) * 3.1 * Math.PI * 2;
export function facingBaubleIndex(n: number, rot: number): number {
  let bestIdx = 0, bestSin = -Infinity;
  for (let i = 0; i < n; i++) {
    const s = Math.sin(treeBaubleAngle(i, n) + rot);
    if (s > bestSin) { bestSin = s; bestIdx = i; }
  }
  return bestIdx;
}
export type TreeBaubleColorId = typeof TREE_BAUBLE_COLORS[number]["id"];
export interface TreeBauble { color: TreeBaubleColorId; text: string }
export interface Tree { baubles: TreeBauble[]; presents: string[] }
export const DEFAULT_TREE: Tree = {
  baubles: [
    { color: "red", text: "ขอให้คริสต์มาสนี้อบอุ่นหัวใจ" },
    { color: "gold", text: "ขอบคุณที่อยู่ด้วยกันมาทั้งปีนะ" },
    { color: "green", text: "ขอให้มีรอยยิ้มในทุก ๆ วัน" },
  ],
  presents: [],
};
export interface XmasBooth { frame: string; photos: string[]; filter: "none" | "mono" | "warm"; stickers: { group: string; index: number; x: number; y: number }[] }
export const DEFAULT_BOOTH: XmasBooth = { frame: xmasFrames[0].id, photos: [], filter: "none", stickers: [] };
export interface ActivityPayload {
  version: 1;
  recipient: string;
  color?: string;
  photos?: string[];
  booth?: string;
  filter?: "none" | "mono" | "warm";
  stickers?: { group: string; index: number; x: number; y: number }[];
  mode?: "tree" | "booth" | "globe";
  globe?: Globe;
  tree?: Tree;
  xmasBooth?: XmasBooth;
}
const object = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === "object" && !Array.isArray(v);
const text = (v: unknown, max: number) => typeof v === "string" && v.length <= max ? v.trim() : null;
const photo = (v: unknown): v is string => typeof v === "string" && v.length <= 120_000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(v);

export function parseActivityPayload(type: ActivityType, raw: unknown): ActivityPayload | null {
  if (!object(raw) || raw.version !== 1) return null;
  const recipient = text(raw.recipient, 60); if (recipient === null) return null;
  const base: ActivityPayload = { version: 1, recipient };
  if (type === "xmas") {
    if (raw.mode === "globe") {
      if (Object.keys(raw).some(k => !["version", "recipient", "mode", "globe"].includes(k))) return null;
      const g = raw.globe;
      if (!object(g) || Object.keys(g).some(k => !["fall", "base", "text", "presents"].includes(k))) return null;
      if (!GLOBE_FALLS.some(f => f.id === g.fall) || !GLOBE_BASES.some(c => c.id === g.base)) return null;
      const note = g.text === undefined ? undefined : text(g.text, GLOBE_NOTE_MAX); if (note === null) return null;
      if (!Array.isArray(g.presents) || g.presents.length !== GLOBE_PRESENT_COUNT) return null;
      const presents: string[] = [];
      for (const p of g.presents) { const msg = text(p, GLOBE_PRESENT_MAX); if (msg === null) return null; presents.push(msg); }
      if (!presents.some(Boolean)) return null;
      base.mode = "globe";
      base.globe = { fall: g.fall as GlobeFallId, base: g.base as GlobeBaseId, ...(note ? { text: note } : {}), presents };
    } else if (raw.mode === "tree") {
      if (Object.keys(raw).some(k => !["version", "recipient", "mode", "tree"].includes(k))) return null;
      const t = raw.tree;
      if (!object(t) || !Array.isArray(t.baubles) || t.baubles.length < 1 || t.baubles.length > 14 || !Array.isArray(t.presents) || t.presents.length > 3 || !t.presents.every(photo)) return null;
      const baubles: TreeBauble[] = [];
      for (const b of t.baubles) {
        if (!object(b) || !TREE_BAUBLE_COLORS.some(c => c.id === b.color)) return null;
        const msg = text(b.text, 80); if (!msg) return null;
        baubles.push({ color: b.color as TreeBaubleColorId, text: msg });
      }
      base.mode = "tree";
      base.tree = { baubles, presents: [...t.presents] };
    } else if (raw.mode === "booth") {
      if (Object.keys(raw).some(k => !["version", "recipient", "mode", "xmasBooth"].includes(k))) return null;
      const b = raw.xmasBooth;
      if (!object(b) || !xmasFrames.some(f => f.id === b.frame) || !Array.isArray(b.photos) || b.photos.length !== 4 || !b.photos.every(photo)) return null;
      if (b.filter !== "none" && b.filter !== "mono" && b.filter !== "warm") return null;
      if (!Array.isArray(b.stickers) || b.stickers.length > 12) return null;
      const stickers: XmasBooth["stickers"] = [];
      for (const s of b.stickers) {
        if (!object(s) || typeof s.group !== "string" || !STICKER_GROUP_KEYS.has(s.group) || !Number.isInteger(s.index) || (s.index as number) < 1 || (s.index as number) > STICKER_GROUP_SIZE) return null;
        if (typeof s.x !== "number" || typeof s.y !== "number" || !(s.x >= 0 && s.x <= 1) || !(s.y >= 0 && s.y <= 1)) return null;
        stickers.push({ group: s.group, index: s.index as number, x: s.x, y: s.y });
      }
      base.mode = "booth";
      base.xmasBooth = { frame: b.frame as string, photos: [...b.photos], filter: b.filter, stickers };
    } else return null;
  } else return null;
  return base;
}
export function initialActivity(): ActivityPayload {
  return { version: 1, recipient: "" };
}
