"use client";

import { memo, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useLoading } from "../components/LoadingProvider";
import { useThemeMusic } from "../components/ThemeMusic";
import PlaySticker from "../components/PlaySticker";
import LocalTime from "../components/LocalTime";
import { attachHeroMotion } from "./hero-motion";

const lines = ["Based in Chandigarh.", "Frontend developer by trade.", "Building Anviora.", "Nikhil Thakur."];

const HeroType = memo(function HeroType() {
  return (
    <h1 className="hero-heading">
      <span className="sr-only">Nikhil Thakur, frontend developer based in Chandigarh. Currently building Anviora.</span>
      {lines.map((line, row) => (
        <span className={`hero-line ${row === 1 ? "is-sharp" : ""}`} key={line} aria-hidden="true">
          {line.split(" ").map((word) => (
            <span className="hero-word" key={word}>
              {Array.from(word, (letter, i) => {
                const progress = (line.indexOf(word) + i) / (line.length - 1);
                return <span key={i} className="hero-letter">
                  {row === 1 ? letter : <span style={{ filter: `blur(${(progress ** 1.25 * .09).toFixed(3)}em)` }}>{letter}</span>}
                </span>;
              })}
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
});

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const sticker = useRef<HTMLSpanElement>(null);
  const clock = useRef<HTMLButtonElement>(null);
  const { scattered, setScattered } = useThemeMusic();
  const motion = useRef<ReturnType<typeof attachHeroMotion> | null>(null);
  const active = useRef(scattered);
  useLayoutEffect(() => {
    active.current = scattered;
    motion.current?.setScattered(scattered);
  }, [scattered]);
  const [clockOpen, setClockOpen] = useState(false);
  const { isLoading } = useLoading();

  // Keep the fixed clock clear of links as they pass through its corner.
  useEffect(() => {
    const card = clock.current!;
    const links = document.querySelectorAll(".story-link, .career-list a, .closing-links");
    let observer: IntersectionObserver;
    const watchCorner = () => {
      observer?.disconnect();
      const covered = new Set<Element>();
      const top = Math.max(0, card.offsetTop - 20);
      const right = document.documentElement.clientWidth - card.offsetLeft - card.offsetWidth;
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) covered.add(entry.target);
          else covered.delete(entry.target);
        }
        card.toggleAttribute("data-tucked", covered.size > 0);
      }, { rootMargin: `-${top}px ${-right}px 24px ${-card.offsetLeft}px` });
      links.forEach(link => observer.observe(link));
    };
    watchCorner();
    window.addEventListener("resize", watchCorner);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", watchCorner);
    };
  }, []);

  useGSAP(() => {
    if (isLoading) return;
    const stage = root.current!;
    const disc = sticker.current!;
    const letters = gsap.utils.toArray<HTMLElement>(".hero-letter", stage);
    const mm = gsap.matchMedia();
    mm.add("(max-width: 1279px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.from(stage.querySelector(".hero-heading"), {
        opacity: 0, y: 30, duration: .78, ease: "power3.out", clearProps: "transform,opacity",
      });
    });
    mm.add("(min-width: 1280px) and (prefers-reduced-motion: no-preference)", () => {
      const entrance = gsap.timeline()
        .from(letters, { opacity: 0, yPercent: 38, duration: .58, stagger: { amount: .32, from: "end" }, ease: "power3.out", clearProps: "transform,opacity" })
        .from(disc.firstElementChild, { scale: .3, opacity: 0, duration: .6, ease: "back.out(1.6)", clearProps: "transform,opacity" }, .22);
      const scene = attachHeroMotion(stage, disc, letters, setScattered, entrance, active.current);
      motion.current = scene;
      return () => {
        scene.destroy();
        motion.current = null;
      };
    });
    return () => mm.revert();
  }, { dependencies: [isLoading], revertOnUpdate: true, scope: root });

  return (
    <section ref={root} id="home-hero" className="home-hero">
      <HeroType />
      <button type="button" className="play-sticker" aria-label={scattered ? "Reassemble letters and stop music" : "Scatter letters and play music"}
        aria-pressed={scattered}>
        <span ref={sticker} className="disc-position"><span className="block"><PlaySticker scattered={scattered} /></span></span>
      </button>
      <button ref={clock} type="button" className="local-card" aria-pressed={clockOpen}
        onClick={() => setClockOpen(!clockOpen)} onBlur={() => setClockOpen(false)}>
        <span><LocalTime /><strong>Chandigarh,<br />India</strong></span>
      </button>
    </section>
  );
}
