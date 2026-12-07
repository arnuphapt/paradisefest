// Opt-in fixture backend for browser QA only; never imported by application code.
import fs from "node:fs";
import path from "node:path";
if (process.env.PARADISEFEST_QA_FIXTURES !== "1") throw new Error("QA fixtures require an explicit opt-in");
const original = globalThis.fetch;
const gifts = new Map(), rooms = new Map(), invitations = new Map();
const toys = JSON.parse(fs.readFileSync(path.join(process.cwd(), "content/activities/toys.json"), "utf8"));
const records = {
  cake: { model: "birthday" },
  bouquet: { wrapper: "segment", color: "#f4efe9", stems: [{ flower: "rose", x: 0, z: 0, scale: 1, rotation: 0 }] },
  crochet: { model: toys[0].id },
  ask: { theme: "pink", yesLabel: "ไปด้วยกัน", noLabel: "ไว้คราวหน้านะ" },
  tarot: { question: "เรื่องเล็ก ๆ ที่อยากชวนกันคิด", cards: [0, 6, 17] },
  "couple-cards": { questionIds: ["weekend", "comfort"] },
  xmas: { mode: "globe", globe: { scene: "cabin", base: "#8a2b2b", snow: "white", text: "สุขสันต์วันคริสต์มาส", wrap: { paper: "tartan", ribbon: "#d9434f", bow: "satin" } } },
};
for (const [type, payload] of Object.entries(records)) gifts.set(`qa-${type}`, { id: `qa-id-${type}`, slug: `qa-${type}`, type, payload: { version: 1, recipient: "คนสำคัญ", ...payload }, title: type === "ask" ? "ไปเดินเล่นด้วยกันไหม" : "ของขวัญที่ตั้งใจทำให้", message: "ขอบคุณที่ทำให้วันธรรมดาของเรามีความหมาย", sender_name: "ผู้ส่งทดสอบ", created_at: "2026-12-02T00:00:00.000Z", opened_at: null });
function couple(p) {
  const gift = gifts.get(p.p_slug); if (!gift) return { error: "ไม่พบเกมนี้" };
  let room = rooms.get(p.p_slug);
  if (!room && p.p_action === "join") { room = { players: [], current: 0, answers: [] }; rooms.set(p.p_slug, room); }
  if (!room) return { error: "เข้าร่วมเกมก่อนนะ" };
  let role = room.players.indexOf(p.p_token);
  if (role < 0 && p.p_action === "join" && room.players.length < 2) { room.players.push(p.p_token); role = room.players.length - 1; }
  if (role < 0) return { error: "เกมนี้มีผู้เล่นครบสองคนแล้ว" };
  const total = gift.payload.questionIds.length;
  let pair = room.answers[room.current] ?? [null, null];
  if (p.p_action === "answer" && p.p_current === room.current && room.players.length === 2 && !pair[role]) { pair[role] = { self: p.p_self, guess: p.p_guess }; room.answers[room.current] = pair; }
  if (p.p_action === "next" && p.p_current === room.current && pair.every(Boolean) && room.current < total) { room.current++; pair = room.answers[room.current] ?? [null, null]; }
  return { role, joined: room.players.length, current: room.current, total, submitted: Boolean(pair[role]), partnerSubmitted: Boolean(pair[1-role]), answers: pair.every(Boolean) ? pair : null, history: room.answers.slice(0, room.current), finished: room.current >= total };
}
globalThis.fetch = async (input, init) => {
  const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
  if (!url.pathname.startsWith("/rest/v1/rpc/")) return original(input, init);
  const rpc = url.pathname.split("/").at(-1), p = JSON.parse(typeof init?.body === "string" ? init.body : "{}");
  let result;
  if (rpc === "get_gift") result = gifts.get(p.p_slug) ?? null;
  else if (rpc === "gift_counts") result = [];
  else if (rpc === "recent_krathongs") result = [];
  else if (rpc === "mark_gift_opened") result = null;
  else if (rpc === "create_gift") { const slug = `qa-created-${gifts.size + 1}`; gifts.set(slug, { id: slug, slug, type: p.p_type, payload: p.p_payload, title: p.p_title, message: p.p_message, sender_name: p.p_sender_name, created_at: new Date().toISOString(), opened_at: null }); result = slug; }
  else if (rpc === "couple_game") result = couple(p);
  else if (rpc === "answer_invitation") { if (!invitations.has(p.p_slug)) invitations.set(p.p_slug, p.p_answer); result = invitations.get(p.p_slug); }
  else if (rpc === "invitation_answer") result = invitations.get(p.p_slug) ?? null;
  else throw new Error(`Unmocked QA RPC ${rpc}`);
  return new Response(JSON.stringify(result), { status: 200, headers: { "content-type": "application/json" } });
};
