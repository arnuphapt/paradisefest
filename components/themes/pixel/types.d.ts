import type { DetailedHTMLProps, HTMLAttributes, ReactNode } from "react";

export type PiixButtonTone =
  | "lime"
  | "coral"
  | "violet"
  | "sky"
  | "sun"
  | "mint"
  | "ink"
  | "paper";

export type PiixLook = "glow" | "chrome" | "glass" | "riso" | "crt";

export type PiixToastTone = "info" | "ok" | "warn" | "error";

export interface PiixUiToastOptions {
  tone?: PiixToastTone;
  title?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export interface PiixUiAPI {
  toast: (
    message: string,
    options?: PiixUiToastOptions
  ) => { close?: () => void } | void;
}

type CustomElProps<T extends HTMLElement = HTMLElement> = DetailedHTMLProps<
  HTMLAttributes<T>,
  T
> & {
  children?: ReactNode;
};

export interface PiixButtonElementProps extends CustomElProps {
  tone?: PiixButtonTone;
  size?: "sm" | "md" | "lg";
  pal?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean | "";
}

export interface PiixGlowCardElementProps extends CustomElProps {
  look?: PiixLook;
  palette?: string;
  pixel?: number | string;
  tilt?: "none";
}

export interface PiixDialogElementProps extends CustomElProps {
  look?: PiixLook;
  palette?: string;
  pixel?: number | string;
  open?: boolean | "";
  width?: string;
}

export interface PiixTabsElementProps extends CustomElProps {
  selected?: number | string;
  palette?: string;
  pixel?: number | string;
}

export interface PiixInputElementProps extends CustomElProps {
  look?: PiixLook;
  palette?: string;
  pixel?: number | string;
  name?: string;
  type?: string;
  value?: string;
  placeholder?: string;
  required?: boolean | "";
  disabled?: boolean | "";
  autocomplete?: string;
  maxlength?: number | string;
}

export interface PiixToasterElementProps extends CustomElProps {
  position?:
    | "bottom-right"
    | "bottom-left"
    | "top-right"
    | "top-left"
    | "bottom"
    | "top";
  theme?: "dark" | "light";
}

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "piix-button": PiixButtonElementProps;
      "piix-glow-card": PiixGlowCardElementProps;
      "piix-dialog": PiixDialogElementProps;
      "piix-tabs": PiixTabsElementProps;
      "piix-input": PiixInputElementProps;
      "piix-toaster": PiixToasterElementProps;
    }
  }
}
