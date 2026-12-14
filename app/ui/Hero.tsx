"use client";

import { memo, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useLoading } from "../components/LoadingProvider";
import PlaySticker from "../components/PlaySticker";
import LocalTime from "../components/LocalTime";
import SpotifyEmbed from "../components/SpotifyEmbed";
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
  const [scattered, setScattered] = useState(false);
  const [clockOpen, setClockOpen] = useState(false);
  const { isLoading } = useLoading();

  // Tuck each card away when a link or playback control passes through its corner.
  useEffect(() => {
    const cards = root.current!.querySelectorAll<HTMLElement>(".local-card, .song-card");
    const links = document.querySelectorAll(".story-link, .career-list a, .closing-links, .reel-control, .work-all");
    const watchCorner = (card: HTMLElement) => {
      const covered = new Set<Element>();
      const top = Math.max(0, card.offsetTop - 20);
      const right = document.documentElement.clientWidth - card.offsetLeft - card.offsetWidth;
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) covered.add(entry.target);
          else covered.delete(entry.target);
        }
        card.toggleAttribute("data-tucked", covered.size > 0);
      }, { rootMargin: `-${top}px ${-right}px 24px ${-card.offsetLeft}px` });
      links.forEach(link => observer.observe(link));
      return observer;
    };
    let observers = Array.from(cards, watchCorner);
    const resize = () => {
      observers.forEach(observer => observer.disconnect());
      observers = Array.from(cards, watchCorner);
    };
    window.addEventListener("resize", resize);
    return () => {
      observers.forEach(observer => observer.disconnect());
      window.removeEventListener("resize", resize);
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
      return attachHeroMotion(stage, disc, letters, setScattered, entrance);
    });
    return () => mm.revert();
  }, { dependencies: [isLoading], revertOnUpdate: true, scope: root });

  return (
    <section ref={root} id="home-hero" className="home-hero">
      <HeroType />
      <button type="button" className="play-sticker" aria-label={scattered ? "Reassemble letters" : "Scatter letters"}
        aria-pressed={scattered}>
        <span ref={sticker} className="disc-position"><span className="block"><PlaySticker scattered={scattered} /></span></span>
      </button>
      <button type="button" className="local-card" aria-pressed={clockOpen}
        onClick={() => setClockOpen(!clockOpen)} onBlur={() => setClockOpen(false)}>
        <span><LocalTime /><strong>Chandigarh,<br />India</strong></span>
      </button>
      <SpotifyEmbed />
    </section>
  );
}
