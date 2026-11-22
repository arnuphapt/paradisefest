export type DeeptalkCategoryId = "love" | "friends" | "family";

export interface DeeptalkQuestion {
  id: string;
  text: string;
}

export interface DeeptalkCategory {
  id: DeeptalkCategoryId;
  label: string;
  questions: readonly DeeptalkQuestion[];
}

export const DEEPTALK_CONTENT: {
  categories: readonly DeeptalkCategory[];
} = {
  categories: [
    {
      id: "love",
      label: "คู่รัก",
      questions: [
        {
          id: "love-1",
          text: "ช่วงเวลาธรรมดาๆ แบบไหนของเราที่คุณชอบที่สุดในเดือนที่ผ่านมา?",
        },
        {
          id: "love-2",
          text: "สิ่งเล็กๆ อะไรที่ฉันทำแล้วทำให้คุณรู้สึกอุ่นใจโดยไม่รู้ตัว?",
        },
        {
          id: "love-3",
          text: "ถ้าวันพรุ่งนี้เราว่างด้วยกันทั้งวันโดยไม่มีแผน คุณอยากทำอะไร?",
        },
        {
          id: "love-4",
          text: "มีเรื่องอะไรที่ช่วงนี้คุณอยากให้ฉันช่วยรับฟังมากขึ้นไหม?",
        },
        {
          id: "love-5",
          text: "ความทรงจำแรกเกี่ยวกับเราที่คุณยังจำได้ชัดเจนคือตอนไหน?",
        },
        {
          id: "love-6",
          text: "ปีหน้ามีเรื่องอะไรที่คุณอยากลองทำไปด้วยกันสักครั้ง?",
        },
      ],
    },
    {
      id: "friends",
      label: "เพื่อน",
      questions: [
        {
          id: "friends-1",
          text: "เหตุการณ์ไหนที่เราเคยผ่านด้วยกันแล้วนึกถึงทีไรก็ยังขำทุกที?",
        },
        {
          id: "friends-2",
          text: "ช่วงนี้เรื่องอะไรที่ทำให้คุณภูมิใจในตัวเองมากที่สุด?",
        },
        {
          id: "friends-3",
          text: "ถ้าต้องขอบคุณตัวเองเมื่อปีที่แล้วสักหนึ่งเรื่อง คุณอยากขอบคุณเรื่องอะไร?",
        },
        {
          id: "friends-4",
          text: "นิสัยอะไรของฉันที่คุณคิดว่าน่ารักหรือเป็นเอกลักษณ์ที่สุด?",
        },
        {
          id: "friends-5",
          text: "ช่วงเวลาที่เหนื่อยที่สุดของคุณ เวลาอยู่กับเพื่อนคุณอยากได้บรรยากาศแบบไหน?",
        },
        {
          id: "friends-6",
          text: "ทริปหรือกิจกรรมแบบไหนที่เราคุยกันไว้นานแล้วแต่ยังไม่ได้ทำสักที?",
        },
      ],
    },
    {
      id: "family",
      label: "ครอบครัว",
      questions: [
        {
          id: "family-1",
          text: "เมนูอาหารในบ้านเมนูไหนที่กินเมื่อไรก็รู้สึกเหมือนได้พักใจที่สุด?",
        },
        {
          id: "family-2",
          text: "ความทรงจำวัยเด็กในบ้านที่นึกถึงแล้วยังยิ้มได้คือเรื่องไหน?",
        },
        {
          id: "family-3",
          text: "ช่วงนี้มีเรื่องอะไรที่อยากเล่าให้คนที่บ้านฟังแต่ยังไม่มีจังหวะ?",
        },
        {
          id: "family-4",
          text: "คำพูดหรือคำสอนของคนที่บ้านที่คุณยังจำมาใช้จนถึงวันนี้คืออะไร?",
        },
        {
          id: "family-5",
          text: "วันหยุดหน้าถ้าได้อยู่พร้อมหน้ากัน อยากชวนทุกคนทำกิจกรรมอะไร?",
        },
        {
          id: "family-6",
          text: "มีอะไรที่คุณอยากบอกขอบคุณคนที่บ้านแต่ไม่ค่อยได้พูดตรงๆ ไหม?",
        },
      ],
    },
  ],
};

export function getDeeptalkCategory(
  id: string
): DeeptalkCategory | undefined {
  return DEEPTALK_CONTENT.categories.find((category) => category.id === id);
}
