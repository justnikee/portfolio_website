"use client";

import { useEffect, useRef, type CSSProperties } from "react";

const APPEAR_DURATION = 0.65;

export type SceneTheme = "system" | "light" | "dark";
export type FrameRenderer = (
  pixels: Uint32Array, width: number, height: number, dark: boolean,
  time: number, reveal: number, pointer: number, strength: number,
) => void;

function defaultGrid(width: number, height: number) {
  return { width: Math.ceil(width / 2), height: Math.ceil(height / 2) };
}

export function PixelScene({ render, grid = defaultGrid, theme, paused = false, className, style }: {
  render: FrameRenderer;
  grid?: typeof defaultGrid;
  theme: SceneTheme;
  paused?: boolean;
  className?: string | undefined;
  style?: CSSProperties;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const settings = useRef({ render, theme, paused });
  const refresh = useRef<(() => void) | null>(null);

  // Update the current frame without restarting the entrance or resetting the clock.
  useEffect(() => {
    settings.current = { render, theme, paused };
    refresh.current?.();
  }, [render, theme, paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let image: ImageData;
    let pixels: Uint32Array;
    let visible = false;
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
    let elapsed = 0;
    let reveal = reducedMotion.matches || settings.current.paused ? 1 : 0;
    let pointer = 0.5;
    let target = 0.5;
    let hovered = false;
    let strength = 0;
    let frame = 0;
    let timer = 0;
    let previous = 0;

    const draw = () => {
      if (!image) return;
      const { render, theme } = settings.current;
      const dark = theme === "system" ? systemDark.matches : theme === "dark";
      render(
        pixels, image.width, image.height, dark,
        reducedMotion.matches ? 0 : elapsed, reveal, pointer, strength,
      );
      context.putImageData(image, 0, 0);
    };

    const tick = (now: number) => {
      const dt = previous ? Math.min(0.1, (now - previous) / 1000) : 0;
      previous = now;
      elapsed += dt;
      pointer += (target - pointer) * (1 - Math.exp(-dt * 12));
      reveal = Math.min(1, reveal + dt / APPEAR_DURATION);
      strength = hovered ? Math.min(1, strength + dt * 2.4) : Math.max(0, strength - dt * 1.6);
      draw();

      // Sleep between ambient frames.
      const delay = reveal < 1 || strength > 0 ? 24 : 44;
      timer = window.setTimeout(() => {
        frame = window.requestAnimationFrame(tick);
      }, delay);
    };

    const stop = () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      previous = 0;
    };

    const syncPlayback = () => {
      stop();
      if (reducedMotion.matches || settings.current.paused) {
        reveal = 1;
        strength = 0;
        hovered = false;
      } else if (visible && !document.hidden) {
        frame = window.requestAnimationFrame(tick);
      }
    };

    let wasPaused = settings.current.paused;
    refresh.current = () => {
      if (wasPaused !== settings.current.paused) {
        wasPaused = settings.current.paused;
        syncPlayback();
      }
      draw();
    };
    const motionChanged = () => {
      syncPlayback();
      draw();
    };

    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width <= 0 || height <= 0) return;
      const size = grid(width, height);
      if (image && image.width === size.width && image.height === size.height) return;
      canvas.width = size.width;
      canvas.height = size.height;
      image = context.createImageData(canvas.width, canvas.height);
      pixels = new Uint32Array(image.data.buffer);
      draw();
    });
    resize.observe(canvas);

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    });
    intersection.observe(canvas);

    const move = (event: PointerEvent) => {
      if (settings.current.paused || reducedMotion.matches || event.pointerType !== "mouse") return;
      hovered = true;
      target = event.offsetX / canvas.clientWidth;
    };
    const leave = () => {
      hovered = false;
    };
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointercancel", leave);
    document.addEventListener("visibilitychange", syncPlayback);
    reducedMotion.addEventListener("change", motionChanged);
    systemDark.addEventListener("change", draw);

    return () => {
      stop();
      resize.disconnect();
      intersection.disconnect();
      refresh.current = null;
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointercancel", leave);
      document.removeEventListener("visibilitychange", syncPlayback);
      reducedMotion.removeEventListener("change", motionChanged);
      systemDark.removeEventListener("change", draw);
    };
  }, [grid]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{ display: "block", width: "100%", height: "100%", imageRendering: "pixelated", ...style }}
    />
  );
}
