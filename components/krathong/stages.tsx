"use client";

// React shells around the three.js scenes. three.js is only imported here through import() inside
// effects, so it loads on the krathong routes and never in other pages' bundles.
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { DEFAULT_LOCATION, decorativeKrathongs, type KrathongBase, type KrathongItem, type KrathongLocation, type YipengConfig, type RiverEntry } from "@/lib/krathong";
import type { KrathongScene, RiverItem, RiverView, SceneMode } from "./krathong-scene";

type Status = "loading" | "ready" | "fail";

const NO_LIT: readonly number[] = [];
const MIN_FLOATERS = 6;
const DECORATIVE = decorativeKrathongs(MIN_FLOATERS);

/** Real krathongs plus the viewer's own; pads with decorative ones so the river is never empty. */
export function composeRiver(others: RiverEntry[], own?: RiverEntry): RiverItem[] {
  const items: RiverItem[] = others.map((entry, i) => ({ id: `r${i}`, entry }));
  DECORATIVE.slice(0, Math.max(0, MIN_FLOATERS - others.length)).forEach((entry, i) => items.push({ id: `d${i}`, entry }));
  if (own) items.push({ id: "own", entry: own, own: true });
  return items;
}

const NO_WEBGL =
  "เครื่องหรือเบราว์เซอร์นี้เปิดฉาก 3 มิติไม่ได้ แต่ยังทำต่อจากแผ่นกระดาษด้านข้างได้ และลิงก์ที่ส่งไปจะแสดงกระทงของคุณบนเครื่องที่เปิดได้";

function StageMessage({ status, yipeng }: { status: Status; yipeng: boolean }) {
  if (status === "ready") return null;
  return status === "fail" ? (
    <p className="kr-stage-msg kr-stage-msg--fail" role="alert">
      {yipeng ? NO_WEBGL.replace("กระทง", "โคม") : NO_WEBGL}
    </p>
  ) : (
    <p className="kr-stage-msg" role="status">
      {yipeng ? "กำลังเตรียมลานวัด..." : "กำลังเตรียมฉากกระทง..."}
    </p>
  );
}

export interface KrathongStageProps {
  /** "edit": close editor view. "light": same view, fire items are lit with the lighter. "river": wide view, all lit. */
  mode: SceneMode;
  base: KrathongBase;
  location: KrathongLocation;
  /** Chiang Mai only: the Yi Peng lamp/lantern shown instead of the krathong. */
  yipeng?: YipengConfig;
  items: readonly KrathongItem[];
  selected: number;
  /** Indices of lit fire items (light mode). Optional: omitted = none. */
  lit?: readonly number[];
  onLight?(index: number): void;
  /** Everyone else's krathongs (shown in river mode). */
  others: RiverItem[];
  ownName: string;
  ownWish: string;
  /** River camera preset (river mode). Default "normal". */
  view?: RiverView;
  summary: string;
  onSelect(index: number): void;
  onMoveEnd(index: number, x: number, z: number): void;
  onNudge(dx: number, dz: number): void;
}

