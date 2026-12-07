export type FeatureType = "krathong" | "xmas";

export interface Feature {
  type: FeatureType;
  name: string;
  description: string;
}

export const FEATURES: readonly Feature[] = [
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
] as const;

export function getFeatureByType(type: string): Feature | undefined {
  return FEATURES.find((feature) => feature.type === type);
}
