"use client";

import Image from "next/image";
import { Component, createContext, lazy, Suspense, useCallback, useContext, useEffect, useImperativeHandle, useRef, useState } from "react";
import type { PointerEvent, ReactNode, Ref } from "react";
import { createPortal } from "react-dom";

const Renderer = lazy(() => import("./PropRenderer"));
const actions = {
  drive: "Retract and extend the USB drive",
  key: "Press the Enter key",
  cup: "Tip the coffee cup",
  battery: "Charge the battery",
};

export type PropSlot = {
  name: keyof typeof actions;
  canvas: HTMLCanvasElement;
  visible: boolean;
  hover: boolean;
  play: boolean;
  turn: number;
  x: number;
  y: number;
  wake?: () => void;
  status: (state: "ready" | "fallback") => void;
};

const Register = createContext<(slot: PropSlot) => () => void>(() => () => {});

class RendererBoundary extends Component<{ children: ReactNode; failed: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.failed(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export type StoryMotion = { turn: (amount: number) => void };

export function StoryStage({ children, ref }: { children: ReactNode; ref?: Ref<StoryMotion> }) {
  const [slots, setSlots] = useState<PropSlot[]>([]);
  const [failed, setFailed] = useState(false);
  const pose = useRef(0);
  useImperativeHandle(ref, () => ({
    turn(amount) {
      pose.current = amount;
      for (const slot of slots) {
        slot.turn = amount;
        if (slot.visible) slot.wake?.();
      }
    },
  }), [slots]);
  const register = useCallback((slot: PropSlot) => {
    slot.turn = pose.current;
    setSlots(list => [...list, slot]);
    return () => setSlots(list => list.filter(item => item !== slot));
  }, []);
  const fallback = useCallback(() => setFailed(true), []);
  useEffect(() => {
    if (failed) slots.forEach(slot => slot.status("fallback"));
  }, [failed, slots]);

  return <Register.Provider value={register}>
    {children}
    {slots.length > 0 && !failed && createPortal(
      <RendererBoundary failed={fallback}>
        <Suspense fallback={null}><Renderer slots={slots} failed={fallback} /></Suspense>
      </RendererBoundary>, document.body)}
  </Register.Provider>;
}

export default function StoryProp({ name, floating }: { name: PropSlot["name"]; floating?: boolean }) {
  const register = useContext(Register);
  const canvas = useRef<HTMLCanvasElement>(null);
  const slot = useRef<PropSlot | null>(null);
  const bounds = useRef<DOMRect | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "fallback" | "still">("loading");
  const [animateFallback, setAnimateFallback] = useState(false);

  useEffect(() => {
    const output = canvas.current!;
    const item: PropSlot = {
      name, canvas: output, x: 0, y: 0, turn: 0, visible: false, hover: false, play: false, status: setStatus,
    };
    slot.current = item;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let unregister: (() => void) | undefined;
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || motion.matches) return;
      near.disconnect();
      unregister = register(item);
    }, { rootMargin: "420px" });
    const visibility = new IntersectionObserver(([entry]) => {
      item.visible = entry.isIntersecting;
      if (!item.visible) {
        item.hover = item.play = false;
        item.x = item.y = 0;
        setAnimateFallback(false);
      }
      item.wake?.();
    });
    function update() {
      if (motion.matches) {
        near.disconnect();
        unregister?.();
        unregister = undefined;
        item.hover = item.play = false;
        item.x = item.y = 0;
        setAnimateFallback(false);
        setStatus("still");
      } else {
        setStatus("loading");
        // The animated buttons start outside the clipped stage. Load them
        // together as the heading approaches, before their first visible turn.
        near.observe(output.closest(".story-objects") ?? output);
      }
    }
    visibility.observe(output);
    update();
    motion.addEventListener("change", update);
    return () => {
      near.disconnect();
      visibility.disconnect();
      unregister?.();
      motion.removeEventListener("change", update);
      slot.current = null;
    };
  }, [name, register]);

  // Only use the animated WebP when the browser cannot render this model.
  useEffect(() => {
    if (status !== "fallback" || !animateFallback) return;
    const timer = setInterval(() => {
      if (!slot.current?.hover) setAnimateFallback(false);
    }, 2500);
    return () => clearInterval(timer);
  }, [animateFallback, status]);

  function play() {
    const item = slot.current;
    if (!item || status === "still") return;
    item.play = true;
    if (!item.wake) setAnimateFallback(true);
    item.wake?.();
  }
  function move(event: PointerEvent<HTMLButtonElement>) {
    const item = slot.current;
    const rect = bounds.current;
    if (!item?.hover || !rect) return;
    item.x = Math.max(-1, Math.min(1, 2 * (event.clientX - rect.left) / rect.width - 1));
    item.y = Math.max(-1, Math.min(1, 2 * (event.clientY - rect.top) / rect.height - 1));
  }
  function leave() {
    const item = slot.current;
    if (!item) return;
    item.hover = false;
    item.x = item.y = 0;
    bounds.current = null;
  }

  return (
    <button type="button" className={"story-prop prop-" + name} disabled={status === "still"}
      aria-label={actions[name]} data-float={floating || undefined} data-renderer={status}
      onPointerEnter={event => {
        if (event.pointerType === "touch" || !slot.current || event.currentTarget.disabled) return;
        bounds.current = event.currentTarget.getBoundingClientRect();
        slot.current.hover = true;
        move(event);
        play();
      }}
      onPointerMove={move} onPointerLeave={leave} onPointerCancel={leave} onClick={play}>
      <Image alt="" unoptimized draggable={false} width={480} height={480}
        src={`/props/${name}${status === "fallback" && animateFallback ? "-motion" : ""}.webp`}
        onError={() => setAnimateFallback(false)} />
      <canvas ref={canvas} aria-hidden="true" width="1" height="1" />
    </button>
  );
}
