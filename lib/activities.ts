import flowers from "@/content/activities/flowers.json";
import wrappers from "@/content/activities/wrappers.json";
import cakes from "@/content/activities/cakes.json";
import toys from "@/content/activities/toys.json";
import booths from "@/content/activities/booths.json";
import stickerGroups from "@/content/activities/stickerGroups.json";
import { COUPLE_QUESTIONS } from "@/content/activities/couple";
import { parseCakeDesign, type CakeDesign } from "@/lib/cake-design";

export const ACTIVITY_TYPES = ["cake", "bouquet", "crochet", "booth", "ask", "tarot", "couple-cards", "xmas"] as const;
export type ActivityType = typeof ACTIVITY_TYPES[number];
export const isActivityType = (value: string): value is ActivityType => (ACTIVITY_TYPES as readonly string[]).includes(value);
export const PALETTE = ["#f2c94c", "#f2a7b8", "#d9434f", "#fffbf2", "#b9a3e3", "#8ec5e8", "#6e9b4e", "#6b4226", "#2a2826", "#b07a4f"] as const;
export interface Stem { flower: string; x: number; z: number; rotation: number; scale: number }
export const GLOBE_SCENES = ["cabin", "forest", "snowman", "couple"] as const;
export const GLOBE_PAPERS = ["tartan", "snowflake", "kraft", "pine"] as const;
export const GLOBE_BOWS = ["satin", "twine"] as const;
export interface Globe { scene: typeof GLOBE_SCENES[number]; base: string; snow: "white" | "gold"; text?: string; wrap: { paper: typeof GLOBE_PAPERS[number]; ribbon: string; bow: typeof GLOBE_BOWS[number] } }
export const DEFAULT_GLOBE: Globe = { scene: "cabin", base: "#8a2b2b", snow: "white", wrap: { paper: "tartan", ribbon: "#d9434f", bow: "satin" } };
export interface ActivityPayload {
  version: 1;
  recipient: string;
  model?: string;
  color?: string;
  wrapper?: string;
  stems?: Stem[];
  drawing?: string;
  photos?: string[];
  booth?: string;
  filter?: "none" | "mono" | "warm";
  stickers?: { group: string; index: number; x: number; y: number }[];
  theme?: "pink" | "blue" | "green";
  image?: string;
  yesLabel?: string;
  noLabel?: string;
  question?: string;
  cards?: number[];
  questionIds?: string[];
  cake?: CakeDesign;
  cakePhoto?: { image: string; shape: "round" | "square" | "heart"; size: number; border: boolean; mode?: "print" | "cream"; cropX?: number; cropY?: number; zoom?: number };
  bouquet?: { size: "small" | "medium" | "large"; spread: number; ribbon: string; inner: string; pattern: "plain" | "polka"; background: string; tag: string; headline: string; garland?: { flowers: number; color: string; tassel: string }; toy?: { id: string; x: number; z: number; scale: number } };
  mode?: "tree" | "booth" | "globe";
  globe?: Globe;
  keepsake?: { photo?: string; voice?: string; musicId?: string; musicStart?: number; unlockAt?: string; box?: { color: string; ribbon: string } };
}
const object = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === "object" && !Array.isArray(v);
const text = (v: unknown, max: number) => typeof v === "string" && v.length <= max ? v.trim() : null;
const hex = (v: unknown): v is string => typeof v === "string" && /^#[\da-f]{6}$/i.test(v);
const number = (v: unknown, min: number, max: number): v is number => typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
const photo = (v: unknown): v is string => typeof v === "string" && v.length <= 120_000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(v);

