"use server";

import { updateTag } from "next/cache";
import { getDeeptalkCategory } from "@/content/deeptalk";
import { createSupabaseServerClient } from "@/lib/supabase";

export type CreateDeeptalkState =
  | { status: "idle" }
  | { status: "success"; slug: string; title: string }
  | { status: "error"; error: string };

const MAX_TITLE_LENGTH = 80;
const MAX_SENDER_NAME_LENGTH = 60;
const MAX_MESSAGE_LENGTH = 500;

export async function createDeeptalkGift(
  _prevState: CreateDeeptalkState,
  formData: FormData
): Promise<CreateDeeptalkState> {
  const categoryRaw = formData.get("category");
  if (typeof categoryRaw !== "string") {
    return { status: "error", error: "กรุณาเลือกหมวดคำถามให้ถูกต้อง" };
  }

  const category = getDeeptalkCategory(categoryRaw);
  if (!category) {
    return { status: "error", error: "ไม่พบหมวดคำถามที่เลือก" };
  }

  const rawQuestionIds = formData.getAll("questionIds");
  const questionIds: string[] = [];
  const seen = new Set<string>();
  const allowedIds = new Set(category.questions.map((q) => q.id));

  for (const item of rawQuestionIds) {
    if (typeof item !== "string" || !allowedIds.has(item)) {
      return { status: "error", error: "รายการคำถามที่เลือกไม่ถูกต้อง" };
    }
    if (!seen.has(item)) {
      seen.add(item);
      questionIds.push(item);
    }
  }

  if (questionIds.length === 0) {
    return {
      status: "error",
      error: "กรุณาเลือกการ์ดคำถามอย่างน้อย 1 ข้อ",
    };
  }

  const senderRaw = formData.get("sender_name");
  const senderName = typeof senderRaw === "string" ? senderRaw.trim() : "";
  if (!senderName) {
    return { status: "error", error: "กรุณากรอกชื่อผู้ส่ง" };
  }
  if (senderName.length > MAX_SENDER_NAME_LENGTH) {
    return {
      status: "error",
      error: `ชื่อผู้ส่งต้องไม่เกิน ${MAX_SENDER_NAME_LENGTH} ตัวอักษร`,
    };
  }

  const messageRaw = formData.get("message");
  if (messageRaw !== null && typeof messageRaw !== "string") {
    return { status: "error", error: "ข้อความไม่ถูกต้อง" };
  }
  const message = typeof messageRaw === "string" ? messageRaw.trim() : "";
  if (message.length > MAX_MESSAGE_LENGTH) {
    return {
      status: "error",
      error: `ข้อความต้องไม่เกิน ${MAX_MESSAGE_LENGTH} ตัวอักษร`,
    };
  }

  const titleRaw = formData.get("title");
  if (titleRaw !== null && typeof titleRaw !== "string") {
    return { status: "error", error: "ชื่อของขวัญไม่ถูกต้อง" };
  }
  const customTitle = typeof titleRaw === "string" ? titleRaw.trim() : "";
  const title = customTitle || `ชวนคุยหมวด${category.label}`;
  if (title.length > MAX_TITLE_LENGTH) {
    return {
      status: "error",
      error: `ชื่อของขวัญต้องไม่เกิน ${MAX_TITLE_LENGTH} ตัวอักษร`,
    };
  }

  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase.rpc("create_gift", {
      p_type: "deeptalk",
      p_payload: {
        category: category.id,
        questionIds,
      },
      p_title: title,
      p_message: message || null,
      p_sender_name: senderName,
    });

    if (error || typeof data !== "string" || !data) {
      return {
        status: "error",
        error: "ไม่สามารถสร้างลิงก์ของขวัญได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง",
      };
    }

    updateTag("gift-counts");
    updateTag(`gift:${data}`);

    return {
      status: "success",
      slug: data,
      title,
    };
  } catch {
    return {
      status: "error",
      error: "เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง",
    };
  }
}
