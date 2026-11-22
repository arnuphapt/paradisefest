"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from "react";
import { PixelButton } from "./button";
import { DARK_FRAME_VARS } from "./card";
import { usePiixpalReady } from "./piixpal-loader";

export interface PixelDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function PixelDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  className = "",
  isNight = false,
}: PixelDialogProps & { isNight?: boolean }) {
  const ready = usePiixpalReady();
  const dialogRef = useRef<HTMLElement & { close: () => void }>(null);
  const fallbackDialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);
  const controlledStateRef = useRef({ open, onOpenChange });
  const titleId = useId();
  const descriptionId = `${titleId}-description`;

  useLayoutEffect(() => {
    controlledStateRef.current = { open, onOpenChange };
    if (open && !wasOpenRef.current) {
      const activeElement = document.activeElement;
      openerRef.current =
        activeElement instanceof HTMLElement ? activeElement : null;
    }
    wasOpenRef.current = open;
  }, [open, onOpenChange]);

  const restoreOpenerFocus = useCallback(() => {
    const opener = openerRef.current;
    if (!opener?.isConnected) return;
    const control = opener.shadowRoot?.querySelector<HTMLElement>(
      "button, input, [tabindex]"
    );
    (control ?? opener).focus();
  }, []);

  useEffect(() => {
    if (!ready) return;
    const el = dialogRef.current;
    if (!el) return;

    const handleClose = () => {
      restoreOpenerFocus();
      onOpenChange(false);
    };
    el.addEventListener("close", handleClose);
    return () => el.removeEventListener("close", handleClose);
  }, [ready, onOpenChange, restoreOpenerFocus]);

  useEffect(() => {
    if (!ready) return;
    const el = dialogRef.current;
    if (!el) return;
    if (open) {
      el.setAttribute("open", "");
    } else {
      el.removeAttribute("open");
    }

    return () => {
      const wasModalOpen = el.hasAttribute("open");
      el.close();
      if (wasModalOpen && controlledStateRef.current.open) {
        controlledStateRef.current.onOpenChange(false);
      }
    };
  }, [ready, open]);

  useEffect(() => {
    if (ready) return;
    const el = fallbackDialogRef.current;
    if (!el) return;

    if (open && !el.open) {
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }

    return () => {
      if (el.open) el.close();
    };
  }, [ready, open]);

  if (!ready) {
    return (
      <dialog
        ref={fallbackDialogRef}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        className="fixed inset-0 m-auto max-h-[calc(100vh-2rem)] w-[calc(100%_-_2rem)] max-w-lg overflow-auto border-0 bg-transparent p-0 text-foreground backdrop:bg-black/60"
        onCancel={() => onOpenChange(false)}
        onClose={(e) => {
          if (e.currentTarget.isConnected && !e.currentTarget.open) {
            restoreOpenerFocus();
            onOpenChange(false);
          }
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onOpenChange(false);
        }}
      >
        <div
          className={`w-full max-w-lg border-theme border-border-strong bg-surface p-6 text-foreground rounded-card shadow-card ${className}`}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2
                id={titleId}
                className="font-display text-xl font-bold text-foreground"
              >
                {title}
              </h2>
              {description ? (
                <p id={descriptionId} className="mt-1.5 text-sm text-muted">
                  {description}
                </p>
              ) : null}
            </div>
            <PixelButton
              variant="ghost"
              size="sm"
              isNight={isNight}
              aria-label="ปิดหน้าต่าง"
              onClick={() => onOpenChange(false)}
            >
              X
            </PixelButton>
          </div>
          <div className="mt-5">{children}</div>
        </div>
      </dialog>
    );
  }

  return (
    <piix-dialog
      ref={dialogRef}
      look="glow"
      palette={isNight ? "violet" : "sunset"}
      pixel={3}
      style={DARK_FRAME_VARS}
      className={className}
    >
      <h2>{title}</h2>
      {description ? <p>{description}</p> : null}
      <div>{children}</div>
    </piix-dialog>
  );
}
