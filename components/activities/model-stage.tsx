"use client";
import { useEffect, useRef, useState } from "react";
import type { ActivityPayload, ActivityType } from "@/lib/activities";
import type { createGiftScene } from "./gift-scene";
import { useActivityEditor } from "./editor-context";
import { encode } from "uqr";
import { loadImage } from "./photos";
export function ModelStage({ type, payload, blown = false, boxed = false, boxPhase = 0, shakeCount = 0, unboxCount = 0, onUnboxed, sharePath }: { type: ActivityType; payload: ActivityPayload; blown?: boolean; boxed?: boolean; boxPhase?: number; shakeCount?: number; unboxCount?: number; onUnboxed?: () => void; sharePath?: string }) {
  const editor = useActivityEditor(), editorRef = useRef(editor);
  const [recording, setRecording] = useState(false), [exportError, setExportError] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null), scene = useRef<ReturnType<typeof createGiftScene> | null>(null), latest = useRef({ type, payload, blown, boxed, boxPhase, unboxCount }), unboxedRef = useRef(onUnboxed);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading"), [retry, setRetry] = useState(0);
  useEffect(() => { editorRef.current = editor; unboxedRef.current = onUnboxed; latest.current = { type, payload, blown, boxed, boxPhase, unboxCount }; });
  useEffect(() => {
    if (!canvas.current) return;
    let cancelled = false; const element = canvas.current;
    const fail = () => { if (!cancelled) setStatus("error"); }; element.addEventListener("gift-stage-error", fail);
    const unboxed = () => unboxedRef.current?.(); element.addEventListener("gift-unboxed", unboxed);
    import("./gift-scene").then(async m => {
      if (cancelled) return; const s = m.createGiftScene(element); scene.current = s;
      const p = latest.current; await s.update(p.type, p.payload, p.blown, p.boxed, p.boxPhase); const e = editorRef.current; s.setEditing(e ? { tools: e.tools, commit: e.commit } : null); if (!cancelled) setStatus("ready"); if (latest.current.unboxCount > 0) s.unbox();
    }).catch(fail);
    return () => { cancelled = true; element.removeEventListener("gift-stage-error", fail); element.removeEventListener("gift-unboxed", unboxed); scene.current?.dispose(); scene.current = null; };
  }, [retry]);
  useEffect(() => {
    if (!scene.current) return;
    let current = true; setStatus("loading");
    scene.current.update(type, payload, blown, boxed, boxPhase).then(() => {
      if (!current) return;
      setStatus("ready");
      if (latest.current.unboxCount > 0) scene.current?.unbox();
    }).catch(() => { if (current) setStatus("error"); });
    return () => { current = false; };
  }, [type, payload, blown, boxed, boxPhase]);
  useEffect(() => { scene.current?.setEditing(editor ? { tools: editor.tools, commit: editor.commit } : null); }, [editor]);
  useEffect(() => { if (shakeCount > 0) scene.current?.shake(); }, [shakeCount]);
  useEffect(() => { if (unboxCount > 0) scene.current?.unbox(); }, [unboxCount]);
  const download = (url: string, name: string) => { const anchor = document.createElement("a"); anchor.href = url; anchor.download = name; anchor.click(); };
  async function downloadSnapshot() {
    const url = scene.current?.snapshot(); if (!url) return;
    if (!sharePath) { download(url, `paradisefest-${type}.png`); return; }
    const image = await loadImage(url), card = document.createElement("canvas"); card.width = 1200; card.height = 1500;
    const ctx = card.getContext("2d")!; ctx.fillStyle = "#fdfdfb"; ctx.fillRect(0, 0, 1200, 1500);
    const scale = Math.min(1080 / image.naturalWidth, 1080 / image.naturalHeight), width = image.naturalWidth * scale, height = image.naturalHeight * scale;
    ctx.drawImage(image, (1200 - width) / 2, 60 + (1080 - height) / 2, width, height);
    ctx.fillStyle = "#1d1a17"; ctx.font = `48px ${getComputedStyle(document.querySelector("h1") ?? document.body).fontFamily}`; ctx.textAlign = "left";
    ctx.fillText("paradisefest", 72, 1220); ctx.font = "28px sans-serif"; ctx.fillText("ส่งความรู้สึกดี ๆ ให้คนสำคัญ", 72, 1290);
    const qr = encode(`${location.origin}${sharePath}`, { ecc: "M", border: 2 }), pixel = Math.floor(260 / qr.size), offsetX = 870, offsetY = 1170;
    ctx.fillStyle = "#ffffff"; ctx.fillRect(offsetX, offsetY, qr.size * pixel, qr.size * pixel); ctx.fillStyle = "#1d1a17";
    qr.data.forEach((row, y) => row.forEach((dark, x) => { if (dark) ctx.fillRect(offsetX + x * pixel, offsetY + y * pixel, pixel, pixel); }));
    download(card.toDataURL("image/png"), `paradisefest-${type}-card.png`);
  }
  return <><div className="activity-model">
    <canvas ref={canvas} tabIndex={0} aria-label="ตัวอย่างของขวัญสามมิติ ใช้เมาส์หรือนิ้วลากเพื่อหมุน และเลื่อนเพื่อซูม" />
    {status === "loading" ? <p className="activity-model-status" role="status">กำลังจัดของขวัญให้คุณ…</p> : null}
    {status === "error" ? <div className="activity-model-status" role="alert"><p>เปิดตัวอย่างสามมิติไม่ได้ ลองโหลดอีกครั้ง หรือเปิดด้วยเบราว์เซอร์ที่รองรับ WebGL</p><button type="button" className="link-ink" onClick={() => { setStatus("loading"); setRetry(v => v + 1); }}>ลองอีกครั้ง</button></div> : null}
    <span className="activity-model-hint">ลากเพื่อหมุนดูรอบ ๆ</span>
  </div><div className="activity-model-controls" role="group" aria-label="ควบคุมมุมมองสามมิติ"><button type="button" onClick={() => scene.current?.orbit(-.3)}>หมุนซ้าย</button><button type="button" onClick={() => scene.current?.orbit(.3)}>หมุนขวา</button><button type="button" onClick={() => scene.current?.zoom(.85)}>ซูมเข้า</button><button type="button" onClick={() => scene.current?.zoom(1.15)}>ซูมออก</button></div><div className="activity-model-exports"><button type="button" onClick={() => scene.current?.viewTop()}>มองจากด้านบน</button><button type="button" disabled={status !== "ready" || recording} onClick={() => { void downloadSnapshot().catch(() => setExportError("Image export failed")); }}>บันทึกรูป</button><button type="button" disabled={status !== "ready" || recording} onClick={async () => { setRecording(true); setExportError(""); try { const blob = await scene.current?.record(); if (blob) { const url = URL.createObjectURL(blob); download(url, `paradisefest-${type}.webm`); setTimeout(() => URL.revokeObjectURL(url), 5000); } } catch { setExportError("Video unavailable in this browser"); } finally { setRecording(false); } }}>{recording ? "กำลังบันทึก…" : "บันทึกวิดีโอ"}</button>{type === "cake" && blown ? <button type="button" onClick={() => { void scene.current?.slice(); }}>ตัดเค้ก / คืนชิ้นเค้ก</button> : null}</div>{exportError ? <p role="alert" className="activity-error">{exportError}</p> : null}</>;
}
