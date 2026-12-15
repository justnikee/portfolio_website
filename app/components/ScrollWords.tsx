"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function ScrollWords({ lines }: { lines: string[] }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const element = heading.current!;
      // CSS keeps unreached words dim even when ScrollTrigger refreshes.
      element.setAttribute("data-reveal-words", "");
      gsap.to(element.querySelectorAll("span"), {
        opacity: 1, ease: "none", stagger: 0.25, duration: 0.5,
        scrollTrigger: {
          trigger: element, start: "top 90%", end: "bottom 70%", scrub: 0.2,
        },
      });
      return () => element.removeAttribute("data-reveal-words");
    });
    return () => media.revert();
  }, { scope: heading });

  return (
    <h2 className="scroll-words" ref={heading} aria-label={lines.join(" ")}>
      {lines.map(line => (
        <strong key={line} aria-hidden="true">
          {line.split(" ").map((word, i) => <span key={i}>{word} </span>)}
        </strong>
      ))}
    </h2>
  );
}
