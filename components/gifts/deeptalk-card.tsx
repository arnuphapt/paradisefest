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
      className="group block w-full max-w-md mx-auto text-left [perspective:1000px] rounded-card focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
    >
      <div
        className={`relative grid min-h-[260px] w-full [transform-style:preserve-3d] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none motion-reduce:[transform:none] ${
          flipped ? "[transform:rotateY(180deg)]" : ""
        }`}
      >
        {/* Card Back (face-down) */}
        <div
          aria-hidden={flipped}
          className={`col-start-1 row-start-1 flex flex-col justify-between border-theme border-border-strong bg-accent-soft p-6 text-foreground rounded-card shadow-card [backface-visibility:hidden] transition-opacity duration-150 ${
            flipped ? "motion-reduce:opacity-0" : "motion-reduce:opacity-100"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold tracking-wider text-accent uppercase">
            <span>DEEPTALK · {categoryLabel}</span>
            <span className="tabular-nums">
              {index + 1} / {total}
            </span>
          </div>

          <div className="my-4 flex flex-1 flex-col items-center justify-center border-theme border-dashed border-border-strong bg-surface/80 p-6 text-center rounded-control">
            <span className="font-display text-2xl font-bold tracking-tight text-foreground">
              ?
            </span>
            <span className="mt-2 text-sm font-semibold text-foreground">
              แตะเพื่อเปิดการ์ด
            </span>
          </div>

          <div className="text-center text-xs text-muted">
            กด Enter หรือ Space เพื่อพลิกไพ่
          </div>
        </div>

        {/* Card Front (question revealed) */}
        <div
          aria-hidden={!flipped}
          className={`col-start-1 row-start-1 flex flex-col justify-between border-theme border-border-strong bg-surface p-6 text-foreground rounded-card shadow-card [backface-visibility:hidden] [transform:rotateY(180deg)] motion-reduce:[transform:none] transition-opacity duration-150 ${
            flipped
              ? "motion-reduce:opacity-100"
              : "motion-reduce:opacity-0 motion-reduce:pointer-events-none"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold tracking-wider text-accent uppercase">
            <span>{categoryLabel}</span>
            <span className="tabular-nums">
              {index + 1} / {total}
            </span>
          </div>

          <p className="my-6 text-balance text-center font-display text-xl font-bold leading-snug text-foreground sm:text-2xl">
            {questionText}
          </p>

          <div className="text-center text-xs text-muted">
            แตะอีกครั้งเพื่อคว่ำการ์ด
          </div>
        </div>
      </div>
    </button>
  );
}
