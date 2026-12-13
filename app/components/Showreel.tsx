"use client";

import { memo, useEffect, useRef, useState, type PointerEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { reelProjects } from "../data/projects";
import ProjectArt from "./ProjectArt";

gsap.registerPlugin(ScrollTrigger);

function cutReel(stage: HTMLElement) {
  const film = gsap.timeline({ paused: true, repeat: -1 });
  const shots = Array.from(stage.querySelectorAll<HTMLElement>(".reel-shot"));
  const beat = 2.8;

  shots.forEach((shot, index) => {
    const at = index * beat;
    const next = at + beat;
    const camera = shot.querySelector(".art");
    if (index) {
      // Stack a new page over the previous shot before pushing in to full bleed.
      film.set(shot, { visibility: "visible" }, at)
        .fromTo(shot, { scale: 0.65, xPercent: -9, yPercent: 100, rotation: -5 },
          { yPercent: 0, duration: 0.42, ease: "power4.out" }, at)
        .to(shot, { scale: 1, xPercent: 0, rotation: 0, duration: 0.5, ease: "power3.inOut" }, at + 0.3)
        .set(shots[index - 1], { visibility: "hidden" }, at + 0.81);
    }
    if (index < shots.length - 1) {
      film.to(camera, { scale: 0.78, rotation: 4, xPercent: 6, duration: 0.55, ease: "power3.inOut" }, next - 0.26);
    }
    switch (shot.dataset.project) {
      case "anviora":
        film.fromTo(shot.querySelector(".cell-set"), { rotation: -32, scale: 1.45 },
          { rotation: 14, scale: 1, duration: 1.6, ease: "expo.out" }, at)
          .to(shot.querySelector(".cell-set"), { xPercent: -46, rotation: -10, duration: 0.7, ease: "power4.inOut" }, at + 1.2)
          .fromTo(shot.querySelector(".cell-ticket"), { yPercent: 230, rotation: 26 },
            { yPercent: 0, rotation: 7, duration: 0.7, ease: "power4.out" }, at + 1.4);
        break;
      case "vyoma":
        film.fromTo(shot.querySelectorAll(".studio-window"), { yPercent: 100, rotation: -9 },
          { yPercent: 0, rotation: 0, stagger: 0.11, duration: 0.86, ease: "power4.out" }, at + 0.12)
          .to(shot.querySelector(".studio-stack"), { rotation: 12, scale: 1.55, duration: 1.15, ease: "expo.inOut" }, at + 1.28);
        break;
      case "aevi":
      case "kind":
        film.fromTo(shot.querySelector(".campaign-photo"), { scale: 1.35 },
          { scale: 1, duration: beat, ease: "power2.out" }, at)
          .fromTo(shot.querySelector(".campaign-print"), { yPercent: 320, rotation: 14 },
            { yPercent: 0, rotation: -5, duration: 0.7, ease: "expo.out" }, at + 1.36)
          .to(shot.querySelector(".campaign-print"), { rotation: 2, scale: 1.1, duration: 0.74, ease: "none" }, at + 2.06);
        break;
    }
  });
  // Close the last page onto the opening frame for a continuous loop.
  const finish = shots.length * beat;
  film.set(shots[0], { visibility: "visible" }, finish - 0.45)
    .set(shots[0].querySelector(".art"), { scale: 1, rotation: 0, xPercent: 0 }, finish - 0.45)
    .set(shots[0].querySelector(".cell-set"), { xPercent: 0, rotation: -32, scale: 1.45 }, finish - 0.45)
    .set(shots[0].querySelector(".cell-ticket"), { yPercent: 230 }, finish - 0.45)
    .fromTo(shots.at(-1)!, { clipPath: "inset(0 0 0% 0)" },
      { clipPath: "inset(0 0 100% 0)", duration: 0.45, ease: "power4.inOut" }, finish - 0.45);
  return film;
}

// Recycle a small pool of squares so the blur only runs on the active trail.
function PixelTrail() {
  const last = useRef(-1);
  const cursor = useRef(0);

  function paint(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;
    const grid = event.currentTarget;
    const bounds = grid.getBoundingClientRect();
    const x = Math.floor((event.clientX - bounds.x) * 16 / bounds.width);
    const y = Math.floor((event.clientY - bounds.y) * 9 / bounds.height);
    const index = y * 16 + x;
    if (index === last.current) return;
    last.current = index;
    const pixel = grid.children[cursor.current++ % grid.children.length] as HTMLElement;
    pixel.style.transform = `translate(${x * 100}%, ${y * 100}%)`;
    pixel.getAnimations().forEach(animation => animation.cancel());
    pixel.animate({ opacity: [1, 0] }, { duration: 680, easing: "ease-out" });
  }

  return (
    <div className="reel-pixels" onPointerMove={paint} onPointerLeave={() => { last.current = -1; }}>
      {Array.from({ length: 12 }, (_, i) => <i key={i} />)}
    </div>
  );
}

// Keep GSAP's shot elements stable across playback and visibility changes.
const Shots = memo(function Shots() {
  return reelProjects.map(project => (
    <div className="reel-shot" data-project={project.id} key={project.id}>
      <ProjectArt project={project} reel />
    </div>
  ));
});

export default function Showreel() {
  const root = useRef<HTMLElement>(null);
  const film = useRef<gsap.core.Timeline | null>(null);
  const [paused, setPaused] = useState(true);
  const [visible, setVisible] = useState(false);

  useGSAP(() => {
    const section = root.current!;
    const stage = section.querySelector<HTMLElement>(".reel-stage")!;
    film.current = cutReel(stage);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(stage);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPaused(motion.matches);
    sync();
    motion.addEventListener("change", sync);

    const media = gsap.matchMedia();
    media.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(stage.querySelector(".reel-film"), { scale: 0.84 }, {
        scale: 1, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "top top", scrub: true },
      });
    });
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", sync);
      media.revert();
    };
  }, { scope: root });

  useEffect(() => {
    const toggle = () => film.current?.paused(paused || !visible || document.hidden);
    toggle();
    document.addEventListener("visibilitychange", toggle);
    return () => document.removeEventListener("visibilitychange", toggle);
  }, [paused, visible]);

  return (
    <section id="Showreel" ref={root} className="showreel" aria-label="Project showreel">
      <div className="reel-stage">
        <div className="reel-film" aria-hidden="true">
          <Shots />
          {!paused && visible && <PixelTrail />}
        </div>
        <button className="reel-control" type="button" aria-label={paused ? "Play showreel" : "Pause showreel"}
          onClick={() => setPaused(value => !value)}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d={paused ? "M3 1L15 8 3 15Z" : "M3 1h3v14H3z M10 1h3v14h-3z"} />
          </svg>
        </button>
      </div>
    </section>
  );
}
