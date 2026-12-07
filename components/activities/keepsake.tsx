"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ActivityGift } from "@/lib/gifts";
import type { ActivityPayload } from "@/lib/activities";
import { markGiftOpenedAction } from "@/app/g/[slug]/actions";
import { ColorChoices } from "./model-options";
import { DesignRange, DesignSection } from "./design-controls";
import { readGiftPhoto } from "./photos";
import { ModelStage } from "./model-stage";
import { Button } from "@/components/ui/button";

export function KeepsakeOptions({ type, value, onChange }: { type: string; value: ActivityPayload; onChange(value: ActivityPayload): void }) {
  const keepsake = value.keepsake ?? {};
  const [error, setError] = useState(""), [recording, setRecording] = useState(false), [seconds, setSeconds] = useState(0), [music, setMusic] = useState(keepsake.musicId ?? ""), [date, setDate] = useState("");
  const recorder = useRef<MediaRecorder | null>(null), tracks = useRef<MediaStream | null>(null), timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined), mounted = useRef(true), latest = useRef(value);
  latest.current = value;
  const change = (patch: Partial<NonNullable<ActivityPayload["keepsake"]>>) => onChange({ ...latest.current, keepsake: { ...latest.current.keepsake, ...patch } });
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; if (recorder.current?.state === "recording") recorder.current.stop(); tracks.current?.getTracks().forEach(track => track.stop()); clearInterval(timer.current); }; }, []);
  async function record() {
    if (recording) { recorder.current?.stop(); return; }
    setError("");
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") throw new Error("Unavailable");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) { stream.getTracks().forEach(track => track.stop()); return; }
      tracks.current = stream;
      const mime = ["audio/webm", "audio/mp4", "audio/ogg"].find(type => MediaRecorder.isTypeSupported(type));
      if (!mime) { stream.getTracks().forEach(track => track.stop()); throw new Error("No recorder format"); }
      const r = new MediaRecorder(stream, { mimeType: mime, audioBitsPerSecond: 16000 }), chunks: Blob[] = []; recorder.current = r;
      r.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      r.onstop = () => {
        clearInterval(timer.current); stream.getTracks().forEach(track => track.stop()); if (!mounted.current) return; setRecording(false);
        const reader = new FileReader(); reader.onload = () => { if (!mounted.current) return; const voice = reader.result as string; if (voice.length > 240000) setError("เสียงยาวเกินไป ลองอัดให้สั้นลงอีกนิด"); else change({ voice }); }; reader.readAsDataURL(new Blob(chunks, { type: mime }));
      };
      r.onerror = () => { stream.getTracks().forEach(track => track.stop()); clearInterval(timer.current); if (mounted.current) { setRecording(false); setError("อัดเสียงไม่สำเร็จ ลองอีกครั้ง"); } };
      r.start(); setRecording(true); setSeconds(0); const start = Date.now(); timer.current = setInterval(() => { const elapsed = Math.floor((Date.now() - start) / 1000); setSeconds(elapsed); if (elapsed >= 60 && r.state === "recording") r.stop(); }, 500);
    } catch { setError("เปิดไมโครโฟนไม่ได้ ตรวจสิทธิ์แล้วลองอีกครั้ง"); }
  }
  const musicUrl = (raw: string) => { setMusic(raw); let id = raw.trim(); try { const url = new URL(raw); if (["youtu.be", "www.youtu.be"].includes(url.hostname)) id = url.pathname.slice(1); else if (["youtube.com", "www.youtube.com", "m.youtube.com"].includes(url.hostname)) id = url.searchParams.get("v") ?? url.pathname.split("/").at(-1) ?? ""; else id = ""; } catch {} if (/^[\w-]{11}$/.test(id)) { change({ musicId: id, musicStart: keepsake.musicStart ?? 0 }); setError(""); } else { change({ musicId: undefined, musicStart: undefined }); if (raw) setError("ใช้ลิงก์วิดีโอ YouTube หรือรหัสวิดีโอ 11 ตัวอักษร"); } };
  return <DesignSection title="รูป เสียง เพลง และเวลาเปิด">
    <label className="activity-upload">แนบรูปในการ์ด<input type="file" accept="image/jpeg,image/png,image/webp" onChange={async event => { const file = event.target.files?.[0]; event.target.value = ""; if (!file) return; try { change({ photo: await readGiftPhoto(file) }); setError(""); } catch { setError("เตรียมรูปไม่ได้ ลองใช้ JPG หรือ PNG อีกครั้ง"); } }} /></label>
    {keepsake.photo ? <div className="keepsake-photo-control"><img src={keepsake.photo} width={160} height={120} alt="รูปที่จะใส่ในการ์ด" /><button type="button" className="link-ink" onClick={() => change({ photo: undefined })}>เอารูปออก</button></div> : null}
    <fieldset className="activity-fieldset"><legend>ฝากเสียงพูด · สูงสุด 60 วินาที</legend><button type="button" className="activity-tool" aria-pressed={recording} onClick={() => { void record(); }}>{recording ? `หยุดอัด · ${seconds} วินาที` : "อัดเสียงจากไมโครโฟน"}</button>{keepsake.voice ? <><VoicePlayer source={keepsake.voice} /><button type="button" className="link-ink" onClick={() => change({ voice: undefined })}>เอาเสียงออก</button></> : null}</fieldset>
    <label className="notebook-field"><span>เพลงจาก YouTube</span><input name="gift_music" autoComplete="off" type="text" inputMode="url" value={music} onChange={event => musicUrl(event.target.value)} placeholder="https://youtu.be/…" /></label>
    {keepsake.musicId ? <DesignRange label="เริ่มเพลง วินาที" value={keepsake.musicStart ?? 0} min={0} max={600} step={1} onChange={musicStart => change({ musicStart })} /> : null}
    <label className="notebook-field"><span>ตั้งเวลาเปิด · เวลาในเครื่องคุณ</span><input name="gift_open_time" autoComplete="off" value={date} onChange={event => { const raw = event.target.value; setDate(raw); if (!raw) { change({ unlockAt: undefined }); setError(""); return; } if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(raw)) return; const timestamp = new Date(raw.replace(" ", "T")); if (Number.isFinite(timestamp.getTime()) && timestamp.getTime() > Date.now()) { change({ unlockAt: timestamp.toISOString() }); setError(""); } else setError("เลือกวันและเวลาในอนาคต เช่น 2026-12-31 23:59"); }} placeholder="2026-12-31 23:59…" /></label>
    {keepsake.unlockAt ? <p className="activity-help">เปิดวันที่ {new Intl.DateTimeFormat("th-TH", { dateStyle: "medium", timeStyle: "short" }).format(new Date(keepsake.unlockAt))}</p> : null}
    {type === "cake" ? <><div className="activity-choices"><button type="button" aria-pressed={!!keepsake.box} onClick={() => change({ box: keepsake.box ? undefined : { color: "#fffbf2", ribbon: "#f2a7b8" } })}>{keepsake.box ? "ไม่ใส่กล่อง" : "ใส่กล่องให้เขาแกะ"}</button></div>{keepsake.box ? <><fieldset className="activity-fieldset"><legend>สีกล่อง</legend><ColorChoices value={keepsake.box.color} onChange={color => change({ box: { ...keepsake.box!, color } })} /></fieldset><fieldset className="activity-fieldset"><legend>สีโบว์กล่อง</legend><ColorChoices value={keepsake.box.ribbon} onChange={ribbon => change({ box: { ...keepsake.box!, ribbon } })} /></fieldset></> : null}</> : null}
    {error ? <p className="activity-error" role="alert">{error}</p> : null}
  </DesignSection>;
}

