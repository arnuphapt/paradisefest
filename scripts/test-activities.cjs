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
const { initialActivity, parseActivityPayload, encodeDrawing, decodeDrawing, PALETTE } = require("../lib/activities.ts");
const { createActivityGift } = require("../app/create/activity-actions.ts");
const { coupleGame } = require("../app/g/activity-actions.ts");
const { parseCakeDesign, presetCake } = require("../lib/cake-design.ts");

test("procedural cake presets and edited layers round trip canonically", () => {
  for (const id of ["birthday", "anniversary", "graduation", "mothers", "mini"]) assert.ok(parseCakeDesign(presetCake(id)), id);
  const cake = presetCake("birthday");
  cake.t.push({ sh: 2, sz: 0, h: .8, l: [1, 4, 6], fl: [1, 2], fr: { c: 0xffeeee, f: 3, c2: 0xffffff }, pp: [{ k: 4, c: 0xffffff, s: [.2, .5, .3, .6] }], tp: [{ k: 3, u: .3, v: .4, s: 1.5, r: 1 }], sp: { k: 1, d: .2, seed: 8, at: [.2, .8], ak: [1] } });
  const parsed = parseActivityPayload("cake", { ...initialActivity("cake"), cake });
  assert.equal(parsed.cake.t.length, 2);
  assert.deepEqual(parsed.cake.t[1], cake.t[1]);
});
test("cake geometry budgets, finite coordinates, colors and candle positions are enforced", () => {
  const invalid = mutate => { const cake = presetCake("birthday"); mutate(cake); assert.equal(parseCakeDesign(cake), null); };
  invalid(c => c.t[0].sh = 7);
  invalid(c => c.t[0].h = Infinity);
  invalid(c => c.t[0].fr.c = -1);
  invalid(c => c.t[0].pp = [{ k: 0, c: 0xffffff, s: [.2, NaN] }]);
  invalid(c => c.t[0].pp = Array.from({ length: 120 }, () => ({ k: 0, c: 0xffffff, s: Array(400).fill(.5) })));
  invalid(c => c.t[0].tp = Array.from({ length: 41 }, () => ({ k: 0, u: .5, v: .5 })));
  invalid(c => c.cd = { k: 0, n: 3, p: [.2, .3] });
});
test("photo prints, letter media and YouTube embeds cannot carry arbitrary URLs", () => {
  const base = initialActivity("cake"), image = "data:image/jpeg;base64,YWJj";
  const safe = parseActivityPayload("cake", { ...base, cakePhoto: { image, shape: "heart", size: .6, border: true }, keepsake: { photo: image, musicId: "abcdefghijk", musicStart: 30, voice: "data:audio/webm;base64,YWJj", box: { color: "#ffffff", ribbon: "#ff0000" } } });
  assert.equal(safe.cakePhoto.shape, "heart");
  assert.equal(parseActivityPayload("cake", { ...base, cakePhoto: { image, shape: "heart", size: .6, border: true, zoom: 10 } }), null);
  assert.equal(safe.keepsake.musicStart, 30);
  for (const keepsake of [{ musicId: "https://evil.example", musicStart: 0 }, { voice: "data:text/html;base64,YWJj" }, { photo: "https://evil.example/a.jpg" }, { unlockAt: "invalid" }]) assert.equal(parseActivityPayload("cake", { ...base, keepsake }), null);
});
test("bouquet wrapper capacity and decorative settings are validated", () => {
  const base = initialActivity("bouquet"), bouquet = { size: "small", spread: 1.2, ribbon: "#f3b8c6", inner: "#f4efe9", pattern: "polka", background: "#ffffff", tag: "For you", headline: "With love" };
  assert.ok(parseActivityPayload("bouquet", { ...base, bouquet }));
  assert.equal(parseActivityPayload("bouquet", { ...base, wrapper: "cone", stems: Array(7).fill(base.stems[0]), bouquet }), null);
  assert.equal(parseActivityPayload("bouquet", { ...base, bouquet: { ...bouquet, spread: 99 } }), null);
  assert.equal(parseActivityPayload("bouquet", { ...base, bouquet: { ...bouquet, toy: { id: "https://evil.example/a.glb", x: 0, z: 0, scale: 1 } } }), null);
});
test("model and bouquet defaults validate, incomplete photos and tarot do not", () => {
  for (const type of ["cake", "bouquet", "crochet", "ask", "couple-cards"]) assert.ok(parseActivityPayload(type, initialActivity(type)), type);
  for (const type of ["booth", "tarot"]) assert.equal(parseActivityPayload(type, initialActivity(type)), null);
});
test("models are allowlisted and cannot load arbitrary paths", () => {
  assert.equal(parseActivityPayload("cake", { ...initialActivity("cake"), model: "../../.env" }), null);
  assert.equal(parseActivityPayload("crochet", { ...initialActivity("crochet"), model: "https://example.com/model.json" }), null);
});
test("bouquet rejects empty stems, excessive stems, nonfinite and out of bounds coordinates", () => {
  const b = initialActivity("bouquet"), stem = b.stems[0];
  for (const stems of [[], Array(25).fill(stem), [{ ...stem, x: NaN }], [{ ...stem, scale: 99 }], [{ ...stem, flower: "unknown" }]]) assert.equal(parseActivityPayload("bouquet", { ...b, stems }), null);
});
test("tarot requires exactly three unique cards in the published deck", () => {
  const p = { ...initialActivity("tarot"), cards: [0, 6, 21] };
  assert.ok(parseActivityPayload("tarot", p));
  for (const cards of [[0, 0, 6], [1, 2, 22], [1, 2], [1.5, 2, 3]]) assert.equal(parseActivityPayload("tarot", { ...p, cards }), null);
});
test("drawing encoding round trips the grid and rejects oversized or empty shapes", () => {
  const pixels = Array(1681).fill(null); for (let i = 400; i < 800; i++) pixels[i] = parseInt(PALETTE[i % 10].slice(1), 16);
  assert.deepEqual(decodeDrawing(encodeDrawing(pixels)), pixels);
  for (const raw of ["a:zzzz", "b:1", "0:1ap", "1:0", "1:zzz", "broken", "0:1ao"]) assert.equal(decodeDrawing(raw), null);
  assert.ok(parseActivityPayload("crochet", { ...initialActivity("crochet"), drawing: encodeDrawing(pixels) }));
});
test("photos reject URLs, SVG, oversized payloads, and invalid sticker references", () => {
  const image = "data:image/jpeg;base64,/9j/2Q==";
  const p = { ...initialActivity("booth"), photos: Array(4).fill(image) };
  assert.ok(parseActivityPayload("booth", p));
  for (const bad of ["https://example.com/p.jpg", "data:image/svg+xml;base64,PHN2Zz4=", image + "A".repeat(120000)]) assert.equal(parseActivityPayload("booth", { ...p, photos: [bad, image, image, image] }), null);
  assert.equal(parseActivityPayload("booth", { ...p, stickers: [{ group: "../../", index: 1, x: .2, y: .3 }] }), null);
  assert.ok(parseActivityPayload("booth", { ...p, stickers: [{ group: "o", index: 12, x: .2, y: .3 }] }));
});
test("question IDs must be known and unique; invitation copy is bounded", () => {
  assert.equal(parseActivityPayload("couple-cards", { ...initialActivity("couple-cards"), questionIds: ["weekend", "weekend"] }), null);
  assert.equal(parseActivityPayload("couple-cards", { ...initialActivity("couple-cards"), questionIds: ["unknown"] }), null);
  assert.equal(parseActivityPayload("ask", { ...initialActivity("ask"), yesLabel: "x".repeat(41) }), null);
});
function form(type = "cake") { const data = new FormData(); data.set("type", type); data.set("payload", JSON.stringify(initialActivity(type))); data.set("sender_name", "ผู้ส่งทดสอบ"); data.set("title", "ของขวัญทดสอบ"); data.set("message", "สวัสดี"); return data; }
test("server action validates before database access", async () => {
  requests = []; const data = form(); data.set("sender_name", "");
  assert.equal((await createActivityGift({ status: "idle" }, data)).status, "error");
  assert.equal(requests.length, 0);
});
test("server action rejects oversized payload and incomplete photo strips", async () => {
  requests = []; const data = form(); data.set("payload", "x".repeat(600001));
  assert.equal((await createActivityGift({ status: "idle" }, data)).status, "error");
  assert.equal((await createActivityGift({ status: "idle" }, form("booth"))).status, "error");
  assert.equal(requests.length, 0);
});
test("valid gift creation uses canonical payload and invalidates gift caches", async () => {
  requests = []; tags = []; rpcResult = { data: "test-gift-slug", error: null };
  const result = await createActivityGift({ status: "idle" }, form());
  assert.equal(result.status, "success"); assert.equal(requests[0][0], "create_gift"); assert.equal(requests[0][1].p_type, "cake");
  assert.equal(requests[0][1].p_payload.version, 1); assert.deepEqual(tags, ["gift-counts", "gift:test-gift-slug"]);
});
test("database failure returns a recoverable error instead of a fake share link", async () => {
  rpcResult = { data: null, error: { message: "fixture failure" } };
  assert.equal((await createActivityGift({ status: "idle" }, form())).status, "error");
});
test("couple actions reject invalid browser tokens and answers before an RPC", async () => {
  requests = [];
  assert.ok((await coupleGame("valid-slug", "invalid-token", "join")).error);
  assert.ok((await coupleGame("valid-slug", "99df46e0-7c67-4cec-a6db-3295af060782", "answer", 0, 10, 0)).error);
  assert.equal(requests.length, 0);
});
test("all published models exist and cake transforms are baked into vertex buffers", () => {
  for (const feature of ["flowers", "wrappers", "cakes", "toys"]) {
    const items = JSON.parse(fs.readFileSync(path.join(root, "content/activities", feature + ".json"), "utf8"));
    for (const item of items) { const file = path.join(root, "public", item.url); assert(fs.existsSync(file), item.url);
      if (feature === "cakes") { const model = JSON.parse(fs.readFileSync(file, "utf8")); assert(model.geometries.every(g => g.type === "BufferGeometry" && g.data.attributes.position.array.length > 0), "cake geometry must retain applied transforms"); }
    }
  }
});
test("crochet preset drawing coordinates match the top-down editor canvas", () => {
  const bunny = JSON.parse(fs.readFileSync(path.join(root, "content/activities/toys.json"), "utf8")).find(t => t.id.includes("bunny"));
  const eyes = bunny.pixels.map((value, i) => value === 0x2a2826 ? Math.floor(i / 41) : null).filter(v => v !== null);
  assert(eyes.length > 0); assert(eyes.reduce((a,b) => a+b, 0) / eyes.length < 24, "eyes should be in the upper half, not upside down");
});
test("xmas globe payload validates, rejects bad fields, other modes and cross-mode fields", async () => {
  const globe = { scene: "cabin", base: "#8a2b2b", snow: "gold", text: "Merry", wrap: { paper: "tartan", ribbon: "#d9434f", bow: "satin" } };
  const ok = { ...initialActivity("xmas"), mode: "globe", globe };
  assert.equal(parseActivityPayload("xmas", initialActivity("xmas")), null);
  assert.deepEqual(parseActivityPayload("xmas", ok).globe, globe);
  assert.deepEqual(parseActivityPayload("xmas", JSON.parse(JSON.stringify(parseActivityPayload("xmas", ok)))), parseActivityPayload("xmas", ok));
  const bad = [{ scene: "moon" }, { base: "red" }, { snow: "pink" }, { text: "x".repeat(41) }, { text: 5 }, { wrap: { ...globe.wrap, paper: "lace" } }, { wrap: { ...globe.wrap, ribbon: "#12" } }, { wrap: { ...globe.wrap, bow: "wire" } }, { wrap: null }];
  for (const patch of bad) assert.equal(parseActivityPayload("xmas", { ...ok, globe: { ...globe, ...patch } }), null, JSON.stringify(patch));
  assert.equal(parseActivityPayload("xmas", { ...ok, globe: undefined }), null);
  for (const mode of ["tree", "booth", undefined, "other"]) assert.equal(parseActivityPayload("xmas", { ...ok, mode }), null, String(mode));
  for (const extra of [{ tree: {} }, { xmasBooth: {} }, { photos: [] }, { questionIds: ["weekend"] }, { cake: {} }]) assert.equal(parseActivityPayload("xmas", { ...ok, ...extra }), null);
  requests = []; rpcResult = { data: "xmas-slug", error: null };
  const data = form("xmas"); data.set("payload", JSON.stringify(ok));
  assert.equal((await createActivityGift({ status: "idle" }, data)).status, "success");
  assert.equal(requests[0][1].p_type, "xmas");
  requests = []; assert.equal((await createActivityGift({ status: "idle" }, form("xmas"))).status, "error"); assert.equal(requests.length, 0);
});
test("xmas globe text boundary: 40 chars ok, empty/blank omitted, uppercase hex accepted, no photo field leaks", () => {
  const globe = { scene: "forest", base: "#ABCDEF", snow: "white", wrap: { paper: "pine", ribbon: "#00FF00", bow: "twine" } };
  const ok = { ...initialActivity("xmas"), mode: "globe" };
  assert.equal(parseActivityPayload("xmas", { ...ok, globe: { ...globe, text: "x".repeat(40) } }).globe.text, "x".repeat(40));
  for (const blank of ["", "   "]) assert.equal("text" in parseActivityPayload("xmas", { ...ok, globe: { ...globe, text: blank } }).globe, false, JSON.stringify(blank));
  assert.equal(parseActivityPayload("xmas", { ...ok, globe: { ...globe, photo: "data:image/png;base64,AAAA" } }).globe.photo, undefined);
  assert.equal(parseActivityPayload("xmas", { ...ok, globe: { ...globe, text: "x".repeat(41) } }), null);
});
