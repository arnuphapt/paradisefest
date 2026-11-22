import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { getDeeptalkCategory } from "@/content/deeptalk";
import { getGift, SAMPLE_GIFTS } from "@/lib/gifts";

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

export function generateStaticParams() {
  return SAMPLE_GIFTS.map((gift) => ({
    slug: gift.slug,
  }));
}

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
          backgroundColor: "#f5edd6",
          padding: 48,
          fontFamily: "Chakra Petch",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: "#fffbf0",
            border: "6px solid #1c1829",
            boxShadow: "12px 12px 0 0 #1c1829",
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
                backgroundColor: "#1c1829",
                color: "#fffbf0",
                padding: "10px 22px",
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
                backgroundColor: "#fde8ec",
                border: "3px solid #1c1829",
                color: "#c42847",
                padding: "8px 20px",
                fontSize: 24,
                fontWeight: 700,
              }}
            >
              {category ? `deeptalk · ${category.label}` : gift.type}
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
                color: "#1c1829",
              }}
            >
              {gift.title || "ของขวัญพิเศษสำหรับคุณ"}
            </div>
            {gift.message ? (
              <div
                style={{
                  display: "flex",
                  fontSize: 28,
                  fontWeight: 400,
                  lineHeight: 1.45,
                  color: "#4e4663",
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
              borderTop: "4px solid #d5c7a3",
              paddingTop: 24,
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 30,
                fontWeight: 700,
                color: "#c42847",
              }}
            >
              {`จาก ${gift.sender_name}`}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 24,
                fontWeight: 400,
                color: "#4e4663",
              }}
            >
              แตะเพื่อเปิดการ์ดคำถาม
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
