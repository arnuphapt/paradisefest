export type FeatureType =
  | "bouquet"
  | "krathong"
  | "tarot"
  | "xmas"
  | "booth"
  | "deeptalk";

export interface Feature {
  type: FeatureType;
  name: string;
  description: string;
}

export const FEATURES: readonly Feature[] = [
  {
    type: "bouquet",
    name: "ดอกไม้",
    description: "จัดช่อดอกไม้ 3D เลือกกระดาษห่อ ริบบิ้น และการ์ดข้อความ",
  },
  {
    type: "krathong",
    name: "ลอยกระทง",
    description: "ประกอบกระทงพร้อมคำอธิษฐาน แล้วลอยลงแม่น้ำออนไลน์ร่วมกัน",
  },
  {
    type: "tarot",
    name: "ดูดวง",
    description: "สับและจั่วไพ่ทาโรต์ อ่านคำทำนายแล้วแชร์ผลให้เพื่อน",
  },
  {
    type: "xmas",
    name: "ของขวัญคริสต์มาส",
    description: "ห่อกล่องของขวัญ 3D แนบรูป ข้อความ และเพลงโปรดให้คนรับเปิดแกะ",
  },
  {
    type: "booth",
    name: "photo booth",
    description: "ถ่ายภาพ 4 ช็อตต่อเนื่อง ตกแต่งกรอบเป็นโฟโต้สตริปพร้อมแชร์",
  },
  {
    type: "deeptalk",
    name: "deeptalk card",
    description: "เลือกชุดการ์ดคำถามเปิดใจ ส่งลิงก์ชวนคนสำคัญมาเปิดทีละใบ",
  },
] as const;

export function getFeatureByType(type: string): Feature | undefined {
  return FEATURES.find((feature) => feature.type === type);
}
