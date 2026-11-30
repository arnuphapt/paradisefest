export type FeatureType = "deeptalk" | "krathong" | "xmas" | "valentine";

export interface Feature {
  type: FeatureType;
  name: string;
  description: string;
}

export const FEATURES: readonly Feature[] = [
  {
    type: "deeptalk",
    name: "deeptalk card",
    description: "เลือกชุดการ์ดคำถาม แล้วส่งลิงก์ให้เขาเปิดอ่านทีละใบ",
  },
  {
    type: "krathong",
    name: "ลอยกระทง",
    description: "แต่งกระทง เขียนคำอธิษฐาน แล้วลอยลงแม่น้ำออนไลน์ไปกับกระทงของคนอื่น",
  },
  {
    type: "xmas",
    name: "ของขวัญคริสต์มาส",
    description: "ห่อกล่องของขวัญ 3D ใส่รูป ข้อความ และเพลงโปรดไว้ข้างใน ให้เขาแกะดู",
  },
  {
    type: "valentine",
    name: "วาเลนไทน์",
    description: "การ์ดบอกรักพร้อมข้อความและรูปคู่ ให้เขาเปิดอ่านวันวาเลนไทน์",
  },
] as const;

export function getFeatureByType(type: string): Feature | undefined {
  return FEATURES.find((feature) => feature.type === type);
}