export function VoicePlayer({ source }: { source: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  return <div className="keepsake-voice"><audio ref={audio} src={source} onEnded={() => setPlaying(false)} onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)} preload="metadata" /><button type="button" className="activity-tool" aria-pressed={playing} onClick={() => { if (playing) audio.current?.pause(); else void audio.current?.play().catch(() => setPlaying(false)); }}>{playing ? "หยุดฟังเสียง" : "ฟังเสียงที่ฝากไว้"}</button></div>;
}
export function XmasUnbox({ payload, sender, onDone }: { payload: ActivityPayload; sender: string; onDone(): void }) {
  const [started, setStarted] = useState(false);
  return <div className="keepsake-unbox"><ModelStage type="xmas" payload={payload} boxed unboxCount={started ? 1 : 0} onUnboxed={onDone} /><h2>ของขวัญจาก {sender}</h2><Button disabled={started} onClick={() => setStarted(true)}>{started ? "กำลังแกะ…" : "แกะของขวัญ"}</Button></div>;
}
export function KeepsakeReveal({ gift, children }: { gift: ActivityGift; children: ReactNode }) {
  const keepsake = gift.payload.keepsake;
  const [now, setNow] = useState<number | null>(null), [opened, setOpened] = useState(!keepsake?.box && !(gift.type === "xmas" && gift.payload.mode === "globe")), [music, setMusic] = useState(false), [boxPhase, setBoxPhase] = useState(0);
  useEffect(() => { if (!keepsake?.unlockAt) return; const tick = () => setNow(Date.now()); tick(); const timer = setInterval(tick, 1000); return () => clearInterval(timer); }, [keepsake?.unlockAt]);
  const deadline = keepsake?.unlockAt ? Date.parse(keepsake.unlockAt) : 0, locked = !!deadline && (now === null || now < deadline);
  useEffect(() => { if (!locked && opened) void markGiftOpenedAction(gift.slug); }, [gift.slug, locked, opened]);
  if (locked) {
    const seconds = now === null ? null : Math.max(0, Math.ceil((deadline - now) / 1000));
    return <div className="keepsake-countdown"><h2>มีของขวัญรอคุณอยู่</h2><p>เปิดวันที่ {new Intl.DateTimeFormat("th-TH", { dateStyle: "long", timeStyle: "short" }).format(new Date(deadline))}</p><p className="activity-handwritten" role="timer">{seconds === null ? "กำลังเช็กเวลา…" : `${Math.floor(seconds / 86400)} วัน ${Math.floor(seconds % 86400 / 3600)} ชั่วโมง ${Math.floor(seconds % 3600 / 60)} นาที ${seconds % 60} วินาที`}</p></div>;
  }
  if (!opened && gift.type === "xmas") return <XmasUnbox payload={gift.payload} sender={gift.sender_name} onDone={() => setOpened(true)} />;
  if (!opened && gift.type === "cake") return <div className="keepsake-unbox"><ModelStage type="cake" payload={gift.payload} boxed boxPhase={boxPhase} /><h2>ของขวัญจาก {gift.sender_name}</h2><Button onClick={() => { if (boxPhase < 2) setBoxPhase(phase => phase + 1); else setOpened(true); }}>{["แกะโบว์แล้วเปิดกล่อง", "ยกฝากล่อง", "กางกล่องดูเค้ก"][boxPhase]}</Button></div>;
  return <>{children}{keepsake?.photo || keepsake?.voice || keepsake?.musicId ? <section className="keepsake-card"><h2>ฝากไว้ให้คุณ</h2>{keepsake.photo ? <img src={keepsake.photo} alt="รูปที่ผู้ส่งแนบมากับของขวัญ" width={480} height={360} /> : null}{keepsake.voice ? <VoicePlayer source={keepsake.voice} /> : null}{keepsake.musicId ? music ? <iframe title="เพลงที่ผู้ส่งเลือกให้คุณ" src={`https://www.youtube-nocookie.com/embed/${keepsake.musicId}?start=${keepsake.musicStart ?? 0}&autoplay=1`} allow="autoplay; encrypted-media" allowFullScreen /> : <Button variant="secondary" onClick={() => setMusic(true)}>เปิดเพลงที่เลือกให้</Button> : null}</section> : null}</>;
}
