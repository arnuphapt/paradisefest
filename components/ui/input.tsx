"use client";

import { useId } from "react";

export interface InputProps {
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

export function Input({
  label,
  id,
  onChange,
  className = "",
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className={`notebook-field ${className}`}>
      <label htmlFor={inputId}>{label}</label>
      <input
        {...props}
        id={inputId}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
      />
    </div>
  );
}
