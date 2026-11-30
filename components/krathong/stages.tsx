"use client";

// React shells around the three.js scenes. three.js is only imported here through import() inside
// effects, so it loads on the krathong routes and never in other pages' bundles.
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { decorativeKrathongs, type KrathongBase, type KrathongItem, type RiverEntry } from "@/lib/krathong";
import type { EditorScene } from "./editor-scene";
import type { RiverItem, RiverScene } from "./river-scene";

type Status = "loading" | "ready" | "fail";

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
  "เบราว์เซอร์หรืออุปกรณ์นี้เปิดฉาก 3 มิติไม่ได้ ยังใช้แผ่นกระดาษด้านข้างทำงานต่อได้ตามปกติ และลิงก์ที่ส่งจะแสดงกระทงของคุณบนอุปกรณ์ที่รองรับ";

function StageMessage({ status }: { status: Status }) {
  if (status === "ready") return null;
  return status === "fail" ? (
    <p className="kr-stage-msg kr-stage-msg--fail" role="alert">
      {NO_WEBGL}
    </p>
  ) : (
    <p className="kr-stage-msg" role="status">
      กำลังเตรียมฉากกระทง...
    </p>
  );
}

export interface EditorStageProps {
  base: KrathongBase;
  items: readonly KrathongItem[];
  selected: number;
  summary: string;
  onSelect(index: number): void;
  onMoveEnd(index: number, x: number, z: number): void;
  onNudge(dx: number, dz: number): void;
}

export function EditorStage(props: EditorStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<EditorScene | null>(null);
  const latest = useRef(props);
  const [status, setStatus] = useState<Status>("loading");
  const descId = useId();

  useEffect(() => {
    latest.current = props;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    let scene: EditorScene | null = null;
    import("./editor-scene")
      .then((m) => {
        if (cancelled) return;
        scene = m.createEditor(canvas, {
          onSelect: (i) => latest.current.onSelect(i),
          onMoveEnd: (i, x, z) => latest.current.onMoveEnd(i, x, z),
          onLost: () => setStatus("fail"),
        });
        sceneRef.current = scene;
        const p = latest.current;
        scene.sync(p.base, p.items, p.selected);
        setStatus("ready");
      })
      .catch(() => !cancelled && setStatus("fail"));
    return () => {
      cancelled = true;
      scene?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.sync(props.base, props.items, props.selected);
  }, [props.base, props.items, props.selected, status]);

  const onKeyDown = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const step = 0.05;
    const d: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const v = d[e.key];
    if (!v) return;
    e.preventDefault();
    props.onNudge(v[0], v[1]);
  };

  return (
    <div className="kr-stage kr-stage--editor">
      <canvas
        ref={canvasRef}
        className="kr-canvas"
        tabIndex={0}
        aria-label="ฉาก 3 มิติสำหรับแต่งกระทง ลากพื้นที่ว่างเพื่อหมุนดู ลากของตกแต่งเพื่อย้าย หรือเลือกชิ้นแล้วใช้ปุ่มลูกศรเลื่อน"
        aria-describedby={descId}
        onKeyDown={onKeyDown}
      />
      <p id={descId} className="sr-only">
        {props.summary}
      </p>
      <StageMessage status={status} />
    </div>
  );
}

export interface RiverStageProps {
  items: RiverItem[];
  summary: string;
}

export function RiverStage({ items, summary }: RiverStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<RiverScene | null>(null);
  const latest = useRef(items);
  const [status, setStatus] = useState<Status>("loading");
  const descId = useId();

  useEffect(() => {
    latest.current = items;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const overlay = overlayRef.current;
    if (!canvas || !overlay) return;
    let cancelled = false;
    let scene: RiverScene | null = null;
    import("./river-scene")
      .then((m) => {
        if (cancelled) return;
        scene = m.createRiver(canvas, overlay, {
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          onLost: () => setStatus("fail"),
        });
        sceneRef.current = scene;
        scene.setItems(latest.current);
        setStatus("ready");
      })
      .catch(() => !cancelled && setStatus("fail"));
    return () => {
      cancelled = true;
      scene?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.setItems(items);
  }, [items, status]);

  return (
    <div className="kr-stage kr-stage--river">
      <canvas ref={canvasRef} className="kr-canvas" role="img" aria-label="แม่น้ำยามค่ำคืนที่มีกระทงลอยอยู่หลายใบ" aria-describedby={descId} />
      <div ref={overlayRef} className="kr-overlay" aria-hidden="true" />
      <p id={descId} className="sr-only">
        {summary}
      </p>
      <StageMessage status={status} />
    </div>
  );
}
