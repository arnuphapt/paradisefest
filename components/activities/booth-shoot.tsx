"use client";
import { useEffect, useRef, useState } from "react";
import xmasFrames from "@/content/activities/xmas-frames.json";
import type { XmasBooth } from "@/lib/activities";
import { Button } from "@/components/ui/button";
import { readGiftPhoto } from "./photos";

const FILTERS = [["none", "สีจริง"], ["mono", "ขาวดำ"], ["warm", "ฟิล์มอุ่น"]] as const;
const CSS_FILTER = { none: "none", mono: "grayscale(1)", warm: "sepia(.3) saturate(1.1)" } as const;
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
// same 520x345 window the strip crops each shot to (PhotoStrip), captured a little larger
const W = 600, H = 400;

function cameraMessage(err: unknown) {
  const name = err instanceof DOMException ? err.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") return "ยังไม่ได้รับสิทธิ์ใช้กล้อง เปิดสิทธิ์กล้องในเบราว์เซอร์แล้วลองอีกครั้ง หรืออัปโหลดรูปแทนได้เลย";
  if (name === "NotFoundError" || name === "OverconstrainedError") return "ไม่พบกล้องในอุปกรณ์นี้ อัปโหลดรูปแทนได้เลย";
  return "เปิดกล้องไม่ได้ ลองอีกครั้ง หรืออัปโหลดรูปแทนได้เลย";
}

