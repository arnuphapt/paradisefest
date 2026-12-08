"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import booths from "@/content/activities/booths.json";
import { stickerLabel, stickerUrl, type ActivityPayload } from "@/lib/activities";
import { downloadCanvas, loadImage } from "./photos";

type PlacedSticker = NonNullable<ActivityPayload["stickers"]>[number];
const clamp01 = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 1000) / 1000;

export function PhotoStrip({
  payload,
  message = "",
  sender = "",
  downloadable = true,
  frame,
  onStickersChange,
}: {
  payload: ActivityPayload;
  message?: string;
  sender?: string;
  downloadable?: boolean;
  frame?: { image: string; stripColor: string };
  onStickersChange?: (stickers: PlacedSticker[]) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  const [dragState, setDragState] = useState<{ index: number; stickers: PlacedSticker[] } | null>(null);
  const activeStickers = useMemo(() => dragState?.stickers ?? payload.stickers ?? [], [dragState?.stickers, payload.stickers]);

  useEffect(() => {
    let cancelled = false;
    async function draw() {
      const ctx = canvas.current?.getContext("2d");
      if (!ctx) return;
      const [photos, stickers, frameImage] = await Promise.all([
        Promise.all((payload.photos ?? []).map(loadImage)),
        Promise.all(activeStickers.map(s => loadImage(stickerUrl(s.group, s.index)).catch(() => null))),
        frame ? loadImage(frame.image).catch(() => null) : Promise.resolve(null),
      ]);
      if (cancelled) return;
      setError("");
      ctx.fillStyle = frame?.stripColor ?? payload.color ?? "#fbd9e8";
      ctx.fillRect(0, 0, 600, 1760);
      for (let i = 0; i < 4; i++) {
        const y = 70 + i * 365;
        ctx.fillStyle = "#fffdfb";
        ctx.fillRect(40, y, 520, 345);
        const image = photos[i];
        if (!image) {
          ctx.fillStyle = "#5b5249";
          ctx.textAlign = "center";
          ctx.font = "24px sans-serif";
          ctx.fillText(`ภาพที่ ${i + 1}`, 300, y + 180);
          continue;
        }
        const scale = Math.max(520 / image.width, 345 / image.height);
        const w = 520 / scale;
        const h = 345 / scale;
        ctx.filter = payload.filter === "mono" ? "grayscale(1)" : payload.filter === "warm" ? "sepia(.3) saturate(1.1)" : "none";
        ctx.drawImage(image, (image.width - w) / 2, (image.height - h) / 2, w, h, 40, y, 520, 345);
        ctx.filter = "none";
      }
      if (frameImage) ctx.drawImage(frameImage, 0, 0, 600, 1760);
      stickers.forEach((image, i) => {
        const s = activeStickers[i];
        if (!s) return;
        const cx = s.x * 600;
        const cy = s.y * 1760;
        if (image) {
          const w = 120;
          const h = (w * image.height) / image.width;
          ctx.drawImage(image, cx - w / 2, cy - h / 2, w, h);
        } else {
          const label = stickerLabel(s.group, s.index);
          ctx.save();
          ctx.font = "bold 20px sans-serif";
          const tw = Math.min(180, ctx.measureText(label).width + 28);
          ctx.fillStyle = "#fffaf0";
          ctx.strokeStyle = "#8a6a2a";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(cx - tw / 2, cy - 22, tw, 44, 22);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#1d1a17";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(label, cx, cy, tw - 16);
          ctx.restore();
        }
      });
      ctx.textAlign = "center";
      ctx.fillStyle = "#1d1a17";
      ctx.font = "28px sans-serif";
      ctx.fillText((message || "วันธรรมดาที่อยากเก็บไว้").slice(0, 30), 300, 1600, 510);
      ctx.font = "22px sans-serif";
      ctx.fillText(sender ? `จาก ${sender}` : "paradisefest", 300, 1660, 500);
    }
    draw().catch(() => {
      if (!cancelled) setError("โหลดรูปไม่ครบ ลองเลือกรูปอีกครั้ง");
    });
    return () => {
      cancelled = true;
    };
  }, [payload, message, sender, frame, activeStickers]);

  function moveSticker(index: number, x: number, y: number, commit: boolean) {
    const base = dragState?.stickers ?? payload.stickers ?? [];
    const next = base.map((s, idx) => (idx === index ? { ...s, x: clamp01(x), y: clamp01(y) } : s));
    if (commit) {
      setDragState(null);
      onStickersChange?.(next);
    } else {
      setDragState({ index, stickers: next });
    }
  }

  function pointToNorm(clientX: number, clientY: number) {
    const el = stageRef.current;
    if (!el || !el.offsetWidth || !el.offsetHeight) return null;
    const rect = el.getBoundingClientRect();
    const dx = clientX - (rect.left + rect.width / 2);
    const dy = clientY - (rect.top + rect.height / 2);
    const m = new DOMMatrix(getComputedStyle(el).transform);
    const det = m.a * m.d - m.b * m.c || 1;
    const lx = (m.d * dx - m.c * dy) / det;
    const ly = (-m.b * dx + m.a * dy) / det;
    return {
      x: clamp01(0.5 + lx / el.offsetWidth),
      y: clamp01(0.5 + ly / el.offsetHeight),
    };
  }

  const booth = booths.find(b => b.id === payload.booth) ?? booths[0];
  return (
    <div className="photo-strip-preview">
      <div className="photo-booth-scene">
        {frame ? null : (
          <figure>
            <img src={booth.image} width={120} height={180} alt="" />
            <figcaption>{booth.label}</figcaption>
          </figure>
        )}
        <div ref={stageRef} className="photo-strip-stage">
          <canvas ref={canvas} width={600} height={1760} aria-label={`แถบรูปสี่ช็อตสำหรับ ${payload.recipient || "คนสำคัญ"}`} />
          {onStickersChange && activeStickers.length > 0 ? (
            <div className="photo-strip-stickers">
              {activeStickers.map((s, i) => {
                const label = stickerLabel(s.group, s.index);
                return (
                  <button
                    key={`${s.group}-${s.index}-${i}`}
                    type="button"
                    className={`photo-strip-sticker-handle${dragState?.index === i ? " is-dragging" : ""}`}
                    style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%` }}
                    aria-label={`สติกเกอร์ ${label} ลากเพื่อย้าย หรือกดลูกศรเพื่อเลื่อน กด Delete เพื่อลบ`}
                    onPointerDown={e => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setDragState({ index: i, stickers: [...(payload.stickers ?? [])] });
                    }}
                    onPointerMove={e => {
                      if (dragState?.index !== i) return;
                      const pt = pointToNorm(e.clientX, e.clientY);
                      if (pt) moveSticker(i, pt.x, pt.y, false);
                    }}
                    onPointerUp={e => {
                      if (dragState?.index !== i) return;
                      const pt = pointToNorm(e.clientX, e.clientY);
                      const target = pt ?? { x: s.x, y: s.y };
                      moveSticker(i, target.x, target.y, true);
                    }}
                    onPointerCancel={() => setDragState(null)}
                    onKeyDown={e => {
                      const step = e.shiftKey ? 0.05 : 0.02;
                      if (e.key === "ArrowLeft") { e.preventDefault(); moveSticker(i, s.x - step, s.y, true); }
                      else if (e.key === "ArrowRight") { e.preventDefault(); moveSticker(i, s.x + step, s.y, true); }
                      else if (e.key === "ArrowUp") { e.preventDefault(); moveSticker(i, s.x, s.y - step, true); }
                      else if (e.key === "ArrowDown") { e.preventDefault(); moveSticker(i, s.x, s.y + step, true); }
                      else if (e.key === "Delete" || e.key === "Backspace") {
                        e.preventDefault();
                        onStickersChange((payload.stickers ?? []).filter((_, idx) => idx !== i));
                      }
                    }}
                  >
                    <span className="sr-only">{label}</span>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
      {error ? <p role="alert">{error}</p> : null}
      {downloadable ? (
        <button
          type="button"
          className="link-ink"
          disabled={payload.photos?.length !== 4 || Boolean(error)}
          onClick={() => {
            if (canvas.current) downloadCanvas(canvas.current, "paradisefest-photo-strip.png");
          }}
        >
          บันทึกรูปแถบ (PNG)
        </button>
      ) : null}
    </div>
  );
}
