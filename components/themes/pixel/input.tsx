"use client";

import { useEffect, useId, useRef } from "react";
import { usePiixpalReady } from "./piixpal-loader";

export interface PixelInputProps {
  label: string;
  id?: string;
  name?: string;
  type?: "text" | "email" | "password" | "search" | "url";
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  autoComplete?: string;
  maxLength?: number;
  onChange?: (value: string) => void;
  className?: string;
}

export function PixelInput({
  label,
  id,
  name,
  type = "text",
  value,
  defaultValue,
  placeholder,
  required,
  disabled,
  readOnly,
  autoComplete,
  maxLength,
  onChange,
  className = "",
  isNight = false,
}: PixelInputProps & { isNight?: boolean }) {
  const ready = usePiixpalReady();
  const autoId = useId();
  const inputId = id ?? autoId;
  const inputRef = useRef<HTMLElement & { value?: string }>(null);
  const palette = isNight ? "violet" : "sunset";

  useEffect(() => {
    if (!ready || readOnly) return;
    const el = inputRef.current;
    if (!el) return;

    const handleInput = () => {
      onChange?.(el.value ?? "");
    };

    el.addEventListener("input", handleInput);
    return () => el.removeEventListener("input", handleInput);
  }, [ready, readOnly, onChange]);

  useEffect(() => {
    if (!ready || readOnly || value === undefined) return;
    const el = inputRef.current;
    if (el && el.value !== value) {
      el.value = value;
    }
  }, [ready, readOnly, value, palette]);

  if (!ready || readOnly) {
    return (
      <div className={`flex flex-col gap-2 ${className}`}>
        <label
          htmlFor={inputId}
          className="text-xs font-semibold tracking-wider text-muted uppercase"
        >
          {label}
        </label>
        <input
          id={inputId}
          name={name}
          type={type}
          value={value}
          defaultValue={defaultValue}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          autoComplete={autoComplete}
          maxLength={maxLength}
          onChange={onChange ? (e) => onChange(e.target.value) : undefined}
          className="w-full border-theme border-border-strong bg-surface px-4 py-3 text-base text-foreground placeholder:text-muted/70 rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>
    );
  }

  return (
    <piix-input
      ref={inputRef}
      look="glow"
      palette={palette}
      pixel={3}
      name={name}
      type={type}
      value={value ?? defaultValue}
      placeholder={placeholder}
      required={required ? "" : undefined}
      disabled={disabled ? "" : undefined}
      autocomplete={autoComplete}
      maxlength={maxLength}
      className={className}
    >
      {label}
    </piix-input>
  );
}
