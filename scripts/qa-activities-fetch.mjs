// Opt-in fixture backend for browser QA only; never imported by application code.
if (process.env.PARADISEFEST_QA_FIXTURES !== "1") throw new Error("QA fixtures require an explicit opt-in");
const original = globalThis.fetch;
const gifts = new Map();
const qaPhoto = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=";
const records = {
  krathong: { v: 1, base: "banana", items: [], showWish: false },
  xmas: { mode: "globe", globe: { fall: "snow", base: "berry", text: "สุขสันต์วันคริสต์มาส", presents: ["ขอบคุณสำหรับปีนี้", "ไปปั้นตุ๊กตาหิมะกันนะ", "โกโก้ร้อนเลี้ยงเอง", "", "รอวันเจอกันอยู่นะ", "", "", "ของขวัญที่ดีที่สุดคือเธอ"] } },
  "xmas-tree": { mode: "tree", tree: { baubles: [{ color: "red", text: "ขอให้คริสต์มาสนี้อบอุ่นหัวใจ" }, { color: "gold", text: "ขอบคุณที่อยู่ด้วยกันมาทั้งปีนะ" }, { color: "green", text: "ขอให้มีรอยยิ้มในทุก ๆ วัน" }], presents: [] } },
  "xmas-booth": { mode: "booth", xmasBooth: { frame: "1", photos: [qaPhoto, qaPhoto, qaPhoto, qaPhoto], filter: "warm", stickers: [{ group: "xmas", index: 1, x: 0.5, y: 0.15 }] } },
};
for (const [key, payload] of Object.entries(records)) {
  const type = key.startsWith("xmas") ? "xmas" : key;
  gifts.set(`qa-${key}`, { id: `qa-id-${key}`, slug: `qa-${key}`, type, payload: { version: 1, recipient: "คนสำคัญ", ...payload }, title: "ของขวัญที่ตั้งใจทำให้", message: "ขอบคุณที่ทำให้วันธรรมดาของเรามีความหมาย", sender_name: "ผู้ส่งทดสอบ", created_at: "2026-12-02T00:00:00.000Z", opened_at: null });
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
  else throw new Error(`Unmocked QA RPC ${rpc}`);
  return new Response(JSON.stringify(result), { status: 200, headers: { "content-type": "application/json" } });
};
