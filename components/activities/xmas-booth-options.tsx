"use client";
import { useEffect, useRef, useState } from "react";
import stickerGroups from "@/content/activities/stickerGroups.json";
import xmasFrames from "@/content/activities/xmas-frames.json";
import {
  DEFAULT_BOOTH,
  STICKER_GROUP_SIZE,
  stickerLabel,
  stickerUrl,
  type ActivityPayload,
  type XmasBooth,
} from "@/lib/activities";
import { Button } from "@/components/ui/button";
import { readGiftPhoto } from "./photos";

const FILTERS = [
  ["none", "สีจริง"],
  ["mono", "ขาวดำ"],
  ["warm", "ฟิล์มอุ่น"],
] as const;

function StickerThumb({ group, index }: { group: string; index: number }) {
  const [broken, setBroken] = useState(false);
  const label = stickerLabel(group, index);
  if (broken) return <span className="xmas-sticker-fallback">{label}</span>;
  return <img src={stickerUrl(group, index)} alt="" width={72} height={72} loading="lazy" onError={() => setBroken(true)} />;
}

export function XmasBoothOptions({
  value,
  booth,
  onChange,
}: {
  value: ActivityPayload;
  booth: XmasBooth;
  onChange(next: ActivityPayload): void;
}) {
  const [photoError, setPhotoError] = useState("");
  const [cameraSlot, setCameraSlot] = useState<number | null>(null);
  const [cameraBusy, setCameraBusy] = useState(false);
  const [pendingUploads, setPendingUploads] = useState(0);
  const [group, setGroup] = useState(stickerGroups[0]?.k ?? "xmas");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cameraReqRef = useRef(0);
  const mountedRef = useRef(true);
  const latestRef = useRef({ value, onChange });

  useEffect(() => {
    latestRef.current = { value, onChange };
  });

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      streamRef.current?.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    };
  }, []);

  const setBooth = (patch: Partial<XmasBooth>) =>
    onChange({ version: value.version, recipient: value.recipient, mode: "booth", xmasBooth: { ...booth, ...patch } });

  function stopCamera() {
    cameraReqRef.current++;
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraSlot(null);
    setCameraBusy(false);
  }

  function applySlotPhoto(slot: number, dataUrl: string) {
    const cur = latestRef.current.value;
    if (cur.mode !== "booth") return;
    const curBooth = cur.xmasBooth ?? DEFAULT_BOOTH;
    const photos = [...curBooth.photos];
    photos[Math.min(slot, photos.length)] = dataUrl;
    const nextPayload: ActivityPayload = {
      version: cur.version,
      recipient: cur.recipient,
      mode: "booth",
      xmasBooth: { ...curBooth, photos: photos.slice(0, 4) },
    };
    latestRef.current = { value: nextPayload, onChange: latestRef.current.onChange };
    latestRef.current.onChange(nextPayload);
  }

  async function onBoothFile(files: FileList | null, slot: number) {
    const file = files?.[0];
    if (!file) return;
    setPhotoError("");
    setPendingUploads(c => c + 1);
    try {
      const dataUrl = await readGiftPhoto(file);
      if (!mountedRef.current) return;
      applySlotPhoto(slot, dataUrl);
    } catch (err) {
      if (mountedRef.current) setPhotoError(err instanceof Error ? err.message : "เตรียมรูปไม่สำเร็จ");
    } finally {
      if (mountedRef.current) setPendingUploads(c => Math.max(0, c - 1));
    }
  }

  async function startCamera(slot: number) {
    const reqId = ++cameraReqRef.current;
    setPhotoError("");
    setCameraBusy(true);
    setCameraSlot(slot);
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("Camera unavailable");
      streamRef.current?.getTracks().forEach(t => t.stop());
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: 640, height: 480 }, audio: false });
      if (!mountedRef.current || cameraReqRef.current !== reqId) {
        stream.getTracks().forEach(t => t.stop());
        return;
      }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch {
      if (mountedRef.current && cameraReqRef.current === reqId) {
        stopCamera();
        setPhotoError("เปิดกล้องไม่ได้ ตรวจสิทธิ์กล้อง หรือเลือกอัปโหลดรูปแทนได้เลย");
      }
    } finally {
      if (mountedRef.current && cameraReqRef.current === reqId) setCameraBusy(false);
    }
  }

  async function captureSlot() {
    const v = videoRef.current;
    if (cameraSlot === null || !v?.videoWidth || cameraBusy) return;
    const reqId = cameraReqRef.current;
    setCameraBusy(true);
    setPhotoError("");
    try {
      const c = document.createElement("canvas");
      c.width = 480;
      c.height = 360;
      const ctx = c.getContext("2d")!;
      const scale = Math.max(480 / v.videoWidth, 360 / v.videoHeight);
      const w = 480 / scale;
      const h = 360 / scale;
      ctx.translate(480, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(v, (v.videoWidth - w) / 2, (v.videoHeight - h) / 2, w, h, 0, 0, 480, 360);
      const blob = await new Promise<Blob | null>(resolve => c.toBlob(resolve, "image/jpeg", 0.8));
      if (!blob) throw new Error("Capture failed");
      const dataUrl = await readGiftPhoto(new File([blob], "capture.jpg", { type: "image/jpeg" }));
      if (!mountedRef.current || cameraReqRef.current !== reqId) return;
      applySlotPhoto(cameraSlot, dataUrl);
      stopCamera();
    } catch {
      if (mountedRef.current && cameraReqRef.current === reqId) setPhotoError("ถ่ายรูปไม่สำเร็จ ลองอีกครั้ง หรือเลือกอัปโหลดรูปแทนได้เลย");
    } finally {
      if (mountedRef.current && cameraReqRef.current === reqId) setCameraBusy(false);
    }
  }

  function addSticker(index: number) {
    if (booth.stickers.length >= 12) return;
    const n = booth.stickers.length;
    const x = Math.round((0.22 + (n % 3) * 0.28) * 1000) / 1000;
    const y = Math.round(Math.min(0.88, 0.2 + Math.floor(n / 3) * 0.2) * 1000) / 1000;
    setBooth({ stickers: [...booth.stickers, { group, index, x, y }] });
  }

  return (
    <>
      <fieldset className="activity-fieldset">
        <legend>รูปของเรา ({booth.photos.length}/4)</legend>
        <div className="xmas-booth-camera-wrap" hidden={cameraSlot === null}>
          <video ref={videoRef} className={cameraSlot !== null ? "booth-camera" : "booth-camera booth-camera--off"} muted playsInline autoPlay aria-label="ภาพจากกล้องของคุณ" />
          {cameraSlot !== null ? (
            <div className="activity-inline">
              <Button variant="secondary" disabled={cameraBusy} onClick={() => { void captureSlot(); }}>
                {cameraBusy ? "กำลังเตรียม…" : `ถ่ายภาพช่องที่ ${cameraSlot + 1}`}
              </Button>
              <button type="button" className="link-ink" onClick={stopCamera}>ยกเลิก</button>
            </div>
          ) : null}
        </div>
        <div className="xmas-booth-slots">
          {[0, 1, 2, 3].map(i => {
            const src = booth.photos[i];
            const slotBusy = cameraSlot !== null || pendingUploads > 0;
            const locked = i > booth.photos.length || slotBusy;
            return (
              <div key={i} className="xmas-booth-slot">
                {src ? <img src={src} alt={`ภาพที่ ${i + 1}`} width={120} height={90} /> : <span className="xmas-booth-empty" aria-hidden="true">{i + 1}</span>}
                <div className="xmas-booth-slot-actions">
                  <label className={`activity-tool xmas-upload-btn${locked ? " is-disabled" : ""}`}>
                    <span>{src ? `เปลี่ยนรูป ${i + 1}` : `เพิ่มภาพที่ ${i + 1}`}</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={locked} onChange={e => { void onBoothFile(e.target.files, i); e.target.value = ""; }} />
                  </label>
                  <button type="button" className="activity-tool" disabled={locked || cameraBusy} onClick={() => { void startCamera(i); }}>
                    ถ่ายรูป
                  </button>
                </div>
                {src ? <button type="button" className="activity-tool" disabled={slotBusy} onClick={() => setBooth({ photos: booth.photos.filter((_, n) => n !== i) })}>ลบภาพที่ {i + 1}</button> : null}
              </div>
            );
          })}
        </div>
        {photoError ? <p role="alert" className="activity-error">{photoError}</p> : null}
      </fieldset>

      <fieldset className="activity-fieldset">
        <legend>เลือกกรอบ</legend>
        <div className="xmas-choices">
          {xmasFrames.map(f => (
            <label key={f.id} className="xmas-choice xmas-frame-choice">
              <input type="radio" name="xmas-frame" value={f.id} checked={booth.frame === f.id} onChange={() => setBooth({ frame: f.id })} />
              <span className="xmas-frame-thumb" style={{ background: f.stripColor }}><img src={f.image} alt="" width={60} height={176} loading="lazy" /></span>
              <span>{f.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="activity-fieldset">
        <legend>ฟิลเตอร์</legend>
        <div className="xmas-choices">
          {FILTERS.map(([id, label]) => (
            <label key={id} className="xmas-choice">
              <input type="radio" name="xmas-filter" value={id} checked={booth.filter === id} onChange={() => setBooth({ filter: id })} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="activity-fieldset">
        <legend>สติกเกอร์ ({booth.stickers.length}/12)</legend>
        <div className="xmas-sticker-groups" role="group" aria-label="ชุดสติกเกอร์">
          {stickerGroups.map(g => (
            <button
              key={g.k}
              type="button"
              className="activity-tool"
              aria-pressed={group === g.k}
              onClick={() => setGroup(g.k)}
            >
              {g.th}
            </button>
          ))}
        </div>
        <div className="sticker-library">
          {Array.from({ length: STICKER_GROUP_SIZE }, (_, i) => {
            const index = i + 1;
            const label = stickerLabel(group, index);
            return (
              <button
                key={`${group}-${index}`}
                type="button"
                aria-label={`เพิ่มสติกเกอร์ ${label}`}
                disabled={booth.stickers.length >= 12}
                onClick={() => addSticker(index)}
              >
                <StickerThumb key={`${group}-${index}`} group={group} index={index} />
              </button>
            );
          })}
        </div>
        {booth.stickers.length > 0 ? (
          <>
            <p className="activity-help">ลากสติกเกอร์บนแถบรูปเพื่อย้ายตำแหน่ง หรือคลิกแล้วกดลูกศร / Delete</p>
            <div className="xmas-placed-stickers">
              {booth.stickers.map((s, idx) => (
                <button
                  key={`${s.group}-${s.index}-${idx}`}
                  type="button"
                  className="activity-tool"
                  aria-label={`ลบสติกเกอร์ ${stickerLabel(s.group, s.index)}`}
                  onClick={() => setBooth({ stickers: booth.stickers.filter((_, n) => n !== idx) })}
                >
                  {stickerLabel(s.group, s.index)} ×
                </button>
              ))}
            </div>
          </>
        ) : null}
      </fieldset>
    </>
  );
}
