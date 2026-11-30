"use client";

export interface DeeptalkCardProps {
  questionText: string;
  categoryLabel: string;
  index: number;
  total: number;
  flipped: boolean;
  onFlip: () => void;
}

export function DeeptalkCard({
  questionText,
  categoryLabel,
  index,
  total,
  flipped,
  onFlip,
}: DeeptalkCardProps) {
  return (
    <button
      type="button"
      onClick={onFlip}
      aria-pressed={flipped}
      aria-label={
        flipped
          ? `ไพ่ใบที่ ${index + 1} จาก ${total}: ${questionText} — แตะเพื่อคว่ำการ์ด`
          : `ไพ่ใบที่ ${index + 1} จาก ${total} หมวด${categoryLabel} — แตะเพื่อเปิดอ่านคำถาม`
      }
      className="deeptalk-card-btn group block w-full max-w-md mx-auto text-left [perspective:1000px]"
    >
      <div
        className={`relative grid min-h-[300px] w-full [transform-style:preserve-3d] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none motion-reduce:[transform:none] ${
          flipped ? "[transform:rotateY(180deg)]" : ""
        }`}
      >
        {/* Card Back (face-down) */}
        <div
          aria-hidden={flipped}
          className={`dt-face deeptalk-card-back col-start-1 row-start-1 flex flex-col justify-between p-6 [backface-visibility:hidden] transition-opacity duration-150 ${
            flipped ? "motion-reduce:opacity-0" : "motion-reduce:opacity-100"
          }`}
        >
          <div className="dt-meta">
            <span>deeptalk · {categoryLabel}</span>
            <span className="tabular-nums">
              {index + 1} / {total}
            </span>
          </div>

          <div className="card-back-inner my-4 flex flex-1 flex-col items-center justify-center p-6 text-center">
            <span className="font-display text-5xl leading-snug">
              just us.
            </span>
            <span className="mt-3 text-sm font-medium">
              แตะเพื่อเปิดการ์ด
            </span>
          </div>

          <div className="dt-hint">
            กด Enter หรือ Space เพื่อพลิกไพ่
          </div>
        </div>

        {/* Card Front (question revealed) */}
        <div
          aria-hidden={!flipped}
          className={`dt-face deeptalk-card-front col-start-1 row-start-1 flex flex-col justify-between p-6 [backface-visibility:hidden] [transform:rotateY(180deg)] motion-reduce:[transform:none] transition-opacity duration-150 ${
            flipped
              ? "motion-reduce:opacity-100"
              : "motion-reduce:opacity-0 motion-reduce:pointer-events-none"
          }`}
        >
          <div className="dt-meta">
            <span>{categoryLabel}</span>
            <span className="tabular-nums">
              {index + 1} / {total}
            </span>
          </div>

          <p className="dt-question my-6 text-balance text-center font-display text-2xl sm:text-3xl">
            {questionText}
          </p>

          <div className="dt-hint">
            แตะอีกครั้งเพื่อคว่ำการ์ด
          </div>
        </div>
      </div>
    </button>
  );
}
