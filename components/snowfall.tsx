"use client";

import { useEffect, useRef } from "react";
import { SEASON } from "@/lib/season";

type Flake = {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
  alpha: number;
  blur: boolean;
};

function makeFlake(w: number, h: number, randomY: boolean): Flake {
  const foreground = Math.random() < 0.1;
  const r = foreground ? 4.6 + Math.random() * 2.4 : 2 + Math.random() * 2.8;
  return {
    x: Math.random() * w,
    y: randomY ? Math.random() * h : -r * 2,
    r,
    vy: foreground ? 0.9 + Math.random() * 0.6 : 0.35 + (r / 4.5) * 0.65,
    vx: 0.25 + Math.random() * 0.45,
    phase: Math.random() * Math.PI * 2,
    alpha: foreground ? 0.5 + Math.random() * 0.2 : 0.7 + Math.random() * 0.3,
    blur: foreground,
  };
}

export function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (SEASON !== "xmas") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let flakes: Flake[] = [];
    let t = 0;

    const targetCount = () => (w < 700 ? 40 : 90);

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const want = targetCount();
      if (flakes.length === 0) {
        flakes = Array.from({ length: want }, () => makeFlake(w, h, true));
      } else if (flakes.length < want) {
        while (flakes.length < want) flakes.push(makeFlake(w, h, true));
      } else if (flakes.length > want) {
        flakes.length = want;
      }
    };

    const stop = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const draw = () => {
      if (document.hidden || motionQuery.matches) {
        raf = 0;
        return;
      }
      t += 0.016;
      ctx.clearRect(0, 0, w, h);

      for (const f of flakes) {
        f.y += f.vy;
        f.x += Math.sin(t + f.phase) * f.vx;

        if (f.y - f.r > h) {
          f.y = -f.r * 2;
          f.x = Math.random() * w;
        }
        if (f.x - f.r > w) f.x = -f.r;
        else if (f.x + f.r < 0) f.x = w + f.r;

        ctx.save();
        ctx.globalAlpha = f.alpha;
        ctx.fillStyle = "#ffffff";
        // soft ink halo so white flakes still read on cream paper
        ctx.shadowColor = "rgba(43, 33, 28, 0.45)";
        ctx.shadowBlur = f.blur ? 8 : 3;
        ctx.shadowOffsetY = 1;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      raf = requestAnimationFrame(draw);
    };

    const start = () => {
      if (motionQuery.matches || document.hidden || raf) return;
      raf = requestAnimationFrame(draw);
    };

    const onMotionChange = () => {
      if (motionQuery.matches) {
        stop();
        ctx.clearRect(0, 0, w, h);
      } else {
        start();
      }
    };

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    resize();
    if (!motionQuery.matches) start();

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      stop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, []);

  if (SEASON !== "xmas") return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="snowfall-canvas"
    />
  );
}
