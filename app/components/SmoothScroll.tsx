"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScrolling({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname?.startsWith("/posts") || pathname?.startsWith("/admin")) return;
    const media = gsap.matchMedia();
    // Keep native momentum on touch devices. Advance the wheel tween before
    // GSAP renders its timelines so scroll-linked motion uses this frame's position.
    media.add("(pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({ lerp: .12 });
      const tick = (seconds: number) => lenis.raf(seconds * 1000);
      const update = () => {
        if (lenis.isScrolling === "smooth") ScrollTrigger.update();
      };
      lenis.on("scroll", update);
      gsap.ticker.add(tick, false, true);
      return () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    });
    return () => media.revert();
  }, [pathname]);

  return <>{children}</>;
}
