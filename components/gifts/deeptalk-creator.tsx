"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, type TabItem } from "@/components/ui/tabs";
import {
  DEEPTALK_CONTENT,
  getDeeptalkCategory,
  type DeeptalkCategoryId,
} from "@/content/deeptalk";
import type { DeeptalkGift } from "@/lib/gifts";
import { DeeptalkReveal } from "./deeptalk-reveal";

function buildDefaultSelection(): Record<DeeptalkCategoryId, string[]> {
  return {
    love: DEEPTALK_CONTENT.categories[0].questions.map((q) => q.id),
    friends: DEEPTALK_CONTENT.categories[1].questions.map((q) => q.id),
    family: DEEPTALK_CONTENT.categories[2].questions.map((q) => q.id),
  };
}

export function DeeptalkCreator() {
  const [categoryId, setCategoryId] = useState<DeeptalkCategoryId>("love");
  const [selectedByCategory, setSelectedByCategory] = useState<
    Record<DeeptalkCategoryId, string[]>
  >(buildDefaultSelection);
  const [senderName, setSenderName] = useState("ฟ้า");
  const [message, setMessage] = useState(
    "เปิดทีละใบแล้วเล่าให้ฟังหน่อยนะว่าคิดยังไง"
  );

  const activeCategory = useMemo(
    () => getDeeptalkCategory(categoryId) ?? DEEPTALK_CONTENT.categories[0],
    [categoryId]
  );

  const selectedIds = selectedByCategory[categoryId];

  const toggleQuestion = (catId: DeeptalkCategoryId, questionId: string) => {
    setSelectedByCategory((prev) => {
      const current = prev[catId];
      const exists = current.includes(questionId);
      const next = exists
        ? current.filter((id) => id !== questionId)
        : [...current, questionId];
      return { ...prev, [catId]: next };
    });
  };

  const selectAllInCategory = (catId: DeeptalkCategoryId) => {
    const cat = getDeeptalkCategory(catId);
    if (!cat) return;
    setSelectedByCategory((prev) => ({
      ...prev,
      [catId]: cat.questions.map((q) => q.id),
    }));
  };

  const tabItems: readonly TabItem[] = DEEPTALK_CONTENT.categories.map(
    (category) => {
      const ids = selectedByCategory[category.id];
      return {
        value: category.id,
        label: category.label,
        content: (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs text-muted">
              <span>
                เลือกคำถามที่อยากส่ง ({ids.length} / {category.questions.length}{" "}
                ข้อ)
              </span>
              {ids.length < category.questions.length ? (
                <button
                  type="button"
                  onClick={() => selectAllInCategory(category.id)}
                  className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  เลือกทั้งหมด
                </button>
              ) : null}
            </div>
            <ul className="space-y-2">
              {category.questions.map((q) => {
                const checked = ids.includes(q.id);
                return (
                  <li key={q.id}>
                    <label className="flex cursor-pointer items-start gap-3 border-theme border-border bg-surface p-3 text-sm leading-relaxed text-foreground rounded-control transition-colors hover:border-border-strong">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleQuestion(category.id, q.id)}
                        className="mt-1 h-4 w-4 shrink-0 accent-[var(--theme-accent)]"
                      />
                      <span>{q.text}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>
        ),
      };
    }
  );

  const previewGift: DeeptalkGift = {
    id: "preview",
    slug: "preview",
    type: "deeptalk",
    title: `ชวนคุยหมวด${activeCategory.label}`,
    message: message.trim(),
    sender_name: senderName.trim() || "ผู้ส่ง",
    created_at: "2026-11-21T00:00:00.000Z",
    payload: {
      category: categoryId,
      questionIds: selectedIds,
    },
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      <div className="space-y-6 lg:col-span-6">
        <Card>
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-lg font-bold text-foreground">
                1. เลือกหมวดคำถาม
              </h2>
              <div className="mt-3">
                <Tabs
                  items={tabItems}
                  value={categoryId}
                  onValueChange={(next) =>
                    setCategoryId(next as DeeptalkCategoryId)
                  }
                />
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-foreground">
                2. ชื่อผู้ส่งและข้อความ
              </h2>
              <Input
                label="ชื่อผู้ส่ง"
                name="sender_name"
                placeholder="เช่น ฟ้า หรือ พี่นนท์"
                value={senderName}
                onChange={setSenderName}
              />
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="deeptalk-message"
                  className="text-xs font-semibold tracking-wider text-muted uppercase"
                >
                  ข้อความถึงผู้รับ
                </label>
                <textarea
                  id="deeptalk-message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="เขียนข้อความสั้นๆ ก่อนเริ่มเปิดการ์ด..."
                  className="w-full border-theme border-border-strong bg-surface px-4 py-3 text-base text-foreground placeholder:text-muted/70 rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                />
              </div>
            </div>

            <div className="space-y-2 border-t-2 border-border pt-5">
              <Button variant="primary" size="lg" disabled>
                สร้างลิงก์ของขวัญ
              </Button>
              <p className="text-xs leading-relaxed text-muted">
                ยังไม่สามารถบันทึกลิงก์ได้ในตอนนี้ — จะเปิดให้สร้างและแชร์ลิงก์
                /g/[slug] เมื่อเชื่อมต่อฐานข้อมูลแล้ว
              </p>
            </div>
          </div>
        </Card>
      </div>

      <section
        aria-label="ตัวอย่างหน้าผู้รับ"
        className="space-y-4 lg:col-span-6"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-foreground">
            ตัวอย่างหน้าผู้รับ (Preview)
          </h2>
          <span className="text-xs text-muted">ลองคลิกเปิดไพ่ได้เลย</span>
        </div>
        <DeeptalkReveal
          key={`${categoryId}-${selectedIds.length}`}
          gift={previewGift}
        />
      </section>
    </div>
  );
}
