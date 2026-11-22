"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { markGiftOpenedAction } from "@/app/g/[slug]/actions";
import { Button } from "@/components/ui/button";
import { getDeeptalkCategory } from "@/content/deeptalk";
import type { DeeptalkGift } from "@/lib/gifts";
import { DeeptalkCard } from "./deeptalk-card";

export interface DeeptalkRevealProps {
  gift: DeeptalkGift;
  keyboardScope?: "global" | "container";
  trackOpen?: boolean;
}

function shouldIgnoreArrowKey(event: KeyboardEvent): boolean {
  if (document.querySelector("dialog[open], piix-dialog[open]")) {
    return true;
  }

  return event.composedPath().some(
    (target) =>
      target instanceof HTMLElement &&
      (target.matches("input, textarea, select, piix-input") ||
        target.isContentEditable)
  );
}

export function DeeptalkReveal({
  gift,
  keyboardScope = "container",
  trackOpen = false,
}: DeeptalkRevealProps) {
  const category = getDeeptalkCategory(gift.payload.category);
  const questions = (category?.questions ?? []).filter((q) =>
    gift.payload.questionIds.includes(q.id)
  );

  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const openedSentRef = useRef(false);

  const handleFlip = () => {
    if (!flipped && trackOpen && !openedSentRef.current) {
      openedSentRef.current = true;
      void markGiftOpenedAction(gift.slug).catch(() => {});
    }
    setFlipped((prev) => !prev);
  };

  const total = questions.length;
  const safeIndex = total > 0 ? Math.min(index, total - 1) : 0;
  const currentQuestion = questions[safeIndex];

  const goPrev = useCallback(() => {
    setIndex((prev) => {
      const next = Math.max(0, prev - 1);
      if (next !== prev) setFlipped(false);
      return next;
    });
  }, []);

  const goNext = useCallback(() => {
    setIndex((prev) => {
      const next = Math.min(Math.max(0, total - 1), prev + 1);
      if (next !== prev) setFlipped(false);
      return next;
    });
  }, [total]);

  useEffect(() => {
    if (keyboardScope !== "global" || total === 0) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (shouldIgnoreArrowKey(e)) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [keyboardScope, total, goPrev, goNext]);

  return (
    <div
      className="space-y-8"
      onKeyDown={
        keyboardScope === "container"
          ? (e) => {
              if (shouldIgnoreArrowKey(e.nativeEvent)) return;
              if (e.key === "ArrowLeft") {
                e.preventDefault();
                goPrev();
              } else if (e.key === "ArrowRight") {
                e.preventDefault();
                goNext();
              }
            }
          : undefined
      }
    >
      <header className="gift-note border-theme border-border-strong bg-surface p-6 rounded-card shadow-card">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-sm font-semibold text-accent">
            จาก {gift.sender_name || "เพื่อนคนหนึ่ง"}
          </p>
          {category ? (
            <span className="text-xs font-semibold text-muted">
              หมวด{category.label}
            </span>
          ) : null}
        </div>
        {gift.title ? (
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground">
            {gift.title}
          </h2>
        ) : null}
        {gift.message ? (
          <p className="mt-2 max-w-[65ch] text-base leading-relaxed text-muted">
            {gift.message}
          </p>
        ) : null}
      </header>

      {total === 0 || !currentQuestion ? (
        <div className="border-theme border-dashed border-border-strong bg-surface p-8 text-center text-sm text-muted rounded-card">
          ยังไม่มีคำถามที่เลือกไว้ในชุดนี้
        </div>
      ) : (
        <section aria-label="สำรับการ์ดคำถาม" className="space-y-6">
          <DeeptalkCard
            questionText={currentQuestion.text}
            categoryLabel={category?.label ?? gift.payload.category}
            index={safeIndex}
            total={total}
            flipped={flipped}
            onFlip={handleFlip}
          />

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              disabled={safeIndex <= 0}
              onClick={goPrev}
            >
              ก่อนหน้า
            </Button>

            <span
              aria-live="polite"
              className="min-w-[68px] text-center text-sm font-bold tabular-nums text-foreground"
            >
              {safeIndex + 1} / {total}
            </span>

            <Button
              variant="secondary"
              size="sm"
              onClick={handleFlip}
            >
              {flipped ? "คว่ำการ์ด" : "เปิดคำถาม"}
            </Button>

            <Button
              variant="primary"
              size="sm"
              disabled={safeIndex >= total - 1}
              onClick={goNext}
            >
              ถัดไป
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
