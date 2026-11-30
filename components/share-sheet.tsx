"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { encode } from "uqr";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export interface ShareSheetProps {
  path: string;
  title?: string;
  fileName?: string;
}

interface ShareFeedback {
  tone: "success" | "error";
  message: string;
}

const DEFAULT_ORIGIN =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";

function emptySubscribe() {
  return () => {};
}

function buildQrPngDataUrl(text: string): string | null {
  if (typeof document === "undefined") {
    return null;
  }
  const { data, size } = encode(text, { ecc: "M", border: 2 });
  const modulePx = 10;
  const pxSize = size * modulePx;
  const canvas = document.createElement("canvas");
  canvas.width = pxSize;
  canvas.height = pxSize;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return null;
  }
  ctx.fillStyle = "#fffbf0";
  ctx.fillRect(0, 0, pxSize, pxSize);
  ctx.fillStyle = "#1c1829";
  for (let y = 0; y < size; y++) {
    const row = data[y];
    for (let x = 0; x < size; x++) {
      if (row[x]) {
        ctx.fillRect(x * modulePx, y * modulePx, modulePx, modulePx);
      }
    }
  }
  return canvas.toDataURL("image/png");
}

function ShareDialogBody({
  shareUrl,
  title,
  fileName,
  onFeedback,
}: {
  shareUrl: string;
  title?: string;
  fileName: string;
  onFeedback: (feedback: ShareFeedback) => void;
}) {
  const qrDataUrl = useMemo(() => buildQrPngDataUrl(shareUrl), [shareUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      onFeedback({
        tone: "success",
        message: "คัดลอกลิงก์แล้ว ส่งลิงก์นี้ให้คนสำคัญเปิดดูได้เลย",
      });
    } catch {
      onFeedback({
        tone: "error",
        message: "คัดลอกไม่สำเร็จ กรุณาคัดลอกลิงก์จากช่องด้านบนด้วยตนเอง",
      });
    }
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `${fileName}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    onFeedback({
      tone: "success",
      message: `เริ่มดาวน์โหลด QR แล้ว ส่งคำขอดาวน์โหลดไฟล์ ${fileName}.png แล้ว`,
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col items-center gap-3">
        <div className="relative -rotate-1 bg-[#fffbf0] p-3 shadow-card">
          {qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrDataUrl}
              alt={`QR Code สำหรับเปิดหน้า ${title ?? "ของขวัญ"}`}
              width={220}
              height={220}
              className="h-[220px] w-[220px] [image-rendering:pixelated]"
            />
          ) : (
            <div className="flex h-[220px] w-[220px] items-center justify-center text-sm text-muted">
              กำลังสร้าง QR Code...
            </div>
          )}
        </div>
        <p className="text-center text-sm text-muted">
          สแกน QR Code ด้วยกล้องมือถือเพื่อเปิดดูทันที
        </p>
      </div>

      <Input
        label="ลิงก์ของขวัญ"
        name="share-url"
        value={shareUrl}
        readOnly
      />

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button
          variant="secondary"
          size="sm"
          disabled={!qrDataUrl}
          onClick={() => void handleDownloadQr()}
        >
          ดาวน์โหลด QR (PNG)
        </Button>
        <Button
          variant="primary"
          size="sm"
          onClick={() => void handleCopy()}
        >
          คัดลอกลิงก์
        </Button>
      </div>
    </div>
  );
}

export function ShareSheet({
  path,
  title,
  fileName = "paradisefest-qr",
}: ShareSheetProps) {
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState<ShareFeedback | null>(null);
  const origin = useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => DEFAULT_ORIGIN
  );

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const shareUrl = `${origin.replace(/\/$/, "")}${normalizedPath}`;

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        aria-label="เปิดหน้าต่างแชร์ของขวัญ"
        onClick={() => {
          setFeedback(null);
          setOpen(true);
        }}
      >
        แชร์
      </Button>

      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="แชร์ของขวัญชิ้นนี้"
        description="ส่งลิงก์หรือดาวน์โหลด QR Code ไปแชร์ต่อได้เลย"
      >
        {open ? (
          <ShareDialogBody
            shareUrl={shareUrl}
            title={title}
            fileName={fileName}
            onFeedback={setFeedback}
          />
        ) : null}
        <div className="mt-4 text-sm leading-relaxed">
          <p
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="text-accent"
          >
            {feedback?.tone === "success" ? feedback.message : ""}
          </p>
          <p role="alert" aria-live="assertive" aria-atomic="true">
            {feedback?.tone === "error" ? feedback.message : ""}
          </p>
        </div>
      </Dialog>
    </>
  );
}
