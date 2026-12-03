import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { getDeeptalkCategory } from "@/content/deeptalk";
import { getGift } from "@/lib/gifts";
import { getFeatureByType } from "@/lib/features";

export const alt = "paradisefest gift preview";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const chakraRegular = await readFile(
  join(process.cwd(), "assets/fonts/ChakraPetch-Regular.ttf")
);
const chakraBold = await readFile(
  join(process.cwd(), "assets/fonts/ChakraPetch-Bold.ttf")
);

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const gift = await getGift(slug);

  if (!gift) {
    notFound();
  }

  const category =
    gift.type === "deeptalk"
      ? getDeeptalkCategory(gift.payload.category)
      : undefined;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: "#fdfdfb",
          padding: 56,
          fontFamily: "Chakra Petch",
        }}
      >
        <div style={{ position: "absolute", left: 28, top: 64, width: 520, height: 470, backgroundColor: "#e0452b", transform: "rotate(-4deg)", borderRadius: 8 }} />
        <div style={{ position: "absolute", right: 24, bottom: 40, width: 460, height: 400, backgroundColor: "#2747c9", transform: "rotate(3deg)", borderRadius: 8 }} />
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: "#ffffff",
            transform: "rotate(-1.2deg)",
            boxShadow: "0 24px 40px -12px rgba(29,26,23,0.35), 0 2px 3px rgba(29,26,23,0.3)",
            border: "2px solid #d5def2",
            borderRadius: 6,
            padding: 52,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                backgroundColor: "rgba(245,163,199,0.85)",
                color: "#1d1a17",
                transform: "rotate(-2deg)",
                padding: "10px 26px",
                fontSize: 28,
                fontWeight: 700,
              }}
            >
              paradisefest
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                backgroundColor: "#fbfaf6",
                border: "4px solid #b3301a",
                borderRadius: 8,
                transform: "rotate(4deg)",
                color: "#b3301a",
                padding: "8px 20px",
                fontSize: 24,
                fontWeight: 700,
              }}
            >
              {category ? `deeptalk · ${category.label}` : gift.type === "krathong" ? (gift.payload.yipeng ? "ยี่เป็งเชียงใหม่" : "ลอยกระทง") : getFeatureByType(gift.type)?.name ?? gift.type}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 18,
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 58,
                fontWeight: 700,
                lineHeight: 1.2,
                color: "#1d1a17",
              }}
            >
              {gift.title || "ของขวัญสำหรับคุณ"}
            </div>
            {gift.message && gift.type !== "krathong" ? (
              <div
                style={{
                  display: "flex",
                  fontSize: 28,
                  fontWeight: 400,
                  lineHeight: 1.45,
                  color: "#5b5249",
                }}
              >
                {gift.message.length > 95
                  ? `${gift.message.slice(0, 95)}…`
                  : gift.message}
              </div>
            ) : null}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderTop: "4px dashed #b9c6ea",
              paddingTop: 24,
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 30,
                fontWeight: 700,
                color: "#b3301a",
              }}
            >
              {`จาก ${gift.sender_name}`}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 24,
                fontWeight: 400,
                color: "#5b5249",
              }}
            >
              {gift.type === "krathong" ? (gift.payload.yipeng ? "แตะเพื่อดูโคมและผางประทีป" : "แตะเพื่อดูกระทง") : "แตะเพื่อเปิดการ์ดคำถาม"}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Chakra Petch",
          data: chakraRegular,
          style: "normal",
          weight: 400,
        },
        {
          name: "Chakra Petch",
          data: chakraBold,
          style: "normal",
          weight: 700,
        },
      ],
    }
  );
}
