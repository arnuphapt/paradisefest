import type { DeeptalkCategoryId } from "@/content/deeptalk";
import type { FeatureType } from "@/lib/features";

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

export type Gift = DeeptalkGift;

export const SAMPLE_GIFTS: readonly Gift[] = [
  {
    id: "sample-1",
    slug: "demo-deeptalk-love",
    type: "deeptalk",
    title: "การ์ดคำถามสำหรับคืนวันหยุด",
    message:
      "อยากชวนมานั่งคุยกันช้าๆ โดยไม่ต้องรีบ เปิดทีละใบแล้วเล่าให้ฟังหน่อยนะ",
    sender_name: "ฟ้า",
    created_at: "2026-11-21T12:00:00.000Z",
    payload: {
      category: "love",
      questionIds: [
        "love-1",
        "love-2",
        "love-3",
        "love-4",
        "love-5",
        "love-6",
      ],
    },
  },
  {
    id: "sample-2",
    slug: "demo-deeptalk-friends",
    type: "deeptalk",
    title: "ชุดคำถามวงเพื่อนสนิท",
    message: "เจอกันคืนนี้ห้ามตอบสั้นๆ นะ เปิดการ์ดแล้วตอบให้ครบทุกใบเลย",
    sender_name: "นนท์",
    created_at: "2026-11-21T12:00:00.000Z",
    payload: {
      category: "friends",
      questionIds: [
        "friends-1",
        "friends-2",
        "friends-3",
        "friends-4",
        "friends-5",
      ],
    },
  },
];

export async function getGift(slug: string): Promise<Gift | null> {
  return SAMPLE_GIFTS.find((gift) => gift.slug === slug) ?? null;
}
