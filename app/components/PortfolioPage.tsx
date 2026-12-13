"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function PortfolioPage({ children, className }: { children: ReactNode; className: string }) {
  const main = useRef<HTMLElement>(null);

  useGSAP(() => {
    const page = main.current!;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(page.querySelectorAll(".page-intro > *"), {
        y: 46, opacity: 0, duration: .85, stagger: .08, ease: "power3.out",
      });
      page.querySelectorAll("[data-reveal]").forEach(section => {
        gsap.from(section.children, {
          y: 32, opacity: 0, stagger: .07, ease: "power3.out", duration: .72,
          scrollTrigger: { trigger: section, start: "top 94%", once: true },
        });
      });
      page.querySelectorAll("[data-float]").forEach(art => {
        gsap.fromTo(art, { yPercent: 12, rotation: -14 }, {
          yPercent: -12, rotation: 12, ease: "none",
          scrollTrigger: { trigger: art.parentElement, start: "top bottom", end: "bottom top", scrub: .35 },
        });
      });
    });

    // Filtering projects and loading fonts both move the footer.
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    observer.observe(page);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      media.revert();
    };
  }, { scope: main });

  return <main id="main-content" ref={main} className={"portfolio-page " + className}>{children}</main>;
}
