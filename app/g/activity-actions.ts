"use server";
import { createSupabaseServerClient } from "@/lib/supabase";
import { isValidGiftSlug } from "@/lib/gifts";
export interface CoupleState {
  role: 0 | 1;
  joined: number;
  current: number;
  total: number;
  submitted: boolean;
  partnerSubmitted: boolean;
  answers: { self: number; guess: number }[] | null;
  history: { self: number; guess: number }[][];
  finished: boolean;
}
const tokenValid = (token: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(token);
export async function coupleGame(slug: string, token: string, action: "join" | "state" | "answer" | "next", current = 0, self = 0, guess = 0): Promise<{ state?: CoupleState; error?: string }> {
  if (!isValidGiftSlug(slug) || !tokenValid(token) || !["join", "state", "answer", "next"].includes(action) || !Number.isInteger(current) || current < 0 || current > 8 || ![self, guess].every(v => Number.isInteger(v) && v >= 0 && v <= 3)) return { error: "ข้อมูลเกมไม่ถูกต้อง" };
  try {
    const { data, error } = await createSupabaseServerClient().rpc("couple_game", { p_slug: slug, p_token: token, p_action: action, p_current: current, p_self: self, p_guess: guess });
    if (error || !data) return { error: "เชื่อมต่อเกมไม่ได้ ลองอีกครั้งโดยใช้ลิงก์เดิม" };
    if (typeof data.error === "string") return { error: data.error };
    return { state: data as CoupleState };
  } catch { return { error: "เชื่อมต่อเกมไม่ได้ ลองอีกครั้ง" }; }
}
export async function answerInvitation(slug: string, answer: "yes" | "no"): Promise<{ answer?: string; error?: string }> {
  if (!isValidGiftSlug(slug) || !["yes", "no"].includes(answer)) return { error: "คำตอบไม่ถูกต้อง" };
  try { const { data, error } = await createSupabaseServerClient().rpc("answer_invitation", { p_slug: slug, p_answer: answer }); if (error) return { error: "ส่งคำตอบไม่ได้ ลองอีกครั้งได้เลย" }; return { answer: data as string }; }
  catch { return { error: "เชื่อมต่อไม่ได้ ลองส่งคำตอบอีกครั้ง" }; }
}
export async function invitationStatus(slug: string): Promise<{ answer?: string; error?: string }> {
  if (!isValidGiftSlug(slug)) return { error: "ลิงก์ไม่ถูกต้อง" };
  try { const { data, error } = await createSupabaseServerClient().rpc("invitation_answer", { p_slug: slug }); if (error) return { error: "โหลดสถานะไม่ได้ ลองอีกครั้ง" }; return { answer: typeof data === "string" ? data : undefined }; }
  catch { return { error: "เชื่อมต่อไม่ได้ ลองอีกครั้ง" }; }
}
