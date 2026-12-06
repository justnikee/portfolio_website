"use client";

import { useEffect, useRef } from "react";
import { FallingLeaves, type FallingLeavesOptions } from "falling-leaves";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const desktopLeaves = { count: 22, size: [16, 30], opacity: 0.58 } satisfies FallingLeavesOptions;
const mobileLeaves = { count: 10, size: [12, 20], opacity: 0.4 } satisfies FallingLeavesOptions;

function easeProgress(progress: number, start: number, end: number) {
  const position = gsap.utils.clamp(0, 1, (progress - start) / (end - start));
  return position * position * (3 - 2 * position);
}

export default function HeroLeaves({ enabled }: { enabled: boolean }) {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = layer.current;
    const hero = container?.closest("section");
    if (!enabled || !container || !hero) return;

    const compact = window.matchMedia("(max-width: 639px)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const density = () => compact.matches ? mobileLeaves : desktopLeaves;

    const leaves = new FallingLeaves({
      container,
      autoStart: false,
      ...density(),
      shapes: ["oak", "maple"],
      colors: ["#b8472d", "#a4673d", "#845039"],
      speed: [0.72, 1.45],
      wind: [-0.35, 0.22],
      sway: [0.35, 0.9],
      rotationSpeed: [-0.6, 0.6],
    });

    let visible = false;
    let fadedOut = false;
    let stopTimer: number | undefined;

    const stopPlayback = () => {
      window.clearTimeout(stopTimer);
      stopTimer = undefined;
      leaves.stop();
    };

    const updatePlayback = () => {
      if (!visible || fadedOut || motion.matches || document.hidden) {
        stopPlayback();
      } else if (stopTimer === undefined) {
        // Let idle motion settle automatically once the initial drift plays.
        leaves.start();
        stopTimer = window.setTimeout(stopPlayback, 4400);
      }
    };

    const updateGust = ({ progress }: ScrollTrigger) => {
      const gust = easeProgress(progress, 0.25, 0.73);
      const opacity = 1 - easeProgress(progress, 0.52, 0.87);
      container.style.setProperty("--leaf-gust-x", `${gust * 44}%`);
      container.style.opacity = String(opacity);
      leaves.update({ wind: [-0.35 + gust * 4.6, 0.22 + gust * 7.1] });

      fadedOut = opacity === 0;
      updatePlayback();
    };

    const gustTrigger = ScrollTrigger.create({
      trigger: hero,
      start: "top top",
      end: "bottom top",
      onRefresh: updateGust,
      onUpdate: updateGust,
    });

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updatePlayback();
    });
    observer.observe(container);

    const updateDensity = () => leaves.update(density());
    compact.addEventListener("change", updateDensity);
    motion.addEventListener("change", updatePlayback);
    document.addEventListener("visibilitychange", updatePlayback);

    return () => {
      stopPlayback();
      gustTrigger.kill();
      observer.disconnect();
      compact.removeEventListener("change", updateDensity);
      motion.removeEventListener("change", updatePlayback);
      document.removeEventListener("visibilitychange", updatePlayback);
      leaves.destroy();
      container.style.removeProperty("--leaf-gust-x");
      container.style.removeProperty("opacity");
    };
  }, [enabled]);

  return <div ref={layer} aria-hidden="true" className="hero-leaves pointer-events-none absolute inset-y-0 right-0 w-[46%] max-w-[46rem] overflow-hidden motion-reduce:hidden" />;
}
