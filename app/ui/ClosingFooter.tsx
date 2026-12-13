"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CopyEmail from "../components/CopyEmail";
import { contactEmail, profiles } from "../data/footerlinks";

gsap.registerPlugin(ScrollTrigger);

// Fraction of the last viewport, background and ink. Keep the ink change
// discrete across middle gray so that the rows stay legible in both directions.
const palette = [
  [0, "#000000", "#ffffff"],
  [0.07, "#333333", "#eeeeee"],
  [0.13, "#757575", "#ffffff"],
  [0.131, "#777777", "#080808"],
  [0.2, "#d3d4d4", "#3f4041"],
  [0.31, "#9fd4ec", "#1d5779"],
  [0.38, "#75d4ff", "#154f83"],
  [0.55, "#efaad9", "#930a55"],
  [0.7, "#feaf9f", "#a11726"],
  [0.78, "#ffb86c", "#942701"],
  [0.87, "#f9c96f", "#7d2705"],
  [1, "#e6fe7f", "#141414"],
] as const;

export default function ClosingFooter({ pathname }: { pathname: string }) {
  const root = useRef<HTMLElement>(null);
  const home = pathname === "/";
  const destination = pathname === "/contact" ? "#message" : "/contact";
  const navigation = [
    { name: "Home", href: "/#home-hero" },
    { name: "About", href: home ? "/#About" : "/about" },
    { name: "Work", href: home ? "/#Work" : "/work" },
    { name: "Contact", href: destination },
  ];

  // The display face can change the height of the rows above a deep link.
  useEffect(() => {
    if (!home || location.hash !== "#Contact") return;
    const footer = root.current!;
    const controller = new AbortController();
    const cancel = () => controller.abort();
    for (const event of ["wheel", "touchstart", "keydown", "pointerdown"]) {
      window.addEventListener(event, cancel, { signal: controller.signal, passive: true });
    }
    document.fonts.ready.then(() => {
      if (!controller.signal.aborted && location.hash === "#Contact" && Math.abs(footer.getBoundingClientRect().top) < 100) {
        footer.scrollIntoView({ behavior: "instant" });
      }
      cancel();
    });
    return cancel;
  }, [home]);

  useGSAP(() => {
    const footer = root.current!;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: footer, start: "top bottom", end: "clamp(top top)", scrub: 0.18, invalidateOnRefresh: true,
        },
        defaults: { ease: "none" },
      });
      if (home) {
        const surfaces = [document.getElementById("Experience"), footer].filter(Boolean);
        palette.forEach(([at, backgroundColor, color], i) => {
          if (!i) return;
          const previous = palette[i - 1][0];
          timeline.to(surfaces, {
            "--closing-bg": backgroundColor, "--closing-ink": color, duration: at - previous,
          }, previous);
        });
        timeline.fromTo(surfaces, { "--palette-weight": "0%" }, { "--palette-weight": "100%", duration: .069 }, .131);
      }
      timeline.from(footer.querySelector("h2"), { opacity: 0, y: 40, duration: 0.14 }, 0)
        .from(footer.querySelector(".closing-links"), { opacity: 0, y: 18, duration: .17 }, .48)
        .from(footer.querySelector(".closing-mark"), { yPercent: 48, duration: 0.32, ease: "power2.out" }, 0.68);
    });
    return () => media.revert();
  }, { scope: root, dependencies: [home], revertOnUpdate: true });

  return (
    <footer className="closing" id="Contact" ref={root} data-home={home}>
      <div className="closing-inner">
        <h2>
          You’ve seen <br className="phone-break" />my work.<br />
          <Link href={destination} className="closing-invite">
            What can we <br className="phone-break" />build next?
          </Link>
        </h2>
        <div className="closing-links">
          <nav aria-label="Footer navigation">
            {navigation.map(item => <Link key={item.name} href={item.href}>{item.name}</Link>)}
          </nav>
          <div className="closing-social">
            <div className="closing-email">
              <a href={"mailto:" + contactEmail}>{contactEmail}</a>
              <CopyEmail />
            </div>
            {profiles.map(profile => <a key={profile.link} href={profile.link} target="_blank" rel="noopener noreferrer">{profile.title}</a>)}
          </div>
        </div>
      </div>
      <div className="closing-crop" aria-hidden="true">
        <svg className="closing-mark" viewBox="0 0 1000 270" fill="currentColor" focusable="false">
          <text x="0" y="256" textLength="1000" lengthAdjust="spacingAndGlyphs" fontSize="215">NIKHIL</text>
        </svg>
      </div>
    </footer>
  );
}
