"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ClosingFooter from "./ClosingFooter";
import FooterLinks from "../components/FooterLinks";
import { links, socialLinks } from "../data/footerlinks";
import LocalTime from "../components/LocalTime";
import NowPlaying from "../components/NowPlaying";
import { ElementTile } from "../components/ElementTile";
import { usePathname } from "next/navigation";
import { useLoading } from "../components/LoadingProvider";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  if (pathname && ["/", "/contact", "/about", "/work", "/work/anviora"].includes(pathname)) {
    return <ClosingFooter key={pathname} pathname={pathname} />;
  }
  return <SiteFooter />;
}

function SiteFooter() {
  const pathname = usePathname();
  const { isLoading } = useLoading();
  const wordmarkFrame = useRef<HTMLDivElement>(null);
  const wordmark = useRef<HTMLHeadingElement>(null);

  useGSAP(() => {
    const frame = wordmarkFrame.current;
    const type = wordmark.current;
    if (isLoading || !frame || !type) return;

    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const updateWordmark = ({ progress }: ScrollTrigger) => {
        // Use the same 55% span, shifted later to keep the credits edge in view.
        const position = gsap.utils.clamp(0, 1, (progress - 0.4) / 0.55);
        const easedProgress = position * position * (3 - 2 * position);
        const offset = (1 - easedProgress) * 105;
        type.style.setProperty("--footer-wordmark-offset", `${offset.toFixed(3)}%`);
      };

      ScrollTrigger.create({
        trigger: frame,
        start: "top bottom",
        end: "max",
        onRefresh: updateWordmark,
        onUpdate: updateWordmark,
      });

      return () => {
        type.style.removeProperty("--footer-wordmark-offset");
      };
    });

    return () => motion.revert();
  }, { dependencies: [pathname, isLoading], revertOnUpdate: true });

  return (
    <footer className="overflow-hidden px-5 pb-8 pt-12 sm:px-8 sm:pt-16">
      <div className="m-auto max-w-[1440px]">
        <div className="grid grid-cols-1 gap-12 border-t border-[--line] pt-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <h3 className="mb-3 font-[outfit] text-3xl font-semibold">
              Nikhil Thakur
            </h3>
            <p className="mb-7 max-w-xs font-[outfit] body-text">
              Frontend developer building full-stack products. Currently
              developing Anviora, a battery digital product passport platform.
            </p>
            <NowPlaying />
          </div>

          <div className="md:col-span-4" />

          <div className="flex gap-16 sm:gap-24 md:col-span-4 md:justify-end">
            <div>
              <h4 className="eyebrow mb-5">Menu</h4>
              <FooterLinks links={links} />
            </div>
            <div>
              <h4 className="eyebrow mb-5">Connect</h4>
              <FooterLinks links={socialLinks} />
            </div>
          </div>
        </div>
      </div>

      <div ref={wordmarkFrame} className="-mx-5 mt-16 overflow-hidden sm:-mx-8">
        <h2
          ref={wordmark}
          className="footer-wordmark select-none whitespace-nowrap text-center font-[MainFont] uppercase leading-[0.74] tracking-[-0.02em] text-[--ink]"
          style={{ fontSize: "clamp(5rem, 27vw, 30rem)" }}
        >
          Nikhil<span className="accent-text">.</span>
        </h2>
      </div>

      <div className="m-auto max-w-[1440px]">
        <div className="flex flex-col items-start justify-between gap-3 pt-6 sm:flex-row sm:items-center">
          <span className="font-[outfit] text-sm text-[--ink-soft]">
            © 2026 Nikhil Thakur
          </span>
          <span className="font-[outfit] text-sm text-[--ink-soft]">
            <LocalTime /> — Chandigarh, India
          </span>
          <span className="flex items-center gap-2 font-[outfit] text-sm text-[--ink-soft]">
            Built with Next.js &amp; GSAP
            <span
              className="ml-1 inline-flex gap-1 text-[0.5rem]"
              title="Breaking Bad"
            >
              <ElementTile symbol="Br" number={35} name="Bromine" />
              <ElementTile symbol="Ba" number={56} name="Barium" />
            </span>
          </span>
        </div>
      </div>
    </footer>
  );
}
