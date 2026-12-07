export const ACTIVITY_TYPES = ["xmas"] as const;
export type ActivityType = typeof ACTIVITY_TYPES[number];
export const isActivityType = (value: string): value is ActivityType => (ACTIVITY_TYPES as readonly string[]).includes(value);
export const PALETTE = ["#f2c94c", "#f2a7b8", "#d9434f", "#fffbf2", "#b9a3e3", "#8ec5e8", "#6e9b4e", "#6b4226", "#2a2826", "#b07a4f"] as const;
export const GLOBE_SCENES = ["cabin", "forest", "snowman", "couple"] as const;
export const GLOBE_PAPERS = ["tartan", "snowflake", "kraft", "pine"] as const;
export const GLOBE_BOWS = ["satin", "twine"] as const;
export interface Globe { scene: typeof GLOBE_SCENES[number]; base: string; snow: "white" | "gold"; text?: string; wrap: { paper: typeof GLOBE_PAPERS[number]; ribbon: string; bow: typeof GLOBE_BOWS[number] } }
export const DEFAULT_GLOBE: Globe = { scene: "cabin", base: "#8a2b2b", snow: "white", wrap: { paper: "tartan", ribbon: "#d9434f", bow: "satin" } };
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
}
const object = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === "object" && !Array.isArray(v);
const text = (v: unknown, max: number) => typeof v === "string" && v.length <= max ? v.trim() : null;
const hex = (v: unknown): v is string => typeof v === "string" && /^#[\da-f]{6}$/i.test(v);

export function parseActivityPayload(type: ActivityType, raw: unknown): ActivityPayload | null {
  if (!object(raw) || raw.version !== 1) return null;
  const recipient = text(raw.recipient, 60); if (recipient === null) return null;
  const base: ActivityPayload = { version: 1, recipient };
  if (type === "xmas") {
    // tree and booth modes are rejected until their tickets land
    if (raw.mode !== "globe" || Object.keys(raw).some(k => !["version", "recipient", "mode", "globe"].includes(k))) return null;
    const g = raw.globe;
    if (!object(g) || !(GLOBE_SCENES as readonly unknown[]).includes(g.scene) || !hex(g.base) || (g.snow !== "white" && g.snow !== "gold") || !object(g.wrap)) return null;
    const w = g.wrap;
    if (!(GLOBE_PAPERS as readonly unknown[]).includes(w.paper) || !hex(w.ribbon) || !(GLOBE_BOWS as readonly unknown[]).includes(w.bow)) return null;
    const note = g.text === undefined ? undefined : text(g.text, 40); if (note === null) return null;
    base.mode = "globe";
    base.globe = { scene: g.scene as Globe["scene"], base: g.base, snow: g.snow, ...(note ? { text: note } : {}), wrap: { paper: w.paper as Globe["wrap"]["paper"], ribbon: w.ribbon, bow: w.bow as Globe["wrap"]["bow"] } };
  } else return null;
  return base;
}
export function initialActivity(): ActivityPayload {
  return { version: 1, recipient: "" };
}