export function encodeDrawing(pixels: readonly (number | null)[]): string {
  const runs: string[] = []; let last = -1, count = 0;
  for (const value of pixels) { const index = value === null ? 0 : Math.max(0, PALETTE.findIndex(c => parseInt(c.slice(1), 16) === value)) + 1; if (index === last) count++; else { if (count) runs.push(`${last.toString(36)}:${count.toString(36)}`); last = index; count = 1; } }
  if (count) runs.push(`${last.toString(36)}:${count.toString(36)}`);
  return runs.join(",");
}
export function decodeDrawing(raw: unknown): (number | null)[] | null {
  if (typeof raw !== "string" || raw.length > 8500) return null;
  const out: (number | null)[] = [];
  for (const run of raw.split(",")) { if (!/^[0-9a-z]:[0-9a-z]{1,3}$/.test(run)) return null; const [a, b] = run.split(":").map(s => parseInt(s, 36)); if (a > PALETTE.length || b < 1 || out.length + b > 1681) return null; out.push(...Array<number | null>(b).fill(a ? parseInt(PALETTE[a - 1].slice(1), 16) : null)); }
  return out.length === 1681 && out.some(x => x !== null) ? out : null;
}
export function parseActivityPayload(type: ActivityType, raw: unknown): ActivityPayload | null {
  if (!object(raw) || raw.version !== 1) return null;
  const recipient = text(raw.recipient, 60); if (recipient === null) return null;
  const base: ActivityPayload = { version: 1, recipient };
  if (type === "cake" || type === "crochet") {
    const options = type === "cake" ? cakes : toys;
    if (typeof raw.model !== "string" || !options.some(x => x.id === raw.model)) return null;
    base.model = raw.model;
    if (type === "cake" && raw.cake !== undefined) { const design = parseCakeDesign(raw.cake); if (!design) return null; base.cake = design; }
    if (type === "cake" && raw.cakePhoto !== undefined) {
      const p = raw.cakePhoto;
      if (!object(p) || !photo(p.image) || !["round", "square", "heart"].includes(String(p.shape)) || !number(p.size, .4, .9) || typeof p.border !== "boolean") return null;
      if (p.mode !== undefined && p.mode !== "print" && p.mode !== "cream") return null;
      base.cakePhoto = { image: p.image, shape: p.shape as "round" | "square" | "heart", size: p.size, border: p.border, ...(p.mode ? { mode: p.mode as "print" | "cream" } : {}) };
      for (const key of ["cropX", "cropY", "zoom"] as const) if (p[key] !== undefined) { if (!number(p[key], key === "zoom" ? 1 : 0, key === "zoom" ? 4 : 1)) return null; base.cakePhoto[key] = p[key]; }
    }
    if (raw.color !== undefined) { if (!hex(raw.color)) return null; base.color = raw.color; }
    if (type === "crochet" && raw.drawing !== undefined) { if (!decodeDrawing(raw.drawing)) return null; base.drawing = raw.drawing as string; }
  } else if (type === "bouquet") {
    if (typeof raw.wrapper !== "string" || !wrappers.some(x => x.id === raw.wrapper) || !Array.isArray(raw.stems) || raw.stems.length < 1 || raw.stems.length > 24 || !hex(raw.color)) return null;
    const stems: Stem[] = [];
    for (const s of raw.stems) { if (!object(s) || typeof s.flower !== "string" || !flowers.some(f => f.id === s.flower) || !number(s.x, -1, 1) || !number(s.z, -1, 1) || !number(s.rotation, -Math.PI * 2, Math.PI * 2) || !number(s.scale, .5, 1.5)) return null; stems.push({ flower: s.flower, x: s.x, z: s.z, rotation: s.rotation, scale: s.scale }); }
    Object.assign(base, { wrapper: raw.wrapper, color: raw.color, stems });
    if (raw.bouquet !== undefined) {
      const b = raw.bouquet;
      if (!object(b) || !["small", "medium", "large"].includes(String(b.size)) || !number(b.spread, .6, 1.8) || !hex(b.ribbon) || !hex(b.inner) || !hex(b.background) || !["plain", "polka"].includes(String(b.pattern)) || text(b.tag, 60) === null || text(b.headline, 80) === null) return null;
      base.bouquet = { size: b.size as "small" | "medium" | "large", spread: b.spread, ribbon: b.ribbon, inner: b.inner, background: b.background, pattern: b.pattern as "plain" | "polka", tag: b.tag as string, headline: b.headline as string };
      if (b.garland !== undefined) { const g = b.garland; if (!object(g) || !number(g.flowers, 16, 80) || !Number.isInteger(g.flowers) || !hex(g.color) || !hex(g.tassel)) return null; base.bouquet.garland = { flowers: g.flowers, color: g.color, tassel: g.tassel }; }
      if (b.toy !== undefined) { const toy = b.toy; if (!object(toy) || typeof toy.id !== "string" || !toys.some(t => t.id === toy.id) || !number(toy.x, -1, 1) || !number(toy.z, -1, 1) || !number(toy.scale, .5, 1.5)) return null; base.bouquet.toy = { id: toy.id, x: toy.x, z: toy.z, scale: toy.scale }; }
      const limit = raw.wrapper === "cone" ? 6 : b.size === "small" ? 10 : b.size === "medium" ? 16 : 20;
      if (stems.length > limit) return null;
    }
  } else if (type === "booth") {
    if (typeof raw.booth !== "string" || !booths.some(b => b.id === raw.booth) || !Array.isArray(raw.photos) || raw.photos.length !== 4 || !raw.photos.every(photo) || !["none", "mono", "warm"].includes(String(raw.filter)) || !hex(raw.color) || !Array.isArray(raw.stickers) || raw.stickers.length > 12) return null;
    const stickers: NonNullable<ActivityPayload["stickers"]> = [];
    for (const s of raw.stickers) { if (!object(s) || typeof s.group !== "string" || !stickerGroups.some(g => g.k === s.group) || !Number.isInteger(s.index) || !number(s.index, 1, 12) || !number(s.x, 0, 1) || !number(s.y, 0, 1)) return null; stickers.push({ group: s.group, index: s.index, x: s.x, y: s.y }); }
    Object.assign(base, { booth: raw.booth, photos: raw.photos, filter: raw.filter, color: raw.color, stickers });
  } else if (type === "ask") {
    if (!["pink", "blue", "green"].includes(String(raw.theme))) return null;
    const yes = text(raw.yesLabel, 40), no = text(raw.noLabel, 40); if (!yes || !no) return null;
    if (raw.image !== undefined && !photo(raw.image)) return null;
    Object.assign(base, { theme: raw.theme, yesLabel: yes, noLabel: no, ...(raw.image ? { image: raw.image } : {}) });
  } else if (type === "tarot") {
    const question = text(raw.question, 160); if (!question || !Array.isArray(raw.cards) || raw.cards.length !== 3 || new Set(raw.cards).size !== 3 || !raw.cards.every(c => Number.isInteger(c) && number(c, 0, 21))) return null;
    Object.assign(base, { question, cards: raw.cards });
  } else if (type === "xmas") {
    // tree and booth modes are rejected until their tickets land
    if (raw.mode !== "globe" || Object.keys(raw).some(k => !["version", "recipient", "mode", "globe"].includes(k))) return null;
    const g = raw.globe;
    if (!object(g) || !(GLOBE_SCENES as readonly unknown[]).includes(g.scene) || !hex(g.base) || (g.snow !== "white" && g.snow !== "gold") || !object(g.wrap)) return null;
    const w = g.wrap;
    if (!(GLOBE_PAPERS as readonly unknown[]).includes(w.paper) || !hex(w.ribbon) || !(GLOBE_BOWS as readonly unknown[]).includes(w.bow)) return null;
    const note = g.text === undefined ? undefined : text(g.text, 40); if (note === null) return null;
    base.mode = "globe";
    base.globe = { scene: g.scene as Globe["scene"], base: g.base, snow: g.snow, ...(note ? { text: note } : {}), wrap: { paper: w.paper as Globe["wrap"]["paper"], ribbon: w.ribbon, bow: w.bow as Globe["wrap"]["bow"] } };
  } else {
    if (!Array.isArray(raw.questionIds) || raw.questionIds.length < 1 || raw.questionIds.length > 8 || new Set(raw.questionIds).size !== raw.questionIds.length || !raw.questionIds.every(id => typeof id === "string" && COUPLE_QUESTIONS.some(q => q.id === id))) return null;
    base.questionIds = raw.questionIds;
  }
  if ((type === "cake" || type === "bouquet") && raw.keepsake !== undefined) {
    const k = raw.keepsake;
    if (!object(k)) return null;
    const keepsake: NonNullable<ActivityPayload["keepsake"]> = {};
    if (k.photo !== undefined) { if (!photo(k.photo)) return null; keepsake.photo = k.photo; }
    if (k.voice !== undefined) { if (typeof k.voice !== "string" || k.voice.length > 240000 || !/^data:audio\/(?:webm|ogg|mp4);base64,[A-Za-z0-9+/]+={0,2}$/.test(k.voice)) return null; keepsake.voice = k.voice; }
    if (k.musicId !== undefined) { if (typeof k.musicId !== "string" || !/^[\w-]{11}$/.test(k.musicId) || !number(k.musicStart, 0, 86400) || !Number.isInteger(k.musicStart)) return null; keepsake.musicId = k.musicId; keepsake.musicStart = k.musicStart; }
    if (k.unlockAt !== undefined) { if (typeof k.unlockAt !== "string" || k.unlockAt.length > 30 || !Number.isFinite(Date.parse(k.unlockAt))) return null; keepsake.unlockAt = new Date(k.unlockAt).toISOString(); }
    if (k.box !== undefined) { if (!object(k.box) || !hex(k.box.color) || !hex(k.box.ribbon)) return null; keepsake.box = { color: k.box.color, ribbon: k.box.ribbon }; }
    base.keepsake = keepsake;
  }
  return base;
}
export function initialActivity(type: ActivityType): ActivityPayload {
  const base: ActivityPayload = { version: 1, recipient: "" };
  if (type === "cake") return { ...base, model: cakes[0].id };
  if (type === "crochet") return { ...base, model: toys[0].id };
  if (type === "bouquet") return { ...base, wrapper: wrappers[0].id, color: "#f4efe9", stems: [0, 13, 1, 13, 0].map((n, i) => ({ flower: flowers[n].id, x: Math.cos(i * 2.4) * .3, z: Math.sin(i * 2.4) * .22, rotation: i * .5, scale: 1 })) };
  if (type === "booth") return { ...base, booth: "3", filter: "none", color: "#fbd9e8", photos: [], stickers: [] };
  if (type === "xmas") return base;
  if (type === "ask") return { ...base, theme: "pink", yesLabel: "ไปด้วยกัน", noLabel: "ไว้คราวหน้านะ" };
  if (type === "tarot") return { ...base, question: "ความรักช่วงนี้มีอะไรอยากบอกเรา", cards: [] };
  return { ...base, questionIds: COUPLE_QUESTIONS.map(q => q.id) };
}