/** One persistent scene for every step: mounted once, `mode` only moves the camera and the own krathong. */
export function KrathongStage(props: KrathongStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<KrathongScene | null>(null);
  const latest = useRef(props);
  const [status, setStatus] = useState<Status>("loading");
  const descId = useId();
  const river = props.mode === "river";

  useEffect(() => {
    latest.current = props;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const overlay = overlayRef.current;
    if (!canvas || !overlay) return;
    let cancelled = false;
    let scene: KrathongScene | null = null;
    import("./krathong-scene")
      .then((m) => {
        if (cancelled) return;
        const p = latest.current;
        scene = m.createKrathongScene(canvas, overlay, {
          mode: p.mode,
          location: p.location,
          handlers: {
            onSelect: (i) => latest.current.onSelect(i),
            onMoveEnd: (i, x, z) => latest.current.onMoveEnd(i, x, z),
            onLight: (i) => latest.current.onLight?.(i),
            onLost: () => setStatus("fail"),
          },
        });
        sceneRef.current = scene;
        scene.setYipeng(p.yipeng ?? null);
        scene.setOwn(p.base, p.items, p.selected);
        scene.setLit(p.lit ?? NO_LIT);
        scene.setOthers(p.others);
        scene.setOwnInfo(p.ownName, p.ownWish);
        return scene.warmup().then(() => !cancelled && setStatus("ready"));
      })
      .catch(() => !cancelled && setStatus("fail"));
    return () => {
      cancelled = true;
      scene?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.setOwn(props.base, props.items, props.selected);
  }, [props.base, props.items, props.selected, status]);

  useEffect(() => {
    sceneRef.current?.setYipeng(props.yipeng ?? null);
  }, [props.yipeng, status]);

  useEffect(() => {
    sceneRef.current?.setLocation(props.location);
  }, [props.location, status]);

  useEffect(() => {
    sceneRef.current?.setLit(props.lit ?? NO_LIT);
  }, [props.lit, status]);

  useEffect(() => {
    sceneRef.current?.setOthers(props.others);
  }, [props.others, status]);

  useEffect(() => {
    sceneRef.current?.setOwnInfo(props.ownName, props.ownWish);
  }, [props.ownName, props.ownWish, status]);

  useEffect(() => {
    sceneRef.current?.setView(props.view ?? "normal");
  }, [props.view, status]);

  useEffect(() => {
    sceneRef.current?.setMode(props.mode);
  }, [props.mode, status]);

  const onKeyDown = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const step = 0.05;
    const d: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const v = d[e.key];
    if (!v) return;
    e.preventDefault();
    props.onNudge(v[0], v[1]);
  };

  return (
    <div className={`kr-stage ${river ? "kr-stage--river" : "kr-stage--editor"}`}>
      <canvas
        ref={canvasRef}
        className="kr-canvas"
        tabIndex={river ? -1 : 0}
        role={river ? "img" : undefined}
        aria-label={
          river
            ? props.yipeng
              ? "ลานวัดเชียงใหม่ยามค่ำคืนที่มีโคมและผางประทีปหลายดวง"
              : "แม่น้ำยามค่ำคืนที่มีกระทงลอยอยู่หลายใบ"
            : props.mode === "light"
              ? "ฉาก 3 มิติสำหรับจุดเทียน เลื่อนเมาส์หรือลากนิ้วเพื่อถือไฟแช็ก กดค้างใกล้ไส้เทียนหรือปลายธูปเพื่อจุด หรือใช้ปุ่มจุดให้ทั้งหมดด้านข้าง"
              : props.yipeng
                ? "ฉาก 3 มิติของลานวัดเชียงใหม่ ลากพื้นที่ว่างเพื่อหมุนดู"
                : "ฉาก 3 มิติสำหรับแต่งกระทง ลากพื้นที่ว่างเพื่อหมุนดู ลากของตกแต่งเพื่อย้าย หรือเลือกชิ้นแล้วใช้ปุ่มลูกศรเลื่อน"
        }
        aria-describedby={descId}
        onKeyDown={river ? undefined : onKeyDown}
      />
      <div ref={overlayRef} className="kr-overlay" aria-hidden="true" />
      <p id={descId} className="sr-only">
        {props.summary}
      </p>
      <StageMessage status={status} yipeng={!!props.yipeng} />
    </div>
  );
}

export interface RiverStageProps {
  items: RiverItem[];
  summary: string;
}

const NOOP = () => undefined;

/** River-only view (reveal page): the entry flagged `own` is the viewer's krathong, the rest drift past it. */
export function RiverStage({ items, summary }: RiverStageProps) {
  const own = items.find((i) => i.own);
  const others = useMemo(() => items.filter((i) => !i.own), [items]);
  return (
    <KrathongStage
      mode="river"
      base={own?.entry.payload.base ?? "banana"}
      location={own?.entry.payload.location ?? DEFAULT_LOCATION}
      yipeng={own?.entry.payload.yipeng}
      items={own?.entry.payload.items ?? EMPTY_ITEMS}
      selected={-1}
      others={others}
      ownName={own?.entry.name ?? ""}
      ownWish={own?.entry.wish ?? ""}
      summary={summary}
      onSelect={NOOP}
      onMoveEnd={NOOP}
      onNudge={NOOP}
    />
  );
}

const EMPTY_ITEMS: readonly KrathongItem[] = [];
