import { cacheLife, cacheTag } from "next/cache";
import {
  getDeeptalkCategory,
  type DeeptalkCategoryId,
} from "@/content/deeptalk";
import { getFeatureByType, type FeatureType } from "@/lib/features";
import { parseKrathongPayload, type KrathongPayload, type RiverEntry } from "@/lib/krathong";
import { createSupabaseServerClient } from "@/lib/supabase";
import { isActivityType, parseActivityPayload, type ActivityType, type ActivityPayload } from "@/lib/activities";

export interface DeeptalkPayload {
  category: DeeptalkCategoryId;
  questionIds: string[];
}

export interface GiftBase {
  id: string;
  slug: string;
  type: FeatureType;
  title: string;
  message: string;
  sender_name: string;
  created_at: string;
}

export interface DeeptalkGift extends GiftBase {
  type: "deeptalk";
  payload: DeeptalkPayload;
}

export interface KrathongGift extends GiftBase {
  type: "krathong";
  payload: KrathongPayload;
}

export interface ActivityGift extends GiftBase {
  type: ActivityType;
  payload: ActivityPayload;
}
export type Gift = DeeptalkGift | KrathongGift | ActivityGift;

interface GiftRow {
  id: string;
  slug: string;
  type: string;
  payload: unknown;
  title: string | null;
  message: string | null;
  sender_name: string | null;
  created_at: string;
  opened_at: string | null;
}

const SLUG_PATTERN = /^[a-zA-Z0-9_-]{3,64}$/;

export function isValidGiftSlug(slug: string): boolean {
  return SLUG_PATTERN.test(slug);
}

export type GiftCounts = Partial<Record<FeatureType, number>>;

function parseDeeptalkPayload(raw: unknown): DeeptalkPayload | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return null;
  }

  const record = raw as Record<string, unknown>;
  if (typeof record.category !== "string" || !Array.isArray(record.questionIds)) {
    return null;
  }

  const category = getDeeptalkCategory(record.category);
  if (!category) {
    return null;
  }

  const questionIds = record.questionIds.filter(
    (item): item is string => typeof item === "string"
  );

  return {
    category: category.id,
    questionIds,
  };
}

function mapGiftRow(row: GiftRow): Gift | null {
  if (isActivityType(row.type)) {
    const payload = parseActivityPayload(row.type, row.payload);
    if (!payload) return null;
    return { id: row.id, slug: row.slug, type: row.type, title: row.title ?? "", message: row.message ?? "", sender_name: row.sender_name ?? "", created_at: row.created_at, payload };
  }
  if (row.type === "krathong") {
    const payload = parseKrathongPayload(row.payload);
    if (!payload) {
      return null;
    }
    return {
      id: row.id,
      slug: row.slug,
      type: "krathong",
      title: row.title ?? "",
      message: row.message ?? "",
      sender_name: row.sender_name ?? "",
      created_at: row.created_at,
      payload,
    };
  }

  if (row.type !== "deeptalk") {
    return null;
  }

  const payload = parseDeeptalkPayload(row.payload);
  if (!payload) {
    return null;
  }

  return {
    id: row.id,
    slug: row.slug,
    type: "deeptalk",
    title: row.title ?? "",
    message: row.message ?? "",
    sender_name: row.sender_name ?? "",
    created_at: row.created_at,
    payload,
  };
}

async function fetchCachedGift(slug: string): Promise<Gift | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("gifts", `gift:${slug}`);

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .rpc("get_gift", { p_slug: slug })
    .maybeSingle<GiftRow>();

  if (error) {
    throw new Error(`Failed to load gift: ${error.message}`);
  }

  if (!data) {
    return null;
  }

  return mapGiftRow(data);
}

export async function getGift(slug: string): Promise<Gift | null> {
  if (!isValidGiftSlug(slug)) {
    return null;
  }

  return fetchCachedGift(slug);
}

export async function getGiftCounts(): Promise<GiftCounts> {
  "use cache";
  cacheLife("minutes");
  cacheTag("gift-counts");

  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase.rpc("gift_counts");
    if (error || !Array.isArray(data)) {
      return {};
    }

    const counts: GiftCounts = {};
    for (const row of data as Array<{ type?: unknown; total?: unknown }>) {
      if (typeof row.type !== "string" || !getFeatureByType(row.type)) {
        continue;
      }
      const total = Number(row.total);
      if (Number.isFinite(total) && total > 0) {
        counts[row.type as FeatureType] = total;
      }
    }
    return counts;
  } catch {
    return {};
  }
}

/**
 * Recent krathongs for the shared river: display data only (never slugs). The wish comes back
 * only when its sender opted in. Returns [] if the RPC is missing or fails so the page still works.
 */
export async function getRecentKrathongs(): Promise<RiverEntry[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("krathong-river");

  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase.rpc("recent_krathongs", { p_limit: 24 });
    if (error || !Array.isArray(data)) {
      return [];
    }
    const out: RiverEntry[] = [];
    for (const row of data as Array<{ payload?: unknown; sender_name?: unknown; message?: unknown }>) {
      const payload = parseKrathongPayload(row.payload);
      if (!payload) continue;
      out.push({
        payload,
        name: typeof row.sender_name === "string" ? row.sender_name.slice(0, 60) : "",
        wish: payload.showWish && typeof row.message === "string" ? row.message.slice(0, 200) : "",
      });
    }
    return out;
  } catch {
    return [];
  }
}
