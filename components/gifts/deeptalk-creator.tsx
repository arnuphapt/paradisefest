"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useEffect, useMemo, useState } from "react";
import {
  createDeeptalkGift,
  type CreateDeeptalkState,
} from "@/app/create/deeptalk/actions";
import { Scrap } from "@/components/gift-visual";
import { ShareSheet } from "@/components/share-sheet";
import { Tape } from "@/components/tape";
import { SeasonDecor } from "@/components/season-decor";
import { art } from "@/lib/season";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, type TabItem } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast";
import {
  DEEPTALK_CONTENT,
  getDeeptalkCategory,
  type DeeptalkCategoryId,
} from "@/content/deeptalk";
import type { DeeptalkGift } from "@/lib/gifts";
import { DeeptalkReveal } from "./deeptalk-reveal";

const INITIAL_STATE: CreateDeeptalkState = { status: "idle" };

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
  const [dismissedSlug, setDismissedSlug] = useState<string | null>(null);
  const [state, formAction, pending] = useActionState(
    createDeeptalkGift,
    INITIAL_STATE
  );

  useEffect(() => {
    if (state.status === "error") {
      void toast({
        tone: "error",
        title: "สร้างลิงก์ไม่สำเร็จ",
        message: state.error,
      });
    } else if (state.status === "success") {
      void toast({
        tone: "ok",
        title: "สร้างการ์ดคำถามแล้ว",
        message: "ส่งลิงก์หรือ QR Code ให้เขาได้เลย",
      });
    }
  }, [state]);

  const createdGift =
    state.status === "success" && state.slug !== dismissedSlug ? state : null;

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
            <div className="flex items-center justify-between gap-2 text-sm text-muted">
              <span>
                เลือกคำถามที่อยากส่ง ({ids.length} / {category.questions.length}{" "}
                ข้อ)
              </span>
              {ids.length < category.questions.length ? (
                <button
                  type="button"
                  onClick={() => selectAllInCategory(category.id)}
                  className="link-ink min-h-9 px-1"
                >
                  เลือกทั้งหมด
                </button>
              ) : null}
            </div>
            <ul>
              {category.questions.map((q) => {
                const checked = ids.includes(q.id);
                return (
                  <li key={q.id}>
                    <label className="question-row">
                      <input
                        type="checkbox"
                        name="questionIds"
                        value={q.id}
                        checked={checked}
                        onChange={() => toggleQuestion(category.id, q.id)}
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
    <div className="creator-workspace">
      <div className="creator-settings space-y-6">
        {createdGift ? (
          <Card>
            <div className="space-y-5">
              <div className="space-y-2">
                <h2 className="font-display text-xl font-bold text-foreground">
                  สร้างเสร็จแล้ว
                </h2>
                <p className="text-sm leading-relaxed text-muted">
                  ส่งลิงก์หรือดาวน์โหลด QR Code จากปุ่มแชร์ด้านล่าง
                  หรือลองเปิดหน้าของขวัญที่สร้างไว้ได้เลย
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <ShareSheet
                  path={`/g/${createdGift.slug}`}
                  title={createdGift.title}
                  fileName={`paradisefest-${createdGift.slug}-qr`}
                />
                <Link
                  href={`/g/${createdGift.slug}`}
                  className="sticker sticker--primary sticker--sm"
                >
                  เปิดหน้าของขวัญ
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setDismissedSlug(createdGift.slug)}
                >
                  สร้างชุดใหม่อีกครั้ง
                </Button>
              </div>
            </div>
          </Card>
        ) : (
          <Card>
            <form action={formAction} className="space-y-6">
              <input type="hidden" name="category" value={categoryId} />
              <div>
                <h2 className="font-display text-lg font-bold text-foreground">
                  เลือกหมวดคำถาม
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
                  เขียนถึงเขา
                </h2>
                <Input
                  label="ชื่อผู้ส่ง"
                  name="sender_name"
                  placeholder="เช่น ฟ้า หรือ พี่นนท์"
                  maxLength={60}
                  required
                  value={senderName}
                  onChange={setSenderName}
                />
                <div className="notebook-field">
                  <label htmlFor="deeptalk-message">
                    ข้อความถึงผู้รับ
                  </label>
                  <textarea
                    id="deeptalk-message"
                    name="message"
                    rows={3}
                    maxLength={500}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="เขียนข้อความสั้นๆ ก่อนเริ่มเปิดการ์ด..."
                  />
                </div>
              </div>

              <div className="border-t-2 border-dashed border-foreground/30 pt-5">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={pending}
                >
                  {pending ? "กำลังสร้างลิงก์..." : "สร้างลิงก์ของขวัญ"}
                </Button>
              </div>
            </form>
          </Card>
        )}
        <Image src={art("dried-flowers-b")} alt="" width={1024} height={1536} sizes="100px" className="press press--b" aria-hidden="true" />
      </div>

      <section
        aria-label="ตัวอย่างหน้าผู้รับ"
        className="creator-preview"
      >
        <Scrap color="blue" className="stage-scrap stage-scrap--a" />
        <Scrap color="red" className="stage-scrap stage-scrap--b" />
        <Tape color="yellow" className="tape-tl" />
        <Image src={art("paperclip")} alt="" width={1024} height={1536} sizes="48px" className="clip" aria-hidden="true" />
        <div className="stage-paper">
          <SeasonDecor slot="stage" />
          <div className="creator-preview-label">
            <h2>
              แบบที่เขาจะเห็น
            </h2>
            <span>แตะการ์ดเพื่อเปิดอ่าน</span>
          </div>
          <DeeptalkReveal
            key={`${categoryId}-${selectedIds.length}`}
            gift={previewGift}
          />
        </div>
        <Image src={art("dried-flowers-a")} alt="" width={1024} height={1536} sizes="110px" className="press press--a" aria-hidden="true" />
      </section>
    </div>
  );
}
