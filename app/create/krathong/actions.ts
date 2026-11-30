"use server";

import { updateTag } from "next/cache";
import { parseKrathongPayload } from "@/lib/krathong";
import { createSupabaseServerClient } from "@/lib/supabase";

export type CreateKrathongState =
  | { status: "idle" }
  | { status: "success"; slug: string; title: string }
  | { status: "error"; error: string };

const MAX_SENDER_NAME_LENGTH = 60;
const MAX_WISH_LENGTH = 200;
const MAX_PAYLOAD_CHARS = 6000;
const TITLE = "ลอยกระทง";
const YIPENG_TITLE = "ยี่เป็งเชียงใหม่";

export async function createKrathongGift(
  _prevState: CreateKrathongState,
  formData: FormData
): Promise<CreateKrathongState> {
  const payloadRaw = formData.get("payload");
  if (typeof payloadRaw !== "string" || payloadRaw.length > MAX_PAYLOAD_CHARS) {
    return { status: "error", error: "ข้อมูลกระทงไม่ถูกต้อง" };
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(payloadRaw);
  } catch {
    return { status: "error", error: "ข้อมูลกระทงไม่ถูกต้อง" };
  }
  const payload = parseKrathongPayload(parsedJson);
  if (!payload || (payload.items.length === 0 && !payload.yipeng)) {
    return { status: "error", error: "กรุณาเพิ่มของตกแต่งอย่างน้อย 1 ชิ้น" };
  }
  // The checkbox is the source of truth for sharing the wish, not the client payload.
  payload.showWish = formData.get("show_wish") === "on";

  const senderRaw = formData.get("sender_name");
  const senderName = typeof senderRaw === "string" ? senderRaw.trim() : "";
  if (!senderName) {
    return { status: "error", error: "กรุณากรอกชื่อผู้ลอย" };
  }
  if (senderName.length > MAX_SENDER_NAME_LENGTH) {
    return { status: "error", error: `ชื่อผู้ลอยต้องไม่เกิน ${MAX_SENDER_NAME_LENGTH} ตัวอักษร` };
  }

  const wishRaw = formData.get("message");
  const wish = typeof wishRaw === "string" ? wishRaw.trim() : "";
  if (!wish) {
    return { status: "error", error: "กรุณาเขียนคำอธิษฐาน" };
  }
  if (wish.length > MAX_WISH_LENGTH) {
    return { status: "error", error: `คำอธิษฐานต้องไม่เกิน ${MAX_WISH_LENGTH} ตัวอักษร` };
  }

  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase.rpc("create_gift", {
      p_type: "krathong",
      p_payload: payload,
      p_title: payload.yipeng ? YIPENG_TITLE : TITLE,
      p_message: wish,
      p_sender_name: senderName,
    });

    if (error || typeof data !== "string" || !data) {
      return { status: "error", error: "สร้างลิงก์ไม่สำเร็จ ลองใหม่อีกครั้ง" };
    }

    updateTag("gift-counts");
    updateTag("krathong-river");
    updateTag(`gift:${data}`);

    return { status: "success", slug: data, title: payload.yipeng ? YIPENG_TITLE : TITLE };
  } catch {
    return { status: "error", error: "เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง" };
  }
}
