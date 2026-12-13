"use client";

import { useEffect, useRef } from "react";

const nativeCursor = 'input, textarea, select, iframe, [contenteditable]:not([contenteditable="false"])';
const projects = '.project-card, .featured-project__visual, [data-cursor="project"]';

export default function CustomCursor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<HTMLSpanElement>(null);
  const captionRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current!;
    const marker = markerRef.current!;
    const caption = captionRef.current!;
    const motion = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let visible = false;
    let x = 0, y = 0, targetX = 0, targetY = 0;
    let frame = 0, previousTime = 0;
    let travel = 0, boost = 0;
    let spin: Animation | undefined;
    let active: Element | null = null;
    let captionTimer: ReturnType<typeof setInterval> | undefined;

    const place = () => {
      root.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    // Measure travel per frame so high-frequency mice don't spin faster.
    // Changing the playback rate preserves the angle even during sharp turns.
    const render = (time: number) => {
      const elapsed = previousTime ? Math.max(1, time - previousTime) : 16;
      const speed = Math.min(12, 8 * travel / elapsed);
      travel = 0;
      boost += (speed - boost) * (1 - Math.exp(-elapsed / (speed > boost ? 55 : 260)));
      if (boost < .03) boost = 0;
      spin?.updatePlaybackRate(1 + boost);

      const dx = x - targetX, dy = y - targetY;
      const distance = Math.hypot(dx, dy);
      const lag = Math.min(54, distance * Math.exp(-elapsed / 65));
      if (distance) {
        const fraction = lag < .2 ? 0 : lag / distance;
        x = targetX + dx * fraction;
        y = targetY + dy * fraction;
        place();
      }

      // Let the browser run the slow idle turn without a JS frame loop.
      if (lag >= .2 || boost) {
        previousTime = time;
        frame = requestAnimationFrame(render);
      } else previousTime = frame = 0;
    };

    const hide = () => {
      if (!visible) return;
      visible = false;
      active = null;
      clearInterval(captionTimer);
      cancelAnimationFrame(frame);
      spin?.cancel();
      spin = undefined;
      travel = boost = previousTime = frame = 0;
      root.dataset.visible = "false";
      root.dataset.pressed = "false";
      root.dataset.mode = "idle";
      root.removeAttribute("popover");
    };

    const updateLabel = (target: Element | null) => {
      if (active === target) return;
      active = target;
      clearInterval(captionTimer);
      if (!target) {
        root.dataset.mode = "idle";
        return;
      }
      const project = target.matches(projects);
      const label = target.getAttribute("data-cursor-label") || (project ? "View project" : "Explore");
      const text = label.slice(0, 24) + (target.tagName === "A" ? " ↗" : "");
      root.dataset.mode = project ? "project" : "link";
      if (!project) {
        caption.textContent = text;
        return;
      }
      let revealed = 0;
      const resolve = () => {
        caption.textContent = Array.from(text, (char, i) =>
          i < revealed || char === " " ? char : String.fromCharCode(65 + Math.floor(Math.random() * 26))
        ).join("");
        if (revealed >= text.length) clearInterval(captionTimer);
        revealed += 2;
      };
      resolve();
      captionTimer = setInterval(resolve, 30);
    };

    const updateTarget = (element: Element | null) => {
      if (!element || element.closest(nativeCursor)) return hide();

      // A modal dialog sits above all z-indexes. Keep the same pointer in
      // the browser's top layer while the intro or navigation is open.
      const modal = element.closest("dialog[open]");
      if (modal && !root.hasAttribute("popover")) {
        if (!root.showPopover) return hide();
        root.popover = "manual";
        root.showPopover();
      } else if (!modal && root.hasAttribute("popover")) {
        root.removeAttribute("popover");
      }

      if (!visible) {
        visible = true;
        x = targetX;
        y = targetY;
        place();
        root.dataset.visible = "true";
        spin = marker.animate(
          [{ transform: "rotate(0turn)" }, { transform: "rotate(1turn)" }],
          { duration: 8000, iterations: Infinity }
        );
      }

      const target = element.closest(projects + ", [data-cursor-label], [data-cursor]");
      updateLabel(target);
      const side = targetX > window.innerWidth - 200 ? "left" : "right";
      const vertical = targetY > window.innerHeight - 72 ? "above" : "below";
      if (root.dataset.side !== side) root.dataset.side = side;
      if (root.dataset.vertical !== vertical) root.dataset.vertical = vertical;
      if (root.hasAttribute("data-near-left") !== (targetX < 40)) root.toggleAttribute("data-near-left");
    };

    const onMove = (event: PointerEvent) => {
      if (!motion.matches || event.pointerType === "touch" || !(event.target instanceof Element)) return;
      if (visible) travel += Math.hypot(event.clientX - targetX, event.clientY - targetY);
      targetX = event.clientX;
      targetY = event.clientY;
      updateTarget(event.target);
      if (visible && !frame && travel) frame = requestAnimationFrame(render);
    };
    const onScroll = () => {
      if (visible) updateTarget(document.elementFromPoint(targetX, targetY));
    };
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "touch") return hide();
      if (!visible) return;
      root.dataset.pressed = "true";
    };
    const onUp = () => { if (visible) root.dataset.pressed = "false"; };
    const onOut = (event: PointerEvent) => {
      if (!event.relatedTarget || event.relatedTarget instanceof HTMLIFrameElement) hide();
    };
    const onVisibility = () => { if (document.hidden) hide(); };

    const controller = new AbortController();
    const options = { passive: true, signal: controller.signal };
    motion.addEventListener("change", hide, options);
    window.addEventListener("pointerover", onMove, options);
    window.addEventListener("pointermove", onMove, options);
    window.addEventListener("pointerdown", onDown, options);
    window.addEventListener("pointerup", onUp, options);
    window.addEventListener("pointercancel", hide, options);
    window.addEventListener("pointerout", onOut, options);
    window.addEventListener("blur", hide, options);
    window.addEventListener("scroll", onScroll, options);
    window.addEventListener("resize", onScroll, options);
    document.addEventListener("visibilitychange", onVisibility, options);
    return () => {
      controller.abort();
      hide();
    };
  }, []);

  return (
    <div ref={rootRef} className="custom-cursor" data-mode="idle" data-visible="false" aria-hidden="true">
      <span ref={markerRef} className="cursor-marker" />
      <span ref={captionRef} className="cursor-caption" />
    </div>
  );
}