/** Step 1: camera-first booth. Owns the MediaStream: it is stopped on unmount, so leaving this step (or the 4th shot) releases the camera. */
export function BoothShoot({ booth, onBooth, onPhoto, onPrint, say }: {
  booth: XmasBooth;
  onBooth(patch: Partial<XmasBooth>): void;
  onPhoto(slot: number, dataUrl: string): void;
  onPrint(): void;
  say(text: string): void;
}) {
  const photos = booth.photos;
  const [cam, setCam] = useState<"idle" | "starting" | "live" | "error">("idle");
  const [mirror, setMirror] = useState(true);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [deviceId, setDeviceId] = useState("");
  const [shooting, setShooting] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const [count, setCount] = useState(0);
  const [flash, setFlash] = useState(0);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const camReq = useRef(0), run = useRef(0), alive = useRef(true);
  const photosRef = useRef(photos), mirrorRef = useRef(mirror);
  useEffect(() => { photosRef.current = photos; mirrorRef.current = mirror; });

  const stopStream = () => { streamRef.current?.getTracks().forEach(t => t.stop()); streamRef.current = null; };

  async function start(id?: string) {
    const req = ++camReq.current;
    setCam("starting"); setError("");
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("unsupported");
      stopStream();
      const video: MediaTrackConstraints = { ...(id ? { deviceId: { exact: id } } : { facingMode: "user" }), width: { ideal: 1280 }, height: { ideal: 720 } };
      const stream = await navigator.mediaDevices.getUserMedia({ video, audio: false });
      if (!alive.current || camReq.current !== req) { stream.getTracks().forEach(t => t.stop()); return; }
      streamRef.current = stream;
      const settings = stream.getVideoTracks()[0]?.getSettings();
      setMirror(settings?.facingMode !== "environment");
      setDeviceId(settings?.deviceId ?? id ?? "");
      const el = videoRef.current;
      if (el) { el.srcObject = stream; await el.play().catch(() => {}); }
      // labels/ids are only listed after permission; more than one camera shows the switch button
      const all = await navigator.mediaDevices.enumerateDevices().catch(() => []);
      if (!alive.current || camReq.current !== req) return;
      setDevices(all.filter(d => d.kind === "videoinput"));
      setCam("live");
    } catch (err) {
      if (alive.current && camReq.current === req) { stopStream(); setCam("error"); setError(cameraMessage(err)); }
    }
  }

  useEffect(() => {
    alive.current = true;
    // no extra prompt on load: auto-start only when the permission is already granted, otherwise wait for the "เปิดกล้อง" tap
    navigator.permissions?.query({ name: "camera" as PermissionName }).then(r => { if (r.state === "granted" && alive.current) void start(); }).catch(() => {});
    return () => { alive.current = false; camReq.current++; run.current++; stopStream(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function grab() {
    const v = videoRef.current;
    if (!v?.videoWidth) throw new Error("no frame");
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const ctx = c.getContext("2d")!;
    const s = Math.max(W / v.videoWidth, H / v.videoHeight), sw = W / s, sh = H / s;
    if (mirrorRef.current) { ctx.translate(W, 0); ctx.scale(-1, 1); }
    ctx.drawImage(v, (v.videoWidth - sw) / 2, (v.videoHeight - sh) / 2, sw, sh, 0, 0, W, H);
    const blob = await new Promise<Blob | null>(resolve => c.toBlob(resolve, "image/jpeg", 0.85));
    if (!blob) throw new Error("capture failed");
    return readGiftPhoto(new File([blob], "capture.jpg", { type: "image/jpeg" }));
  }

  async function shoot(slots: number[]) {
    if (cam !== "live" || shooting || !slots.length) return;
    const me = ++run.current;
    const wasFull = photosRef.current.length === 4;
    let filled = photosRef.current.length;
    setShooting(true); setError("");
    try {
      for (const [i, slot] of slots.entries()) {
        setActive(slot); say(`ถ่ายภาพที่ ${slot + 1} จาก 4 เตรียมยิ้มนะ`);
        for (let n = 3; n >= 1; n--) {
          setCount(n); say(String(n));
          await sleep(1000);
          if (run.current !== me) return;
        }
        setCount(0);
        const url = await grab();
        if (run.current !== me) return;
        setFlash(f => f + 1); onPhoto(slot, url);
        if (slot === filled) filled++;
        say(`ถ่ายภาพที่ ${slot + 1} จาก 4 แล้ว`);
        if (i < slots.length - 1) { await sleep(900); if (run.current !== me) return; }
      }
      if (!wasFull && filled === 4) { await sleep(700); if (run.current === me) onPrint(); }
    } catch {
      if (run.current === me) setError("ถ่ายรูปไม่สำเร็จ ลองอีกครั้ง หรืออัปโหลดรูปแทนได้เลย");
    } finally {
      if (run.current === me) { setShooting(false); setCount(0); setActive(null); }
    }
  }

  function cancel() {
    run.current++;
    setShooting(false); setCount(0); setActive(null);
    say("ยกเลิกการถ่ายแล้ว");
  }

  async function upload(files: FileList | null, replace?: number) {
    const list = [...(files ?? [])];
    if (!list.length) return;
    setUploading(true); setError("");
    try {
      const wasFull = photosRef.current.length === 4;
      let filled = photosRef.current.length;
      const slots = replace === undefined ? Array.from({ length: Math.max(0, 4 - filled) }, (_, i) => filled + i) : [replace];
      for (const [i, file] of list.slice(0, slots.length).entries()) {
        const url = await readGiftPhoto(file);
        if (!alive.current) return;
        onPhoto(slots[i], url);
        if (slots[i] === filled) filled++;
      }
      if (!wasFull && filled === 4) onPrint();
    } catch (err) {
      if (alive.current) setError(err instanceof Error ? err.message : "เตรียมรูปไม่สำเร็จ");
    } finally {
      if (alive.current) setUploading(false);
    }
  }

  const live = cam === "live";
  const empties = Array.from({ length: Math.max(0, 4 - photos.length) }, (_, i) => photos.length + i);
  const switchCamera = () => {
    const i = devices.findIndex(d => d.deviceId === deviceId);
    const next = devices[(i + 1) % devices.length];
    if (next) void start(next.deviceId);
  };

  return (
    <div className="bt-shoot">
      <div className="bt-shoot-main">
        <div className="bt-cam" data-live={live}>
          <video ref={videoRef} className="bt-video" style={{ transform: mirror ? "scaleX(-1)" : undefined, filter: CSS_FILTER[booth.filter] }} muted playsInline autoPlay aria-label="ภาพจากกล้องของคุณ" />
          {live ? null : (
            <div className="bt-cover">
              {cam === "starting" ? <p>กำลังเปิดกล้อง…</p> : <>
                <p>{cam === "error" ? error : "เลือกกรอบด้านข้างให้ถูกใจ แล้วเปิดกล้องเพื่อถ่ายรูป 4 ช็อตติดกัน"}</p>
                <Button size="lg" onClick={() => { void start(); }}>{cam === "error" ? "ลองเปิดกล้องอีกครั้ง" : "เปิดกล้อง"}</Button>
              </>}
            </div>
          )}
          {count > 0 ? <div key={count} className="bt-count" aria-hidden="true">{count}</div> : null}
          {flash > 0 ? <div key={flash} className="bt-flash" aria-hidden="true" /> : null}
          {live && devices.length > 1 ? <button type="button" className="bt-switch" disabled={shooting} onClick={switchCamera}>สลับกล้อง</button> : null}
        </div>

        <div className="bt-shutter">
          {shooting ? <button type="button" className="bt-shutter-btn is-stop" onClick={cancel}>หยุด</button>
            : photos.length < 4 ? <button type="button" className="bt-shutter-btn" disabled={!live || uploading} onClick={() => { void shoot(empties); }}><span className="bt-shutter-dot" aria-hidden="true" />ถ่าย</button>
            : <Button size="lg" onClick={onPrint}>ปริ้นรูปเลย</Button>}
          <p className="bt-shot-count">{photos.length}/4 ช็อต{photos.length < 4 && live ? " · กดถ่ายแล้วนับถอยหลังทีละช็อต" : ""}</p>
        </div>

        <ol className="bt-thumbs" aria-label="ภาพที่ถ่ายแล้ว">
          {[0, 1, 2, 3].map(i => (
            <li key={i} data-active={active === i}>
              <div className="bt-thumb">
                {photos[i] ? <img src={photos[i]} alt={`ภาพที่ ${i + 1}`} style={{ filter: CSS_FILTER[booth.filter] }} /> : <span aria-hidden="true">{i + 1}</span>}
              </div>
              {photos[i] ? (live
                ? <button type="button" className="bt-mini" disabled={shooting || uploading} onClick={() => { void shoot([i]); }} aria-label={`ถ่ายใหม่ภาพที่ ${i + 1}`}>ถ่ายใหม่</button>
                : <label className="bt-mini">เปลี่ยนรูป<span className="sr-only"> ภาพที่ {i + 1}</span><input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={uploading} onChange={e => { void upload(e.target.files, i); e.target.value = ""; }} /></label>) : null}
            </li>
          ))}
        </ol>
      </div>

      <div className="bt-options">
        <fieldset className="bt-fieldset">
          <legend>เลือกกรอบก่อนถ่าย</legend>
          <div className="bt-frames">
            {xmasFrames.map(f => (
              <label key={f.id} className="bt-frame">
                <input type="radio" name="xmas-frame" value={f.id} checked={booth.frame === f.id} onChange={() => onBooth({ frame: f.id })} />
                <span className="bt-frame-thumb" style={{ background: f.stripColor }}><img src={f.image} alt="" width={44} height={129} /></span>
                <span>{f.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="bt-fieldset">
          <legend>ฟิลเตอร์</legend>
          <div className="bt-chips">
            {FILTERS.map(([id, label]) => (
              <label key={id} className="bt-chip">
                <input type="radio" name="xmas-filter" value={id} checked={booth.filter === id} onChange={() => onBooth({ filter: id })} />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {photos.length < 4 ? (
          <div className="bt-upload">
            <p>ไม่มีกล้อง หรืออยากใช้รูปที่มีอยู่แล้ว?</p>
            <label className="activity-tool bt-upload-btn">
              <span>อัปโหลดรูปแทน</span>
              <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={shooting || uploading} onChange={e => { void upload(e.target.files); e.target.value = ""; }} />
            </label>
          </div>
        ) : null}
        {error && cam !== "error" ?<p role="alert" className="activity-error">{error}</p> : null}
      </div>
    </div>
  );
}
