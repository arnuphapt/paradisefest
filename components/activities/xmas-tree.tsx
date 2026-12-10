"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { TREE_BAUBLE_COLORS, facingBaubleIndex, treeBaubleAngle, treeBaubleS, type Tree } from "@/lib/activities";
import { markGiftOpenedAction } from "@/app/g/[slug]/actions";

// Canvas 2D tree with a hand-written projection (see glassy-vault/raw/paradisefest-xmas-tree/tree-design.md).
// "full" is the recipient page; "editor" is the same full-screen scene inside the sender's tree editor
// (it reserves an inset for the floating panel and has no recipient chrome).
type Variant = "contained" | "full" | "editor";
export interface TreeInset { r: number; b: number }
const NO_INSET: TreeInset = { r: 0, b: 0 };
const EDITOR_TOP = 64;
type Item = { k: "b" | "s" | "p"; i: number };
interface Info { k: Item["k"]; label: string; text: string; main: string; rim: string; src?: string }

const TAU = Math.PI * 2;
const GREENS = ["#195a33", "#1f6b3d", "#2b7a45", "#2f8f4e", "#3a9e57", "#4cb565", "#7fd77a"];
const LIGHTS = ["#ffd27a", "#fff3c4", "#ff9a6b", "#ffe9a8", "#ffb3c8"];
const PRESENTS = [{ box: "#ff6b57", rib: "#f5c451" }, { box: "#f6efe2", rib: "#ff5c7c" }, { box: "#56d687", rib: "#ff6b57" }];
const TILT = (9 * Math.PI) / 180;
const light = (hex: string) => parseInt(hex.slice(1, 3), 16) * 0.299 + parseInt(hex.slice(3, 5), 16) * 0.587 + parseInt(hex.slice(5, 7), 16) * 0.114 > 150;

function StarSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="xt-star-core" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".3" stopColor="#fff3c4" stopOpacity=".9" />
          <stop offset=".65" stopColor="#f5c451" stopOpacity=".35" />
          <stop offset="1" stopColor="#f5c451" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="xt-star-stroke" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff6d6" />
          <stop offset=".5" stopColor="#f5c451" />
          <stop offset="1" stopColor="#ffd27a" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="14" fill="url(#xt-star-core)" />
      <g stroke="#fff3c4" strokeLinecap="round" opacity=".75">
        <line x1="16" y1="1.5" x2="16" y2="30.5" strokeWidth="1" />
        <line x1="1.5" y1="16" x2="30.5" y2="16" strokeWidth="1" />
        <line x1="6.5" y1="6.5" x2="25.5" y2="25.5" strokeWidth=".7" opacity=".65" />
        <line x1="25.5" y1="6.5" x2="6.5" y2="25.5" strokeWidth=".7" opacity=".65" />
      </g>
      <polygon
        points="16,4.5 18.8,12.2 27,12.5 20.5,17.5 22.8,25.5 16,20.8 9.2,25.5 11.5,17.5 5,12.5 13.2,12.2"
        fill="#fff3c422"
        stroke="url(#xt-star-stroke)"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="16" r="2.2" fill="#fffdf5" />
      <circle cx="6.5" cy="9" r=".9" fill="#fff3c4" opacity=".85" />
      <circle cx="25.5" cy="8.5" r=".8" fill="#ffd27a" opacity=".8" />
      <circle cx="24.5" cy="24" r=".85" fill="#fff3c4" opacity=".75" />
      <circle cx="7.5" cy="23.5" r=".75" fill="#ffd27a" opacity=".7" />
    </svg>
  );
}
function GiftSvg({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="10" width="18" height="11" rx="1.5" fill="#f6efe2" /><rect x="2" y="7" width="20" height="4" rx="1.2" fill="#fff" /><rect x="10.7" y="7" width="2.6" height="14" fill="#b3122e" /><path d="M12 7c-1-3-5-4-5-1.6C7 7 10 7 12 7zm0 0c1-3 5-4 5-1.6C17 7 14 7 12 7z" fill="none" stroke="#b3122e" strokeWidth="1.6" strokeLinejoin="round" /></svg>;
}
function BaubleSvg({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="10" y="1.5" width="4" height="3.5" rx=".8" fill="#d9b45a" /><circle cx="12" cy="14" r="8.5" fill="#fff8ea" /><circle cx="9" cy="11" r="2.2" fill="#fff" opacity=".9" /></svg>;
}
function Band({ info }: { info: Info }) {
  return <div className="xt-band" style={{ "--c-main": info.main, "--c-rim": info.rim, "--c-ink": light(info.main) ? "#3a1a10" : "#fff" } as CSSProperties}>
    {info.k === "s" ? <StarSvg className="xt-band-glyph" /> : info.k === "p" ? <GiftSvg className="xt-band-glyph" /> : <BaubleSvg className="xt-band-glyph" />}
    <span className="xt-mini" aria-hidden="true" />
  </div>;
}
function Face() {
  return <span className="xt-ball" aria-hidden="true" />;
}
const colorVars = (c: { main: string; rim: string }) => ({ "--c-main": c.main, "--c-rim": c.rim, "--c-ink": light(c.main) ? "#3a1a10" : "#fff" }) as CSSProperties;

const bangkokDayKey = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
function subscribeBangkokDay(cb: () => void) {
  const timer = setInterval(cb, 60_000);
  const onVis = () => { if (!document.hidden) cb(); };
  document.addEventListener("visibilitychange", onVis);
  return () => { clearInterval(timer); document.removeEventListener("visibilitychange", onVis); };
}
function countdownFromKey(key: string): { christmas: boolean; days: number } {
  const [y, m, d] = key.split("-").map(Number);
  if (m === 12 && d === 25) return { christmas: true, days: 0 };
  const targetYear = m === 12 && d > 25 ? y + 1 : y;
  const days = Math.round((Date.UTC(targetYear, 11, 25) - Date.UTC(y, m - 1, d)) / 86_400_000);
  return { christmas: false, days };
}

export function XmasTree({ tree, message, sender, recipient, variant = "contained", slug, onFacingChange, inset = NO_INSET, faceRequest }: { tree: Tree; message: string; sender: string; recipient: string; variant?: Variant; slug?: string; onFacingChange?: (index: number) => void; inset?: TreeInset; faceRequest?: { index: number } }) {
  const rootRef = useRef<HTMLDivElement>(null), snowRef = useRef<HTMLCanvasElement>(null), backRef = useRef<HTMLCanvasElement>(null), frontRef = useRef<HTMLCanvasElement>(null), overRef = useRef<HTMLCanvasElement>(null);
  const dlgRef = useRef<HTMLDialogElement>(null), cardRef = useRef<HTMLDivElement>(null), openerRef = useRef<HTMLElement | null>(null);
  const frontEls = useRef<(HTMLButtonElement | null)[]>([]), backEls = useRef<(HTMLSpanElement | null)[]>([]);
  const suppress = useRef(false), dirty = useRef(true), nRef = useRef(tree.baubles.length), bColorsRef = useRef(tree.baubles.map(b => TREE_BAUBLE_COLORS.find(x => x.id === b.color)?.main ?? TREE_BAUBLE_COLORS[0].main)), onFacingRef = useRef(onFacingChange);
  const insetRef = useRef(inset), layoutRef = useRef<(() => void) | null>(null), faceReqRef = useRef<number | null>(null), seenFaceReq = useRef(faceRequest);
  const [hover, setHover] = useState<Item | null>(null), [open, setOpen] = useState<Item | null>(null);
  const [facing, setFacing] = useState(0);
  const dayKey = useSyncExternalStore(subscribeBangkokDay, bangkokDayKey, () => null);
  const countdown = variant === "full" && dayKey ? countdownFromKey(dayKey) : null;
  const titleId = useId();

  // after every render: counts/data may have changed, so repaint once even if idle (reduced motion)
  useEffect(() => { nRef.current = tree.baubles.length; bColorsRef.current = tree.baubles.map(b => TREE_BAUBLE_COLORS.find(x => x.id === b.color)?.main ?? TREE_BAUBLE_COLORS[0].main); onFacingRef.current = onFacingChange; dirty.current = true;
    if (faceRequest && faceRequest !== seenFaceReq.current) { seenFaceReq.current = faceRequest; faceReqRef.current = faceRequest.index; }
    if (insetRef.current.r !== inset.r || insetRef.current.b !== inset.b) { insetRef.current = inset; layoutRef.current?.(); }
  });
  useEffect(() => { if (slug) void markGiftOpenedAction(slug); }, [slug]);
  useEffect(() => { if (open && dlgRef.current && !dlgRef.current.open) dlgRef.current.showModal(); }, [open]);

  useEffect(() => {
    const root = rootRef.current, cvS = snowRef.current, cvB = backRef.current, cvF = frontRef.current, cvO = overRef.current;
    const sx = cvS?.getContext("2d"), bx = cvB?.getContext("2d"), fx = cvF?.getContext("2d"), ox = cvO?.getContext("2d");
    if (!root || !cvS || !cvB || !cvF || !cvO || !sx || !bx || !fx || !ox) return;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const full = variant === "full", editor = variant === "editor", ct = Math.cos(TILT), st = Math.sin(TILT);
    const rnd = Math.random;

    const NN = 2600, nU = new Float32Array(NN), nA = new Float32Array(NN), nR = new Float32Array(NN), nS = new Float32Array(NN), nC = new Uint8Array(NN);
    for (let i = 0; i < NN; i++) {
      const u = Math.sqrt(rnd()), tier = 0.8 + 0.2 * ((u * 6.2) % 1);
      nU[i] = u; nA[i] = rnd() * TAU; nR[i] = u * tier * (0.78 + 0.22 * Math.sqrt(rnd())); nS[i] = 1.1 + rnd() * 1.6; nC[i] = Math.floor(rnd() * GREENS.length);
    }
    const NL = 150, lPh = Float32Array.from({ length: NL }, () => rnd() * TAU), lSp = Float32Array.from({ length: NL }, () => 1.2 + rnd() * 2.6), lC = Uint8Array.from({ length: NL }, () => Math.floor(rnd() * LIGHTS.length));
    const flakes = Array.from({ length: 160 }, () => ({ x: rnd(), y: rnd(), r: 0.8 + rnd() * 2, v: 0.02 + rnd() * 0.05, ph: rnd() * TAU, a: 0.4 + rnd() * 0.5 }));

    const layers: [HTMLCanvasElement, CanvasRenderingContext2D][] = [[cvS, sx], [cvB, bx], [cvF, fx], [cvO, ox]];
    let W = 0, H = 0, dpr = 1, cx = 0, cy = 0, th = 0, base = 0, F = 1;
    const proj = (x: number, y: number, z: number) => { const zz = z * ct - y * st, k = F / (F - zz); return { x: cx + x * k, y: cy + (y * ct + z * st) * k, z: zz, k }; };
    function layout() {
      if (!root || !cvS || !cvB || !cvF) return;
      W = root.clientWidth; H = root.clientHeight; if (!W || !H) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      for (const [cv, c] of layers) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); c.setTransform(dpr, 0, 0, dpr, 0, 0); }
      const narrow = full && W < 700, { r: ir, b: ib } = insetRef.current;
      if (editor) {
        // fit the tree into the area the floating panel leaves free (below the top bar)
        const aw = Math.max(1, W - ir), ah = Math.max(1, H - ib - EDITOR_TOP - 16);
        th = Math.max(110, Math.min(0.82 * ah, 0.95 * aw)); base = 0.4 * th; cx = aw / 2; cy = EDITOR_TOP + ah / 2;
      } else {
        th = narrow ? 0.46 * H : Math.min(0.62 * H, 0.62 * W);
        base = narrow ? Math.min(0.4 * th, 0.4 * W) : 0.4 * th;
        cx = W / 2; cy = narrow ? 0.55 * H : 0.5 * H;
      }
      F = 2.6 * th;
      const tip = proj(0, -th / 2, 0), floor = proj(0, th / 2, base * 0.6);
      const s = root.style;
      s.setProperty("--cx", `${cx}px`); s.setProperty("--tipy", `${tip.y}px`); s.setProperty("--floory", `${floor.y + 0.03 * th}px`);
      s.setProperty("--xt-ir", `${ir}px`); s.setProperty("--xt-ib", `${ib}px`); s.setProperty("--tt", `${th}px`); s.setProperty("--b", `${Math.max(th * 0.058, 18)}px`);
      dirty.current = true;
    }
    layoutRef.current = layout;
    const ro = new ResizeObserver(layout); ro.observe(root); layout();

    let rot = 0, vel = mq.matches ? 0 : 2.4, faceTarget: number | null = null, t = 0, last = performance.now(), raf = 0;
    let down: { x: number; lx: number } | null = null, dragging = false, lastMove = 0, ptr: { x: number; y: number } | null = null, hoverKey: string | null = null, lastFacing = -1;
    const bState: (boolean | undefined)[] = [];

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!W) return;
      const reduced = mq.matches, dlgOpen = !!dlgRef.current?.open, ae = document.activeElement as HTMLElement | null;
      const paused = dlgOpen || (!!ae && ae !== root && root!.contains(ae) && ae.matches(":focus-visible"));
      if (faceReqRef.current !== null) {
        const i = faceReqRef.current; faceReqRef.current = null;
        if (!dragging && i < nRef.current) {
          const d = ((Math.PI / 2 - treeBaubleAngle(i, nRef.current) - rot + Math.PI) % TAU + TAU) % TAU - Math.PI;
          if (reduced) rot += d; else faceTarget = rot + d;
        }
      }
      if (!dragging) {
        if (dlgOpen) {
          vel = 0;
        } else if (faceTarget !== null) {
          const d = faceTarget - rot; rot += d * Math.min(1, dt * 6); vel = 0;
          if (Math.abs(d) < 0.002) { rot = faceTarget; faceTarget = null; }
        } else {
          const target = paused || reduced ? 0 : hoverKey ? 0.03 : 0.16;
          vel += (target - vel) * (1 - Math.exp(-dt * (paused ? 8 : hoverKey ? 4 : 1.4)));
          rot += vel * dt;
        }
      }
      if (!reduced) t += dt;
      if (reduced && !dragging && !dirty.current && Math.abs(vel) < 0.002 && faceTarget === null) return;
      dirty.current = false;

      // hover: elements move under a still cursor, so ask every frame
      let hk: string | null = null;
      if (ptr && !dlgOpen) for (const e of document.elementsFromPoint(ptr.x, ptr.y)) { const b = (e as HTMLElement).closest?.("[data-xt]") as HTMLElement | null; if (b && root!.contains(b)) { hk = b.dataset.xt ?? null; break; } }
      if (hk !== hoverKey) { hoverKey = hk; if (hk) { const [k, i] = hk.split(":"); setHover({ k: k as Item["k"], i: +i }); } else setHover(null); }
      const card = cardRef.current;
      if (card && ptr && hoverKey) {
        const w = 290, h = card.offsetHeight;
        const x = ptr.x + 18 + w > window.innerWidth - 8 ? ptr.x - 18 - w : ptr.x + 18, y = ptr.y + 18 + h > window.innerHeight - 8 ? ptr.y - 18 - h : ptr.y + 18;
        card.style.transform = `translate3d(${Math.max(8, x)}px,${Math.max(8, y)}px,0)`;
      }

      bx!.clearRect(0, 0, W, H); fx!.clearRect(0, 0, W, H); ox!.clearRect(0, 0, W, H); sx!.clearRect(0, 0, W, H);
      // floor light + trunk
      const fl = proj(0, th / 2, 0);
      bx!.save(); bx!.translate(cx, fl.y + 0.02 * th); bx!.scale(1, 0.2);
      const fg = bx!.createRadialGradient(0, 0, 0, 0, 0, base * 1.25); fg.addColorStop(0, "rgba(246,239,226,.3)"); fg.addColorStop(1, "rgba(246,239,226,0)");
      bx!.fillStyle = fg; bx!.beginPath(); bx!.arc(0, 0, base * 1.25, 0, TAU); bx!.fill(); bx!.restore();
      bx!.save();
      bx!.strokeStyle = "#9b5c26";
      bx!.lineCap = "round";
      bx!.lineWidth = Math.max(1.2, th * 0.005);
      for (let k = -2; k <= 2; k++) {
        const tx = cx + k * th * 0.009;
        bx!.globalAlpha = 0.28 + (2 - Math.abs(k)) * 0.1;
        bx!.beginPath();
        bx!.moveTo(tx, fl.y - th * 0.012);
        bx!.lineTo(tx, fl.y + th * 0.032);
        bx!.stroke();
      }
      bx!.fillStyle = "#c97a34";
      for (let k = 0; k < 7; k++) {
        bx!.globalAlpha = 0.35 + (k % 3) * 0.15;
        bx!.beginPath();
        bx!.arc(cx + ((k % 3) - 1) * th * 0.012, fl.y - th * 0.006 + k * th * 0.006, Math.max(1, th * 0.004), 0, TAU);
        bx!.fill();
      }
      bx!.restore();

      for (let i = 0; i < NN; i++) {
        const r = base * nR[i], a = nA[i] + rot, y = -th / 2 + nU[i] * th, z = r * Math.sin(a);
        const zz = z * ct - y * st, k = F / (F - zz);
        const c = zz < 0 ? bx! : i % 7 === 0 && zz > 0.18 * base ? ox! : fx!;
        c.globalAlpha = 0.28 + 0.72 * Math.min(1, Math.max(0, 0.5 + zz / (2 * base)));
        c.fillStyle = GREENS[nC[i]]; c.beginPath(); c.arc(cx + r * Math.cos(a) * k, cy + (y * ct + z * st) * k, (nS[i] * k) / 2, 0, TAU); c.fill();
      }
      const spiral = (s: number, turns: number, u: number, rr: number) => { const a = s * turns * TAU + rot, r = base * u * rr, y = -th / 2 + u * th, z = r * Math.sin(a); const zz = z * ct - y * st, k = F / (F - zz); return { x: cx + r * Math.cos(a) * k, y: cy + (y * ct + z * st) * k, k, front: zz >= 0 }; };
      fx!.fillStyle = bx!.fillStyle = "#f5c451";
      for (let i = 0; i < 320; i++) { const s = i / 319, p = spiral(s, 3.1, 0.08 + 0.9 * s, 1.0), c = p.front ? fx! : bx!; c.globalAlpha = p.front ? 0.95 : 0.35; c.beginPath(); c.arc(p.x, p.y, 1.5 * p.k, 0, TAU); c.fill(); }
      for (let i = 0; i < NL; i++) {
        const s = i / (NL - 1), p = spiral(s, 5.4, 0.06 + 0.9 * s, 0.97), c = p.front ? fx! : bx!, tw = reduced ? 0.85 : 0.55 + 0.45 * Math.sin(t * lSp[i] + lPh[i]);
        c.fillStyle = LIGHTS[lC[i]]; c.globalAlpha = (p.front ? 1 : 0.35) * tw * 0.22; c.beginPath(); c.arc(p.x, p.y, 3.5 * p.k, 0, TAU); c.fill();
        c.globalAlpha = (p.front ? 1 : 0.35) * tw; c.beginPath(); c.arc(p.x, p.y, 1 * p.k + 0.3, 0, TAU); c.fill();
      }
      bx!.globalAlpha = fx!.globalAlpha = ox!.globalAlpha = 1;

      if (!reduced) {
        sx!.fillStyle = "#fff";
        for (const f of flakes) { f.y += f.v * dt; if (f.y > 1.02) { f.y = -0.02; f.x = rnd(); } sx!.globalAlpha = f.a; sx!.beginPath(); sx!.arc((f.x + Math.sin(t * 0.6 + f.ph) * 0.015) * W, f.y * H, f.r, 0, TAU); sx!.fill(); }
        sx!.globalAlpha = 1;
      }

      // baubles: draw soft additive light halo + twinkling sparkles on canvas, and position HTML hit/label elements
      const n = nRef.current; bState.length = n;
      const orbR = Math.max(th * 0.058, 18);
      for (let i = 0; i < n; i++) {
        const s = treeBaubleS(i, n), u = 0.08 + 0.9 * s, a = treeBaubleAngle(i, n) + rot, r = base * u * 0.86, y = -th / 2 + u * th + 0.022 * th, z = r * Math.sin(a);
        const zz = z * ct - y * st, k = F / (F - zz), isFront = zz >= 0;
        const px = cx + r * Math.cos(a) * k, py = cy + (y * ct + z * st) * k;
        const sc = k * (0.95 + 0.18 * u);
        const c = isFront ? fx! : bx!;
        const col = bColorsRef.current[i] ?? "#f5c451";
        const depth = isFront ? Math.min(1, Math.max(0.35, zz / Math.max(1, r * 0.9))) : 0.35;
        const haloR = orbR * sc * (isFront ? 1.55 : 1.05);
        c.save();
        c.globalCompositeOperation = "lighter";
        const g = c.createRadialGradient(px, py, 0, px, py, haloR);
        g.addColorStop(0, col);
        g.addColorStop(0.45, `${col}66`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        c.globalAlpha = isFront ? 0.42 * depth : 0.18;
        c.fillStyle = g;
        c.beginPath(); c.arc(px, py, haloR, 0, TAU); c.fill();
        if (isFront) {
          c.fillStyle = "#fff6d6";
          for (let sp = 0; sp < 3; sp++) {
            const ang = sp * 2.1 + i * 1.7 + (reduced ? 0 : t * 0.4);
            const dist = orbR * sc * (0.68 + 0.14 * sp);
            const tw = reduced ? 0.75 : 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * (2.1 + sp * 0.7) + i * 1.9 + sp));
            c.globalAlpha = tw * 0.75 * depth;
            c.beginPath(); c.arc(px + Math.cos(ang) * dist, py + Math.sin(ang) * dist, 1.2 * k, 0, TAU); c.fill();
          }
        }
        c.restore();

        const f = frontEls.current[i], b = backEls.current[i]; if (!f || !b) continue;
        const el = isFront ? f : b;
        el.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) translate(-50%,-50%) scale(${sc.toFixed(3)})`;
        el.style.zIndex = String(Math.round(zz + th));
        if (isFront) {
          el.style.filter = depth < 0.7 ? `brightness(${(0.74 + 0.26 * (depth / 0.7)).toFixed(2)}) saturate(${(0.76 + 0.24 * (depth / 0.7)).toFixed(2)})` : "";
        }
        if (bState[i] !== isFront) { bState[i] = isFront; f.style.visibility = isFront ? "visible" : "hidden"; b.style.visibility = isFront ? "hidden" : "visible"; }
      }
      const bestIdx = n > 0 ? facingBaubleIndex(n, rot) : 0;
      if (n > 0 && bestIdx !== lastFacing) {
        lastFacing = bestIdx;
        setFacing(bestIdx);
        onFacingRef.current?.(bestIdx);
      }
    }

    const start = () => { last = performance.now(); raf = requestAnimationFrame(frame); };
    const onVis = () => { cancelAnimationFrame(raf); if (!document.hidden) start(); };
    document.addEventListener("visibilitychange", onVis);
    if (!document.hidden) start();

    const onDown = (e: PointerEvent) => { if ((e.pointerType === "mouse" && e.button !== 0) || dlgRef.current?.open) return; down = { x: e.clientX, lx: e.clientX }; dragging = false; faceTarget = null; };
    const onMove = (e: PointerEvent) => {
      ptr = e.pointerType === "touch" ? null : { x: e.clientX, y: e.clientY }; dirty.current = true;
      if (!down) return;
      if (!dragging && Math.abs(e.clientX - down.x) > 6) { dragging = true; root.setPointerCapture(e.pointerId); root.classList.add("is-dragging"); }
      if (dragging) {
        const now = performance.now(), dx = e.clientX - down.lx, dt = Math.max(0.008, (now - (lastMove || now - 16)) / 1000);
        rot -= dx / base; vel = Math.max(-8, Math.min(8, vel * 0.5 + (-dx / base / dt) * 0.5)); lastMove = now; down.lx = e.clientX;
      }
    };
    const onUp = () => {
      if (dragging) { suppress.current = true; setTimeout(() => { suppress.current = false; }, 0); if (performance.now() - lastMove > 100) vel = 0; }
      down = null; dragging = false; lastMove = 0; root.classList.remove("is-dragging");
    };
    const onLeave = () => { ptr = null; dirty.current = true; };
    const onKey = (e: KeyboardEvent) => {
      if (dlgRef.current?.open || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
      e.preventDefault(); faceTarget = (faceTarget ?? rot) + (e.key === "ArrowLeft" ? 0.5 : -0.5);
    };
    const onFocus = (e: FocusEvent) => {
      const b = (e.target as HTMLElement).closest?.("[data-xt^='b:']") as HTMLElement | null;
      if (!b || !b.matches(":focus-visible")) return;
      const d = ((Math.PI / 2 - treeBaubleAngle(+(b.dataset.xt ?? "b:0").slice(2), nRef.current) - rot + Math.PI) % TAU + TAU) % TAU - Math.PI;
      faceTarget = rot + d; dirty.current = true;
    };
    root.addEventListener("pointerdown", onDown); root.addEventListener("pointermove", onMove); root.addEventListener("pointerup", onUp); root.addEventListener("pointercancel", onUp);
    root.addEventListener("pointerleave", onLeave); root.addEventListener("keydown", onKey); root.addEventListener("focusin", onFocus);
    return () => {
      layoutRef.current = null; cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener("visibilitychange", onVis);
      root.removeEventListener("pointerdown", onDown); root.removeEventListener("pointermove", onMove); root.removeEventListener("pointerup", onUp); root.removeEventListener("pointercancel", onUp);
      root.removeEventListener("pointerleave", onLeave); root.removeEventListener("keydown", onKey); root.removeEventListener("focusin", onFocus);
    };
  }, [variant]);

  const info = (it: Item | null): Info | null => {
    if (!it) return null;
    if (it.k === "b") { const b = tree.baubles[it.i]; if (!b) return null; const c = TREE_BAUBLE_COLORS.find(x => x.id === b.color) ?? TREE_BAUBLE_COLORS[0]; return { k: "b", label: "ลูกบอล", text: b.text, main: c.main, rim: c.rim }; }
    if (it.k === "s") return { k: "s", label: "ดาว · จดหมาย", text: message || "ข้อความหลักของคุณจะอยู่ตรงนี้", main: "#f5c451", rim: "#8c5a08" };
    const src = tree.presents[it.i]; if (!src) return null;
    return { k: "p", label: "ของขวัญ", text: "แตะเพื่อดูรูปในกล่องนี้", main: PRESENTS[it.i % 3].box, rim: PRESENTS[it.i % 3].rib, src };
  };
  const activate = (e: MouseEvent<HTMLElement>, it: Item) => { if (suppress.current) return; openerRef.current = e.currentTarget; setHover(null); setOpen(it); };
  const isHover = (k: Item["k"], i: number) => hover?.k === k && hover.i === i;
  const hi = info(hover), oi = info(open);
  const n = tree.baubles.length;

  return <div ref={rootRef} className={`xt xt--${variant}`} role="group" aria-label="ต้นคริสต์มาส ลากหรือกดลูกศรซ้ายขวาเพื่อหมุน" tabIndex={0}>
    <canvas ref={snowRef} className="xt-cv" aria-hidden="true" />
    <div className="xt-scene">
      <canvas ref={backRef} className="xt-cv" aria-hidden="true" />
      <div className="xt-layer" aria-hidden="true">{tree.baubles.map((b, i) => { const c = TREE_BAUBLE_COLORS.find(x => x.id === b.color) ?? TREE_BAUBLE_COLORS[0]; return <span key={i} ref={el => { backEls.current[i] = el; }} className="xt-bauble xt-bauble--back" style={colorVars(c)}><Face /></span>; })}</div>
      <canvas ref={frontRef} className="xt-cv" aria-hidden="true" />
      <div className="xt-layer">{tree.baubles.map((b, i) => { const c = TREE_BAUBLE_COLORS.find(x => x.id === b.color) ?? TREE_BAUBLE_COLORS[0]; return <button key={i} ref={el => { frontEls.current[i] = el; }} type="button" data-xt={`b:${i}`} aria-haspopup="dialog" aria-label={`ลูกบอล ${i + 1}: ${b.text}`} className={`xt-bauble${isHover("b", i) ? " is-hover" : ""}`} style={colorVars(c)} onClick={e => activate(e, { k: "b", i })}><Face /></button>; })}</div>
      <canvas ref={overRef} className="xt-cv xt-over" aria-hidden="true" />
      <button type="button" data-xt="s:0" aria-haspopup="dialog" aria-label="ดาว: จดหมาย" className={`xt-star${isHover("s", 0) ? " is-hover" : ""}`} onClick={e => activate(e, { k: "s", i: 0 })}><StarSvg className="xt-star-svg" /></button>
      {tree.presents.length ? <div className="xt-presents">{tree.presents.map((_, i) => <button key={i} type="button" data-xt={`p:${i}`} aria-haspopup="dialog" aria-label={`ของขวัญ ${i + 1}`} className={`xt-present${isHover("p", i) ? " is-hover" : ""}`} style={{ "--pb": PRESENTS[i % 3].box, "--pr": PRESENTS[i % 3].rib } as CSSProperties} onClick={e => activate(e, { k: "p", i })}><svg className="xt-present-svg" viewBox="0 0 160 140" aria-hidden="true" focusable="false"><ellipse cx="80" cy="134" rx="64" ry="8" fill="var(--pb)" opacity=".18" /><rect x="14" y="48" width="132" height="84" rx="7" fill="var(--pb)" fillOpacity=".07" stroke="var(--pb)" strokeWidth="2.4" /><rect x="6" y="28" width="148" height="22" rx="6" fill="var(--pb)" fillOpacity=".1" stroke="var(--pb)" strokeWidth="2.4" /><line x1="74" y1="28" x2="74" y2="132" stroke="var(--pr)" strokeWidth="2.2" /><line x1="86" y1="28" x2="86" y2="132" stroke="var(--pr)" strokeWidth="2.2" /><path d="M80 28 C64 8 42 10 46 24 C48 31 66 30 80 28 Z M80 28 C96 8 118 10 114 24 C112 31 94 30 80 28 Z" fill="var(--pr)" fillOpacity=".12" stroke="var(--pr)" strokeWidth="2.2" strokeLinejoin="round" /><circle cx="80" cy="28" r="4" fill="var(--pr)" /><g transform="translate(24 94) rotate(-8)"><rect x="0" y="0" width="28" height="20" rx="3" fill="none" stroke="#f6efe2" strokeOpacity=".7" strokeWidth="1.4" /><line x1="5" y1="7" x2="22" y2="7" stroke="#f6efe2" strokeOpacity=".55" strokeWidth="1.4" /><line x1="5" y1="13" x2="18" y2="13" stroke="#f6efe2" strokeOpacity=".55" strokeWidth="1.4" /></g></svg></button>)}</div> : null}
    </div>
    {variant === "contained" ? <p className="xt-hint" aria-hidden="true">{n} ลูกบอล · ลากเพื่อหมุน แตะเพื่ออ่าน</p> : null}
    {variant === "editor" ? <>
      <div className="xt-intro xt-intro--editor" aria-hidden="true">
        <p className="xt-eyebrow"><span className="xt-dot" />CHRISTMAS · 2026</p>
        <h2 className="xt-heading">
          <span className="xt-line">ถึง <span className="xt-name">{recipient || "คนสำคัญ"}</span>,</span>
          <span className="xt-line">ต้นไม้ต้นนี้</span>
          <span className="xt-line">มีแต่คำของ <span className="xt-name">{sender || "คนพิเศษ"}</span></span>
        </h2>
        <p className="xt-stats">{n} ลูกบอล · {tree.presents.length} ของขวัญ</p>
      </div>
      <footer className="xt-footer xt-footer--editor" aria-hidden="true">
        <p className="xt-hint-long">ลากเพื่อหมุนต้นไม้ · แตะลูกบอลเพื่ออ่าน</p>
      </footer>
    </> : null}
    {variant === "full" ? <>
      <header className="xt-top">
        <Link href="/" className="xt-wordmark">paradisefest</Link>
        {countdown ? (
          <p className="xt-countdown">
            {countdown.christmas ? "สุขสันต์วันคริสต์มาส" : <>อีก <span className="xt-cd-num">{countdown.days}</span> คืนถึงคริสต์มาส</>}
          </p>
        ) : null}
        <Link href="/create/xmas" className="xt-make-link">ทำต้นไม้ของคุณเอง</Link>
      </header>

      <div className="xt-intro">
        <p className="xt-eyebrow"><span className="xt-dot" aria-hidden="true" />CHRISTMAS · 2026</p>
        <h1 className="xt-heading">
          <span className="xt-line">ถึง <span className="xt-name">{recipient || "คนสำคัญ"}</span>,</span>
          <span className="xt-line">ต้นไม้ต้นนี้</span>
          <span className="xt-line">มีแต่คำของ <span className="xt-name">{sender || "คนพิเศษ"}</span></span>
        </h1>
        <p className="xt-sub">แตะลูกบอลแต่ละลูกเพื่ออ่านข้อความ ดาวบนยอดคือจดหมาย</p>
        <p className="xt-stats">{n} ลูกบอล · {tree.presents.length} ของขวัญ</p>
      </div>

      {n > 0 ? (
        <div className="xt-facing">
          <button type="button" className="xt-facing-btn" onClick={e => activate(e, { k: "b", i: facing })}>
            <span className="xt-facing-label">ลูกที่หันมาหาคุณ</span>
            <span key={facing} className="xt-facing-msg">{tree.baubles[facing]?.text}</span>
          </button>
        </div>
      ) : null}

      <footer className="xt-footer">
        <p className="xt-hint-long">ลากเพื่อหมุนต้นไม้ · แตะลูกบอลเพื่ออ่าน</p>
        <p className="xt-hint-short">ปัดเพื่อหมุน · แตะลูกบอล</p>
      </footer>
    </> : null}
    <dialog ref={dlgRef} className="xt-dialog" aria-labelledby={titleId} onClose={() => { setOpen(null); openerRef.current?.focus(); }} onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      {oi ? <div className="xt-dlg">
        <Band info={oi} />
        <button type="button" className="xt-x" aria-label="ปิด" onClick={() => dlgRef.current?.close()}><svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.5 3.5l9 9m0-9l-9 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></button>
        <div className="xt-body">
          <p className="xt-label" id={titleId}>{oi.label}</p>
          {oi.k === "s" ? <p className="xt-to">ถึง {recipient || "คนสำคัญ"}</p> : null}
          {oi.src ? <img className="xt-photo" src={oi.src} alt={`รูปในกล่องของขวัญ ${(open?.i ?? 0) + 1}`} /> : <p className="xt-text">{oi.text}</p>}
          {oi.k === "s" ? <p className="xt-from">จาก {sender || "คุณ"}</p> : null}
          <button type="button" className="xt-close" onClick={() => dlgRef.current?.close()}>ปิด</button>
        </div>
      </div> : null}
    </dialog>
    {hi && !open ? createPortal(<div ref={cardRef} className="xt-card" aria-hidden="true" style={{ transform: "translate3d(-9999px,0,0)" }}><div className="xt-card-in"><Band info={hi} /><div className="xt-body"><p className="xt-label">{hi.label}</p><p className="xt-text xt-clamp">{hi.text}</p></div></div></div>, document.body) : null}
  </div>;
}
