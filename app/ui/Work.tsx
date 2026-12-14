"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import WorkList from "../components/WorkList";

gsap.registerPlugin(ScrollTrigger);

export default function Work() {
  const track = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const container = track.current!;
    const stage = container.querySelector<HTMLElement>(".work-stage")!;
    const strip = container.querySelector<HTMLElement>(".work-strip")!;
    const title = container.querySelector("h2")!;
    const media = gsap.matchMedia();

    media.add("(max-width: 1279px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.from(stage, {
        opacity: 0, y: 40, duration: .75, ease: "power3.out", clearProps: "transform,opacity",
        scrollTrigger: { trigger: container, start: "top 95%", once: true },
      });
    });

    media.add("(max-width: 1279px)", () => {
      const cards = Array.from(strip.children) as HTMLElement[];
      const visibility = new IntersectionObserver(entries => {
        for (const entry of entries) {
          (entry.target as HTMLElement).dataset.current = String(entry.intersectionRatio >= .6);
        }
      }, { root: strip, threshold: .6 });
      cards.forEach(card => visibility.observe(card));

      // Let the browser handle horizontal momentum. Some pointers still send a
      // click after a drag, especially when both ends are on the same cover.
      let down: { x: number; scrollLeft: number } | undefined;
      const begin = (event: PointerEvent) => {
        if (event.isPrimary) down = { x: event.clientX, scrollLeft: strip.scrollLeft };
      };
      const guard = (event: MouseEvent) => {
        if (!down || !event.detail) return;
        const delta = down.x - event.clientX;
        const scrolled = Math.abs(strip.scrollLeft - down.scrollLeft) > 4;
        down = undefined;
        if (!scrolled && Math.abs(delta) < 10) return;
        event.preventDefault();
        event.stopPropagation();
        if (!scrolled && Math.abs(delta) > 40) {
          const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          strip.scrollBy({ left: Math.sign(delta) * cards[0].offsetWidth, behavior: smooth ? "smooth" : "auto" });
        }
      };
      strip.dataset.lenisPrevent = "";
      strip.addEventListener("pointerdown", begin);
      strip.addEventListener("click", guard, true);
      return () => {
        strip.removeEventListener("pointerdown", begin);
        strip.removeEventListener("click", guard, true);
        delete strip.dataset.lenisPrevent;
        visibility.disconnect();
        cards.forEach(card => delete card.dataset.current);
      };
    });

    media.add("(min-width: 1280px) and (min-height: 500px) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const width = () => stage.clientWidth;
      // The last card enters first. Leave room on either end to see each cover in full.
      const start = () => {
        const last = strip.lastElementChild as HTMLElement;
        return gsap.utils.clamp(width() * .12 - last.offsetLeft, width() * .88 - strip.offsetWidth, -width() * .4);
      };
      const end = () => width() * 0.4;
      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: container, start: "top top", end: "bottom bottom",
          scrub: .16, invalidateOnRefresh: true,
        },
      });
      timeline.fromTo(title, { x: () => width() * 0.2 }, { x: () => width() * 0.8 - title.offsetWidth }, 0)
        .fromTo(strip, { x: start }, { x: end }, 0);

      // Sticky content cannot be revealed horizontally by native Tab scrolling.
      const reveal = (event: FocusEvent) => {
        const link = event.target;
        if (!(link instanceof HTMLAnchorElement) || !link.matches(":focus-visible")) return;
        const bounds = link.getBoundingClientRect();
        if (bounds.left >= 8 && bounds.right <= width() - 8) return;
        const center = bounds.left - strip.getBoundingClientRect().left + bounds.width / 2;
        const progress = gsap.utils.clamp(0, 1, (width() / 2 - center - start()) / (end() - start()));
        const trigger = timeline.scrollTrigger!;
        trigger.scroll(trigger.start + progress * (trigger.end - trigger.start));
      };
      strip.addEventListener("focusin", reveal);
      return () => strip.removeEventListener("focusin", reveal);
    });

    const observer = new IntersectionObserver(([entry]) => {
      stage.classList.toggle("in-view", entry.isIntersecting);
    });
    observer.observe(stage);
    return () => { observer.disconnect(); media.revert(); };
  }, { scope: track });

  return (
    <section id="Work" className="work-gallery" aria-labelledby="work-heading">
      <div className="work-track" ref={track}>
        <div className="work-stage">
          <h2 id="work-heading">Selected work</h2>
          <WorkList />
          <Link className="work-all" href="/work">
            <span className="roll-label"><span>View all work</span><span aria-hidden="true">Let’s go →</span></span>
          </Link>
        </div>
      </div>
    </section>
  );
}
