export type FeatureType = "deeptalk" | "krathong" | "xmas" | "valentine" | "cake" | "bouquet" | "crochet" | "booth" | "ask" | "tarot" | "couple-cards";

export interface Feature {
  type: FeatureType;
  name: string;
  description: string;
}

export const FEATURES: readonly Feature[] = [
  { type: "cake", name: "เค้กวันเกิด", description: "เลือกเค้ก แต่งสี เขียนคำอวยพร แล้วส่งให้เขาเป่าเทียน" },
  { type: "bouquet", name: "ช่อดอกไม้", description: "เลือกกระดาษห่อ จัดดอกไม้ทีละก้าน แล้วแนบข้อความจากใจ" },
  { type: "crochet", name: "ตุ๊กตาถัก", description: "เลือกตุ๊กตาหรือวาดลายของคุณเอง แล้วส่งเพื่อนตัวเล็กไปให้เขา" },
  { type: "booth", name: "โฟโต้บูธ", description: "ถ่ายรูปสี่ช็อต แต่งแถบรูปด้วยสติกเกอร์ แล้วเก็บวันธรรมดาไว้ด้วยกัน" },
  { type: "ask", name: "มีเรื่องอยากบอก", description: "เขียนคำชวน แนบรูป แล้วรอฟังคำตอบจากคนสำคัญ" },
  { type: "tarot", name: "ไพ่ทาโรต์", description: "ตั้งคำถาม เลือกไพ่สามใบ แล้วค่อย ๆ เปิดอ่านความหมาย" },
  { type: "couple-cards", name: "ไพ่คู่รัก", description: "ตอบของตัวเอง ทายใจอีกคน แล้วเปิดคำตอบพร้อมกันคนละเครื่อง" },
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
    description: "เลือกต้นคริสต์มาส 3D บูธคริสต์มาส หรือกล่องของขวัญพร้อมลูกแก้วหิมะ แล้วส่งให้เขาแกะดู",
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
