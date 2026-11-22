"use client";

import { useEffect, useState } from "react";
import type { PiixUiAPI } from "./types";

let loadPromise: Promise<PiixUiAPI | null> | null = null;

export function loadPiixpalClient(): Promise<PiixUiAPI | null> {
  if (typeof window === "undefined") {
    return Promise.resolve(null);
  }
  if (!loadPromise) {
    loadPromise = import("piixpal/react")
      .then((mod) => mod.loadPiixpal())
      .then((api) => (api as PiixUiAPI | undefined) ?? null)
      .catch(() => null);
  }
  return loadPromise;
}

export function usePiixpalReady(): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    loadPiixpalClient().then((api) => {
      if (active && api) {
        setReady(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return ready;
}
