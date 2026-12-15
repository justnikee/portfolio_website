"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { pixelSprite } from "@/components/shared/pixel-icon";
import styles from "./about-mascots.module.css";

const MASCOTS = [
  { id: "cat", name: "rooftop cat" },
  { id: "robot", name: "robot" },
  { id: "headphones", name: "headphones" },
  { id: "terminal", name: "terminal" },
  { id: "rabbit", name: "rabbit" },
  { id: "conductor", name: "metro conductor" },
] as const;

const SLOTS = [
  { side: "left", delay: "0.25s" },
  { side: "right", delay: "0.55s" },
] as const;

const SWAP_DELAY = 190;

function nextIndex(current: number, taken: number) {
  const next = (current + 1) % MASCOTS.length;
  return next === taken ? (next + 1) % MASCOTS.length : next;
}

function MascotArt({ mascot }: { mascot: (typeof MASCOTS)[number] }) {
  const ledge = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      viewBox="0 0 64 56"
      aria-hidden="true"
      focusable="false"
      shapeRendering="crispEdges"
      className={styles.art}
    >
      <clipPath id={ledge}>
        <rect width="64" height="44" />
      </clipPath>
      <g clipPath={`url(#${ledge})`}>
        <g className={styles.body}>
          <use href={`${pixelSprite}#mascot-${mascot.id}`} x="8" y="8" width="48" height="36" />
          <g className={styles.face}>
            <g className={styles.blink} fill="#61e7ff">
              <rect x="23" y="26" width="4" height="7" />
              <rect x="37" y="26" width="4" height="7" />
            </g>
            <path className={styles.cheek} fill="#ff4889" d="M19 34h5v2h-5zM40 34h5v2h-5z" />
          </g>
        </g>
      </g>
      <g className={styles.hands}>
        {[14, 38].map((x) => (
          <g key={x} transform={`translate(${x} 40)`}>
            <path fill="#161c4d" d="M2 0h8v2h2v5H0V2h2z" />
            <path fill="#ada9f3" d="M2 2h8v3H2z" />
            <path fill="#5759c6" d="M4 4h2v2H4zM8 4h2v2H8z" />
          </g>
        ))}
      </g>
    </svg>
  );
}

export function AboutMascots() {
  const [picked, setPicked] = useState<[number, number]>([0, 1]);
  const [ducking, setDucking] = useState<[boolean, boolean]>([false, false]);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const timeouts = timers.current;
    return () => timeouts.forEach((timer) => window.clearTimeout(timer));
  }, []);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const target = buttons.current[0]?.parentElement;
    if (!finePointer.matches || reduced.matches || !target) return;

    let frame = 0;
    let listening = false;
    let pointer = { x: 0, y: 0 };
    const clamp = (value: number) => Math.max(-1, Math.min(1, value)).toFixed(3);

    const update = () => {
      frame = 0;
      for (const button of buttons.current) {
        if (!button) continue;
        const rect = button.getBoundingClientRect();
        const dx = (pointer.x - rect.left - rect.width / 2) / 260;
        const dy = (pointer.y - rect.top - rect.height / 2) / 180;
        button.style.setProperty("--look-x", clamp(dx));
        button.style.setProperty("--look-y", clamp(dy));
      }
    };

    const onMove = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY };
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    const stopListening = () => {
      if (!listening) return;
      listening = false;
      window.removeEventListener("pointermove", onMove);
      if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (!listening) {
          listening = true;
          window.addEventListener("pointermove", onMove, { passive: true });
        }
      } else {
        stopListening();
      }
    });
    observer.observe(target);

    return () => {
      observer.disconnect();
      stopListening();
    };
  }, []);

  const setDuck = (slot: number, value: boolean) =>
    setDucking((current) =>
      slot ? [current[0], value] : [value, current[1]],
    );

  const swap = (slot: number) => {
    if (ducking[slot]) return;

    const next = () =>
      setPicked((current) => {
        const updated: [number, number] = [current[0], current[1]];
        updated[slot] = nextIndex(current[slot], current[slot ? 0 : 1]);
        return updated;
      });

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      next();
      return;
    }

    setDuck(slot, true);
    timers.current.push(
      window.setTimeout(() => {
        next();
        setDuck(slot, false);
      }, SWAP_DELAY),
    );
  };

  return SLOTS.map((slot, index) => {
    const mascot = MASCOTS[picked[index]];
    const upcoming = MASCOTS[nextIndex(picked[index], picked[index ? 0 : 1])];

    return (
      <button
        key={slot.side}
        ref={(node) => {
          buttons.current[index] = node;
        }}
        type="button"
        className={styles.mascot}
        data-side={slot.side}
        data-ducking={ducking[index] || undefined}
        style={{ "--mascot-delay": slot.delay } as CSSProperties}
        aria-label={`Swap the ${mascot.name} mascot for the ${upcoming.name}`}
        onClick={() => swap(index)}
      >
        <MascotArt mascot={mascot} />
      </button>
    );
  });
}
