export async function readGiftPhoto(file: File): Promise<string> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10_000_000) throw new Error("เลือกรูป JPG, PNG หรือ WebP ขนาดไม่เกิน 10 MB นะ");
  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas"); const ratio = Math.min(1, 600 / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * ratio)); canvas.height = Math.max(1, Math.round(image.height * ratio));
    const ctx = canvas.getContext("2d"); if (!ctx) throw new Error("เบราว์เซอร์นี้เตรียมรูปไม่ได้ ลองเปิดด้วยเบราว์เซอร์อื่น");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    for (let q = .85; q >= .25; q -= .1) { const data = canvas.toDataURL("image/jpeg", q); if (data.length <= 120_000) return data; }
    throw new Error("รูปนี้ยังใหญ่ไป ลองใช้ภาพที่เรียบขึ้นหรือครอปรูปก่อนนะ");
  } finally { image.close(); }
}
export function loadImage(src: string): Promise<HTMLImageElement> { return new Promise((resolve, reject) => { const image = new Image(); image.onload = () => resolve(image); image.onerror = () => reject(new Error("โหลดรูปไม่สำเร็จ")); image.src = src; }); }
export function downloadCanvas(canvas: HTMLCanvasElement, filename: string) { canvas.toBlob(blob => { if (!blob) return; const url = URL.createObjectURL(blob), link = document.createElement("a"); link.href = url; link.download = filename; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }, "image/png"); }
