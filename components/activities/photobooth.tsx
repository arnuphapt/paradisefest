"use client";
import { useEffect, useRef, useState } from "react";
import booths from "@/content/activities/booths.json";
import groups from "@/content/activities/stickerGroups.json";
import { type ActivityPayload } from "@/lib/activities";
import { Button } from "@/components/ui/button";
import { ChoiceMenu } from "./choice-menu";
import { ColorChoices } from "./model-options";
import { downloadCanvas, loadImage, readGiftPhoto } from "./photos";
const stickerUrl = (group: string, index: number) => `/gift-assets/photobooth/assets/images/booth-props/${group}${String(index).padStart(2, "0")}.webp`;

export function PhotoStrip({ payload, message = "", sender = "", downloadable = true }: { payload: ActivityPayload; message?: string; sender?: string; downloadable?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null), [error, setError] = useState("");
  useEffect(() => {
    let cancelled = false;
    async function draw() {
      const ctx = canvas.current?.getContext("2d"); if (!ctx) return;
      const photos = await Promise.all((payload.photos ?? []).map(loadImage)), stickers = await Promise.all((payload.stickers ?? []).map(s => loadImage(stickerUrl(s.group, s.index))));
      if (cancelled) return; setError(""); ctx.fillStyle = payload.color ?? "#fbd9e8"; ctx.fillRect(0, 0, 600, 1760);
      for (let i = 0; i < 4; i++) { const y = 70 + i * 365; ctx.fillStyle = "#fffdfb"; ctx.fillRect(40, y, 520, 345); const image = photos[i]; if (!image) { ctx.fillStyle = "#5b5249"; ctx.textAlign = "center"; ctx.font = "24px sans-serif"; ctx.fillText(`ภาพที่ ${i + 1}`, 300, y + 180); continue; } const scale = Math.max(520 / image.width, 345 / image.height), w = 520 / scale, h = 345 / scale; ctx.filter = payload.filter === "mono" ? "grayscale(1)" : payload.filter === "warm" ? "sepia(.3) saturate(1.1)" : "none"; ctx.drawImage(image, (image.width - w) / 2, (image.height - h) / 2, w, h, 40, y, 520, 345); ctx.filter = "none"; }
      stickers.forEach((image, i) => { const s = payload.stickers![i], w = 120, h = w * image.height / image.width; ctx.drawImage(image, s.x * 600 - w / 2, s.y * 1760 - h / 2, w, h); });
      ctx.textAlign = "center"; ctx.fillStyle = "#1d1a17"; ctx.font = "28px sans-serif"; ctx.fillText((message || "วันธรรมดาที่อยากเก็บไว้").slice(0, 30), 300, 1600, 510); ctx.font = "22px sans-serif"; ctx.fillText(sender ? `จาก ${sender}` : "paradisefest", 300, 1660, 500);
    }
    draw().catch(() => { if (!cancelled) setError("โหลดรูปไม่ครบ ลองเลือกรูปอีกครั้ง"); }); return () => { cancelled = true; };
  }, [payload, message, sender]);
  const booth = booths.find(b => b.id === payload.booth) ?? booths[0];
  return <div className="photo-strip-preview"><div className="photo-booth-scene"><figure><img src={booth.image} width={120} height={180} alt="" /><figcaption>{booth.label}</figcaption></figure><canvas ref={canvas} width={600} height={1760} aria-label={`แถบรูปสี่ช็อตสำหรับ ${payload.recipient || "คนสำคัญ"}`} /></div>{error ? <p role="alert">{error}</p> : null}{downloadable ? <button type="button" className="link-ink" disabled={payload.photos?.length !== 4 || Boolean(error)} onClick={() => { if (canvas.current) downloadCanvas(canvas.current, "paradisefest-photo-strip.png"); }}>บันทึกแถบรูป</button> : null}</div>;
}
export function BoothOptions({ value, onChange }: { value: ActivityPayload; onChange(value: ActivityPayload): void }) {
  const video = useRef<HTMLVideoElement>(null), stream = useRef<MediaStream | null>(null), latest = useRef(value), mounted = useRef(true);
  const [camera, setCamera] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState(""), [group, setGroup] = useState("b"); latest.current = value;
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; stream.current?.getTracks().forEach(t => t.stop()); }; }, []);
  async function start() { setError(""); setBusy(true); try { if (!navigator.mediaDevices?.getUserMedia) throw new Error("Camera unavailable"); stream.current?.getTracks().forEach(t => t.stop()); const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: 640, height: 480 }, audio: false }); if (!mounted.current) { s.getTracks().forEach(t => t.stop()); return; } stream.current = s; if (video.current) { video.current.srcObject = s; await video.current.play(); } if (mounted.current) setCamera(true); } catch { if (mounted.current) setError("เปิดกล้องไม่ได้ ตรวจสิทธิ์กล้อง หรือเลือกอัปโหลดรูปแทนได้เลย"); } finally { if (mounted.current) setBusy(false); } }
  async function capture() {
    if (!video.current?.videoWidth || (latest.current.photos?.length ?? 0) >= 4 || busy) return;
    setBusy(true);
    try {
      const c = document.createElement("canvas"); c.width = 480; c.height = 360; const ctx = c.getContext("2d")!, v = video.current;
      const scale = Math.max(480 / v.videoWidth, 360 / v.videoHeight), w = 480 / scale, h = 360 / scale;
      ctx.translate(480, 0); ctx.scale(-1, 1); ctx.drawImage(v, (v.videoWidth - w) / 2, (v.videoHeight - h) / 2, w, h, 0, 0, 480, 360);
      const blob = await new Promise<Blob | null>(resolve => c.toBlob(resolve, "image/jpeg", .8));
      if (blob) { const photo = await readGiftPhoto(new File([blob], "capture.jpg", { type: "image/jpeg" })); if (mounted.current) { const photos = [...(latest.current.photos ?? []), photo].slice(0, 4); onChange({ ...latest.current, photos }); if (photos.length === 4) { stream.current?.getTracks().forEach(t => t.stop()); setCamera(false); } } }
    } finally { if (mounted.current) setBusy(false); }
  }
  return <><fieldset className="activity-fieldset"><legend>เลือกตู้ของเรา</legend><div className="booth-library">{booths.map(b => <button type="button" key={b.id} aria-pressed={value.booth === b.id} onClick={() => onChange({ ...value, booth: b.id })}><img src={b.image} alt="" width={72} height={96} loading="lazy" /><span>{b.label}</span></button>)}</div></fieldset>
    <fieldset className="activity-fieldset"><legend>รูปของเรา <span>({value.photos?.length ?? 0}/4)</span></legend><video ref={video} className={camera ? "booth-camera" : "booth-camera booth-camera--off"} muted playsInline autoPlay aria-label="ภาพจากกล้องของคุณ" /><div className="activity-inline"><Button variant="secondary" disabled={busy || (value.photos?.length ?? 0) >= 4} onClick={camera ? () => { capture().catch(() => setError("ถ่ายรูปไม่สำเร็จ ลองอีกครั้ง")); } : start}>{busy ? "กำลังเปิดกล้อง…" : camera ? "ถ่ายภาพนี้" : "เปิดกล้อง"}</Button>{camera ? <button type="button" className="link-ink" onClick={() => { stream.current?.getTracks().forEach(t => t.stop()); stream.current = null; setCamera(false); }}>ปิดกล้อง</button> : null}<label className="activity-upload">เลือกรูปจากเครื่อง<input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy} onChange={async e => { const files = Array.from(e.target.files ?? []); e.target.value = ""; setError(""); setBusy(true); try { const photos = await Promise.all(files.slice(0, 4 - (latest.current.photos?.length ?? 0)).map(readGiftPhoto)); onChange({ ...latest.current, photos: [...(latest.current.photos ?? []), ...photos] }); } catch (e) { setError(e instanceof Error ? e.message : "เตรียมรูปไม่สำเร็จ"); } finally { setBusy(false); } }} /></label></div><div className="booth-thumbnails">{value.photos?.map((photo, i) => <div key={i}><img src={photo} alt={`ภาพที่ ${i + 1}`} /><button type="button" aria-label={`ลบภาพที่ ${i + 1}`} onClick={() => onChange({ ...value, photos: value.photos?.filter((_, n) => i !== n) })}>ถ่ายใหม่</button></div>)}</div>{error ? <p className="activity-error" role="alert">{error}</p> : null}</fieldset>
    <fieldset className="activity-fieldset"><legend>แต่งแถบรูป</legend><ColorChoices value={value.color} onChange={color => onChange({ ...value, color })} /><div className="activity-choices">{([{ id: "none", label: "สีจริง" }, { id: "mono", label: "ขาวดำ" }, { id: "warm", label: "ฟิล์มอุ่น" }] as const).map(f => <button type="button" key={f.id} aria-pressed={value.filter === f.id} onClick={() => onChange({ ...value, filter: f.id })}>{f.label}</button>)}</div><ChoiceMenu label={"ชุดสติกเกอร์"} value={group} onChange={setGroup} options={groups.map(g => ({ value: g.k, label: g.th }))} /><div className="sticker-library">{Array.from({ length: 12 }, (_, i) => <button type="button" key={`${group}${i}`} aria-label={`เพิ่มสติกเกอร์ ${i + 1}`} disabled={(value.stickers?.length ?? 0) >= 12} onClick={() => onChange({ ...value, stickers: [...(value.stickers ?? []), { group, index: i + 1, x: .18 + ((value.stickers?.length ?? 0) % 3) * .32, y: .88 - Math.floor((value.stickers?.length ?? 0) / 3) * .21 }] })}><img src={stickerUrl(group, i + 1)} alt="" width={72} height={72} loading="lazy" /></button>)}</div>{value.stickers?.length ? <button type="button" className="link-ink" onClick={() => onChange({ ...value, stickers: value.stickers?.slice(0, -1) })}>เอาสติกเกอร์ล่าสุดออก</button> : null}</fieldset>
  </>;
}
