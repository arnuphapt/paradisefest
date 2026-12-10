const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");
const root = path.resolve(__dirname, "..");
const resolve = Module._resolveFilename;
Module._resolveFilename = function(request, parent, ...rest) {
  return resolve.call(this, request.startsWith("@/") ? path.join(root, request.slice(2)) : request, parent, ...rest);
};
require.extensions[".ts"] = function(module, filename) {
  const source = fs.readFileSync(filename, "utf8");
  module._compile(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText, filename);
};
let requests = [], tags = [], rpcResult = { data: "test-gift-slug", error: null };
const load = Module._load;
Module._load = function(request, parent, ...rest) {
  if (request === "next/cache") return { updateTag: tag => tags.push(tag) };
  if (request === "@/lib/supabase") return { createSupabaseServerClient: () => ({ rpc: async (...args) => { requests.push(args); return rpcResult; } }) };
  return load.call(this, request, parent, ...rest);
};
const { initialActivity, parseActivityPayload } = require("../lib/activities.ts");
const { createActivityGift } = require("../app/create/activity-actions.ts");

const presents = ["ขอบคุณสำหรับปีนี้", "", "ไปปั้นตุ๊กตาหิมะกัน", "", "", "", "", "โกโก้ร้อนเลี้ยงเอง"];
const globe = { fall: "glitter", base: "mint", text: "Merry", presents };
const validXmas = { ...initialActivity("xmas"), mode: "globe", globe };
test("removed gift types are no longer accepted", () => {
  for (const type of ["cake", "bouquet", "crochet", "booth", "ask", "tarot", "couple-cards"]) assert.equal(parseActivityPayload(type, { ...initialActivity("xmas"), mode: "globe", globe }), null, type);
});
function form(type = "xmas") { const data = new FormData(); data.set("type", type); data.set("payload", JSON.stringify(validXmas)); data.set("sender_name", "ผู้ส่งทดสอบ"); data.set("title", "ของขวัญทดสอบ"); data.set("message", "สวัสดี"); return data; }
test("server action validates before database access", async () => {
  requests = []; const data = form(); data.set("sender_name", "");
  assert.equal((await createActivityGift({ status: "idle" }, data)).status, "error");
  assert.equal(requests.length, 0);
});
test("server action rejects oversized payload and an incomplete globe", async () => {
  requests = []; const data = form(); data.set("payload", "x".repeat(600001));
  assert.equal((await createActivityGift({ status: "idle" }, data)).status, "error");
  const incomplete = form(); incomplete.set("payload", JSON.stringify(initialActivity("xmas")));
  assert.equal((await createActivityGift({ status: "idle" }, incomplete)).status, "error");
  assert.equal((await createActivityGift({ status: "idle" }, form("cake"))).status, "error");
  assert.equal(requests.length, 0);
});
test("valid gift creation uses canonical payload and invalidates gift caches", async () => {
  requests = []; tags = []; rpcResult = { data: "test-gift-slug", error: null };
  const result = await createActivityGift({ status: "idle" }, form());
  assert.equal(result.status, "success"); assert.equal(requests[0][0], "create_gift"); assert.equal(requests[0][1].p_type, "xmas");
  assert.equal(requests[0][1].p_payload.version, 1); assert.deepEqual(tags, ["gift-counts", "gift:test-gift-slug"]);
});
test("database failure returns a recoverable error instead of a fake share link", async () => {
  rpcResult = { data: null, error: { message: "fixture failure" } };
  assert.equal((await createActivityGift({ status: "idle" }, form())).status, "error");
});
test("xmas globe payload validates, rejects bad fields, other modes and cross-mode fields", async () => {
  const ok = { ...initialActivity("xmas"), mode: "globe", globe };
  assert.equal(parseActivityPayload("xmas", initialActivity("xmas")), null);
  assert.deepEqual(parseActivityPayload("xmas", ok).globe, globe);
  assert.deepEqual(parseActivityPayload("xmas", JSON.parse(JSON.stringify(parseActivityPayload("xmas", ok)))), parseActivityPayload("xmas", ok));
  const bad = [{ fall: "rain" }, { fall: undefined }, { base: "#8a2b2b" }, { base: "red" }, { base: undefined }, { text: "x".repeat(41) }, { text: 5 }, { text: null }, { presents: undefined }, { presents: null }, { presents: "x" },
    { presents: presents.slice(0, 7) }, { presents: [...presents, "x"] }, { presents: presents.map((p, i) => (i === 0 ? "x".repeat(61) : p)) }, { presents: presents.map((p, i) => (i === 0 ? 5 : p)) },
    { presents: presents.map((p, i) => (i === 0 ? null : p)) }, { presents: Array(8).fill("") }, { presents: Array(8).fill("   ") },
    { scene: "cabin" }, { wrap: {} }, { photo: "data:image/png;base64,AAAA" }];
  for (const patch of bad) assert.equal(parseActivityPayload("xmas", { ...ok, globe: { ...globe, ...patch } }), null, JSON.stringify(patch));
  assert.equal(parseActivityPayload("xmas", { ...ok, globe: undefined }), null);
  for (const g of [null, [], "x", 1]) assert.equal(parseActivityPayload("xmas", { ...ok, globe: g }), null, JSON.stringify(g));
  for (const mode of ["booth", "tree", undefined, "other"]) assert.equal(parseActivityPayload("xmas", { ...ok, mode }), null, String(mode));
  for (const extra of [{ tree: {} }, { xmasBooth: {} }, { photos: [] }, { questionIds: ["weekend"] }, { cake: {} }, { color: "#ffffff" }]) assert.equal(parseActivityPayload("xmas", { ...ok, ...extra }), null);
  requests = []; rpcResult = { data: "xmas-slug", error: null };
  const data = form("xmas"); data.set("payload", JSON.stringify(ok));
  assert.equal((await createActivityGift({ status: "idle" }, data)).status, "success");
  assert.equal(requests[0][1].p_type, "xmas"); assert.deepEqual(requests[0][1].p_payload.globe, globe);
  requests = []; const empty = form("xmas"); empty.set("payload", JSON.stringify(initialActivity("xmas")));
  assert.equal((await createActivityGift({ status: "idle" }, empty)).status, "error"); assert.equal(requests.length, 0);
  const blank = form("xmas"); blank.set("payload", JSON.stringify({ ...ok, globe: { ...globe, presents: Array(8).fill("") } }));
  assert.equal((await createActivityGift({ status: "idle" }, blank)).status, "error"); assert.equal(requests.length, 0);
});
test("xmas tree payload validates, round-trips, and rejects invalid/cross-mode fields", () => {
  const { DEFAULT_TREE } = require("../lib/activities.ts");
  const jpeg = "data:image/jpeg;base64,/9j/4AAQ";
  const ok = { ...initialActivity("xmas"), mode: "tree", tree: { ...DEFAULT_TREE, presents: [jpeg, jpeg, jpeg] } };
  const parsed = parseActivityPayload("xmas", ok);
  assert.deepEqual(parsed.tree, ok.tree);
  assert.deepEqual(parseActivityPayload("xmas", JSON.parse(JSON.stringify(parsed))), parsed);
  assert.deepEqual(parseActivityPayload("xmas", { ...ok, tree: { baubles: [{ color: "gold", text: "  สวัสดี  " }], presents: [] } }).tree, { baubles: [{ color: "gold", text: "สวัสดี" }], presents: [] });
  assert.equal(parseActivityPayload("xmas", { ...ok, tree: { baubles: [{ color: "purple", text: "hi" }], presents: [] } }), null);
  assert.equal(parseActivityPayload("xmas", { ...ok, tree: { baubles: [{ color: "red", text: "   " }], presents: [] } }), null);
  assert.equal(parseActivityPayload("xmas", { ...ok, tree: { baubles: [{ color: "red", text: "x".repeat(81) }], presents: [] } }), null);
  assert.equal(parseActivityPayload("xmas", { ...ok, tree: { baubles: [], presents: [] } }), null);
  assert.equal(parseActivityPayload("xmas", { ...ok, tree: { baubles: Array.from({ length: 15 }, () => ({ color: "red", text: "ok" })), presents: [] } }), null);
  assert.equal(parseActivityPayload("xmas", { ...ok, tree: { ...DEFAULT_TREE, presents: [jpeg, jpeg, jpeg, jpeg] } }), null);
  assert.equal(parseActivityPayload("xmas", { ...ok, tree: { ...DEFAULT_TREE, presents: ["data:image/png;base64,AAAA"] } }), null);
  assert.equal(parseActivityPayload("xmas", { ...ok, tree: { ...DEFAULT_TREE, presents: [jpeg + "A".repeat(120_000)] } }), null);
  assert.equal(parseActivityPayload("xmas", { ...ok, globe }), null);
});
test("xmas globe boundaries: 40-char text and 60-char presents pass, blank text omitted, values trimmed, one present is enough, defaults round-trip", () => {
  const { DEFAULT_GLOBE, GLOBE_BASES, GLOBE_FALLS } = require("../lib/activities.ts");
  const ok = { ...initialActivity("xmas"), mode: "globe" };
  const one = Array.from({ length: 8 }, (_, i) => (i === 7 ? "ก".repeat(60) : ""));
  const g = { fall: "hearts", base: "pink", presents: one };
  assert.equal(parseActivityPayload("xmas", { ...ok, globe: { ...g, text: "x".repeat(40) } }).globe.text, "x".repeat(40));
  assert.equal(parseActivityPayload("xmas", { ...ok, globe: g }).globe.presents[7].length, 60);
  assert.equal(parseActivityPayload("xmas", { ...ok, globe: { ...g, presents: one.map((p, i) => (i === 7 ? p + "ก" : p)) } }), null);
  for (const blank of ["", "   "]) assert.equal("text" in parseActivityPayload("xmas", { ...ok, globe: { ...g, text: blank } }).globe, false, JSON.stringify(blank));
  assert.equal("text" in parseActivityPayload("xmas", { ...ok, globe: g }).globe, false);
  assert.deepEqual(parseActivityPayload("xmas", { ...ok, globe: { ...g, text: "  hi  ", presents: one.map((p, i) => (i === 0 ? "  สุขสันต์  " : p)) } }).globe, { ...g, text: "hi", presents: one.map((p, i) => (i === 0 ? "สุขสันต์" : p)) });
  assert.equal(parseActivityPayload("xmas", { ...ok, globe: { ...g, text: "x".repeat(41) } }), null);
  for (const fall of GLOBE_FALLS) for (const base of GLOBE_BASES) assert.notEqual(parseActivityPayload("xmas", { ...ok, globe: { ...g, fall: fall.id, base: base.id } }), null, fall.id + base.id);
  assert.equal(parseActivityPayload("xmas", { ...ok, globe: DEFAULT_GLOBE }), null, "the blank default is not sendable until a present has a message");
  assert.notEqual(parseActivityPayload("xmas", { ...ok, globe: { ...DEFAULT_GLOBE, presents: DEFAULT_GLOBE.presents.map((p, i) => (i === 0 ? "hi" : p)) } }), null);
});
test("facingBaubleIndex visits every bauble 1..14 over a full rotation and matches focus angle", () => {
  const { facingBaubleIndex, treeBaubleAngle } = require("../lib/activities.ts");
  for (const n of [8, 10, 12, 14]) {
    const seen = new Set();
    for (let step = 0; step < 360; step++) {
      seen.add(facingBaubleIndex(n, (step * Math.PI * 2) / 360));
    }
    assert.equal(seen.size, n, `expected all ${n} baubles to face front`);
    for (let i = 0; i < n; i++) {
      assert.equal(facingBaubleIndex(n, Math.PI / 2 - treeBaubleAngle(i, n)), i);
    }
  }
});test("xmas tree boundaries: 14 baubles x 80 chars and 3 photos of exactly 120k pass; one over is rejected; malformed shapes rejected; unknown tree keys dropped", () => {
  const head = "data:image/jpeg;base64,", exact = head + "A".repeat(120_000 - head.length);
  const ok = { ...initialActivity("xmas"), mode: "tree" };
  const baubles = Array.from({ length: 14 }, (_, i) => ({ color: ["red", "silver", "lilac"][i % 3], text: "ก".repeat(80) }));
  const full = parseActivityPayload("xmas", { ...ok, tree: { baubles, presents: [exact, exact, exact] } });
  assert.equal(full.tree.baubles.length, 14); assert.equal(full.tree.presents.length, 3); assert.equal(full.tree.presents[0].length, 120_000);
  assert.equal(parseActivityPayload("xmas", { ...ok, tree: { baubles, presents: [exact + "A"] } }), null);
  assert.equal(parseActivityPayload("xmas", { ...ok, tree: { baubles: baubles.map((b, i) => (i === 13 ? { ...b, text: b.text + "ก" } : b)), presents: [] } }), null);
  const one = [{ color: "red", text: "hi" }];
  for (const bad of [undefined, null, "x", {}, [head], [head + "A B"], [head + "A=="  + "A"], [123], [null], ["data:image/jpeg;base64,AAAA\n"]]) assert.equal(parseActivityPayload("xmas", { ...ok, tree: { baubles: one, presents: bad } }), null, JSON.stringify(bad));
  for (const bad of [undefined, null, "x", {}, [null], [{ color: "red" }], [{ text: "hi" }], [{ color: "red", text: 5 }], [{ color: "RED", text: "hi" }]]) assert.equal(parseActivityPayload("xmas", { ...ok, tree: { baubles: bad, presents: [] } }), null, JSON.stringify(bad));
  for (const tree of [undefined, null, [], "x"]) assert.equal(parseActivityPayload("xmas", { ...ok, tree }), null, JSON.stringify(tree));
  assert.deepEqual(parseActivityPayload("xmas", { ...ok, tree: { baubles: one, presents: [], note: "x", extra: 1 } }).tree, { baubles: one, presents: [] });
});
test("server action stores a maximum-size tree gift and rejects an over-limit tree before the database", async () => {
  const head = "data:image/jpeg;base64,", exact = head + "A".repeat(120_000 - head.length);
  const tree = { baubles: Array.from({ length: 14 }, () => ({ color: "gold", text: "ก".repeat(80) })), presents: [exact, exact, exact] };
  const payload = { ...initialActivity("xmas"), recipient: "น้องบี", mode: "tree", tree };
  assert.ok(JSON.stringify(payload).length < 600_000);
  requests = []; tags = []; rpcResult = { data: "tree-slug", error: null };
  const data = form(); data.set("payload", JSON.stringify(payload));
  const result = await createActivityGift({ status: "idle" }, data);
  assert.equal(result.status, "success"); assert.equal(requests.length, 1);
  assert.equal(requests[0][1].p_type, "xmas"); assert.equal(requests[0][1].p_payload.mode, "tree"); assert.deepEqual(requests[0][1].p_payload.tree, tree);
  requests = [];
  for (const bad of [{ ...tree, presents: [exact, exact, exact, exact] }, { ...tree, baubles: [...tree.baubles, tree.baubles[0]] }, { ...tree, baubles: [] }]) {
    const d = form(); d.set("payload", JSON.stringify({ ...payload, tree: bad }));
    assert.equal((await createActivityGift({ status: "idle" }, d)).status, "error");
  }
  assert.equal(requests.length, 0);
});
test("xmas booth payload: valid, each invalid field, cross-mode, photo counts, max size passes and over fails", async () => {
  const head = "data:image/jpeg;base64,", exact = head + "A".repeat(120_000 - head.length);
  const sticker = { group: "xmas", index: 12, x: 0, y: 1 };
  const booth = { frame: "1", photos: [exact, exact, exact, exact], filter: "warm", stickers: Array.from({ length: 12 }, () => sticker) };
  const ok = { ...initialActivity("xmas"), recipient: "น้องบี", mode: "booth", xmasBooth: booth };
  assert.deepEqual(parseActivityPayload("xmas", ok).xmasBooth, booth);
  assert.deepEqual(parseActivityPayload("xmas", JSON.parse(JSON.stringify(ok))), parseActivityPayload("xmas", ok));
  const bad = [{ frame: "9" }, { frame: 1 }, { photos: booth.photos.slice(0, 3) }, { photos: [...booth.photos, exact] }, { photos: [exact, exact, exact, exact + "A"] }, { photos: [exact, exact, exact, "data:image/png;base64,AAAA"] }, { filter: "sepia" }, { stickers: undefined }, { stickers: [...booth.stickers, sticker] }, { stickers: [{ ...sticker, x: 1.1 }] }, { stickers: [{ ...sticker, y: -0.1 }] }, { stickers: [{ ...sticker, index: 0 }] }, { stickers: [{ ...sticker, index: 13 }] }, { stickers: [{ ...sticker, index: 1.5 }] }, { stickers: [{ ...sticker, group: "../x" }] }, { stickers: [{ ...sticker, group: "zzz" }] }, { stickers: [{ ...sticker, x: "0" }] }];
  for (const patch of bad) assert.equal(parseActivityPayload("xmas", { ...ok, xmasBooth: { ...booth, ...patch } }), null, JSON.stringify(patch).slice(0, 80));
  assert.deepEqual(parseActivityPayload("xmas", { ...ok, xmasBooth: { ...booth, stickers: [{ group: "j", index: 1, x: 0.5, y: 0.5 }] } }).xmasBooth.stickers, [{ group: "j", index: 1, x: 0.5, y: 0.5 }]);
  for (const extra of [{ globe }, { tree: {} }, { photos: [] }]) assert.equal(parseActivityPayload("xmas", { ...ok, ...extra }), null);
  assert.equal(parseActivityPayload("xmas", { ...ok, xmasBooth: undefined }), null);
  assert.equal(parseActivityPayload("xmas", { ...validXmas, xmasBooth: booth }), null);
  assert.ok(JSON.stringify(ok).length < 600_000);
  requests = []; rpcResult = { data: "booth-slug", error: null };
  const data = form(); data.set("payload", JSON.stringify(ok));
  assert.equal((await createActivityGift({ status: "idle" }, data)).status, "success"); assert.equal(requests[0][1].p_payload.mode, "booth");
  requests = []; const over = form(); over.set("payload", JSON.stringify({ ...ok, xmasBooth: { ...booth, photos: [exact, exact, exact, exact + "A"] } }));
  assert.equal((await createActivityGift({ status: "idle" }, over)).status, "error"); assert.equal(requests.length, 0);
});
test("xmas booth assets: frames are 600x1760 RGBA PNGs, 12 xmas stickers and every legacy sticker group file exist, labels are unique", () => {
  const { stickerUrl, stickerLabel, XMAS_STICKER_LABELS, STICKER_GROUP_SIZE } = require("../lib/activities.ts");
  const frames = require("../content/activities/xmas-frames.json"), groups = require("../content/activities/stickerGroups.json");
  const pub = url => path.join(root, "public", url);
  assert.equal(frames.length, 3); assert.equal(new Set(frames.map(f => f.id)).size, 3);
  for (const f of frames) {
    const png = fs.readFileSync(pub(f.image));
    assert.equal(png.subarray(1, 4).toString(), "PNG", f.image);
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20), png[24], png[25]], [600, 1760, 8, 6], f.image);
    assert.match(f.stripColor, /^#[0-9a-f]{6}$/i);
  }
  assert.equal(STICKER_GROUP_SIZE, 12); assert.equal(XMAS_STICKER_LABELS.length, 12); assert.equal(new Set(XMAS_STICKER_LABELS).size, 12);
  for (let i = 1; i <= 12; i++) { assert.ok(fs.existsSync(pub(stickerUrl("xmas", i))), `xmas ${i}`); assert.equal(stickerLabel("xmas", i), XMAS_STICKER_LABELS[i - 1]); }
  for (const g of groups.filter(g => g.k !== "xmas")) for (let i = 1; i <= 12; i++) assert.ok(fs.existsSync(pub(stickerUrl(g.k, i))), `${g.k}${i}`);
  assert.equal(stickerUrl("j", 1), "/gift-assets/photobooth/assets/images/booth-props/j01.webp");
  assert.equal(stickerLabel("j", 3), "คริสต์มาส 3");
});
