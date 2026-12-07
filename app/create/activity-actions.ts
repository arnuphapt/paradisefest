"use server";
import { updateTag } from "next/cache";
import { isActivityType, parseActivityPayload } from "@/lib/activities";
import { getFeatureByType } from "@/lib/features";
import { createSupabaseServerClient } from "@/lib/supabase";

export type CreateActivityState = { status: "idle" } | { status: "success"; slug: string; title: string } | { status: "error"; error: string };
export async function createActivityGift(_previous: CreateActivityState, form: FormData): Promise<CreateActivityState> {
  const type = form.get("type"), raw = form.get("payload"), sender = form.get("sender_name"), title = form.get("title"), message = form.get("message");
  if (typeof type !== "string" || !isActivityType(type) || typeof raw !== "string" || raw.length > 600_000) return { status: "error", error: "ข้อมูลของขวัญไม่ถูกต้อง ลองตรวจรูปภาพและตัวเลือกอีกครั้ง" };
  if (typeof sender !== "string" || !sender.trim() || sender.trim().length > 60) return { status: "error", error: "กรุณาใส่ชื่อผู้ส่งไม่เกิน 60 ตัวอักษร" };
  if (typeof title !== "string" || title.trim().length > 80 || typeof message !== "string" || message.trim().length > 500) return { status: "error", error: "ชื่อของขวัญต้องไม่เกิน 80 และข้อความไม่เกิน 500 ตัวอักษร" };
  let json: unknown;
  try { json = JSON.parse(raw); } catch { return { status: "error", error: "อ่านข้อมูลของขวัญไม่ได้ ลองใหม่อีกครั้ง" }; }
  const payload = parseActivityPayload(type, json);
  if (!payload) return { status: "error", error: type === "booth" ? "กรุณาเลือกรูปให้ครบ 4 รูปก่อนสร้างลิงก์" : type === "tarot" ? "กรุณาเลือกไพ่ให้ครบ 3 ใบ" : type === "xmas" ? "กรุณาเลือกกล่องของขวัญ + ลูกแก้วหิมะ แล้วกรอกให้ครบก่อนสร้างลิงก์" : "กรุณาเลือกแบบและกรอกข้อมูลให้ครบก่อนสร้างลิงก์" };
  const giftTitle = title.trim() || getFeatureByType(type)!.name;
  try {
    const { data, error } = await createSupabaseServerClient().rpc("create_gift", { p_type: type, p_payload: payload, p_title: giftTitle, p_message: message.trim() || null, p_sender_name: sender.trim() });
    if (error || typeof data !== "string" || !data) return { status: "error", error: "สร้างลิงก์ยังไม่สำเร็จ โปรดลองอีกครั้ง หากยังไม่ได้ให้ติดต่อผู้ดูแลเว็บ" };
    updateTag("gift-counts"); updateTag(`gift:${data}`);
    return { status: "success", slug: data, title: giftTitle };
  } catch { return { status: "error", error: "เชื่อมต่อไม่ได้ ข้อมูลที่แต่งยังอยู่ ลองสร้างลิงก์อีกครั้งได้เลย" }; }
}
