"use client";

import { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import StoryProp, { StoryStage, type StoryMotion } from "../components/StoryProp";
import ScrollWords from "../components/ScrollWords";

gsap.registerPlugin(ScrollTrigger);

const objects = [
  // Offsets are fractions of the stage. The key and cup cross vertically
  // behind the receipt while the other two props sweep in from the sides.
  { name: "drive", turn: -36, x: -.34, y: .78, roll: 104, zoom: 4.3, start: .36 },
  { name: "key", turn: 28, x: .41, y: -1.38, roll: 108, zoom: 3.9, start: .34 },
  { name: "cup", turn: 23, x: -.28, y: 1.48, roll: -90, zoom: 4, start: .34 },
  { name: "battery", turn: -26, x: .73, y: .78, roll: -95, zoom: 3.5, start: .39 },
] as const;

export default function About() {
  const root = useRef<HTMLElement>(null);
  const receipt = useRef<HTMLDivElement>(null);
  const motion = useRef<StoryMotion>(null);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference) and ((max-width: 1279px) or (max-height: 559px))", () => {
      const strip = root.current!.querySelector(".story-objects")!;
      // The mobile composition stays in normal flow. Scrub each object into its slot.
      const scene = gsap.timeline({
        scrollTrigger: { trigger: strip, start: "top bottom", end: "center 54%", scrub: .2 },
      });
      objects.forEach(({ name, turn }, i) => {
        scene.from(strip.querySelector(".prop-" + name), {
          yPercent: i % 2 ? 18 : 12, scale: .72, opacity: 0, rotation: turn,
          ease: "power2.out", duration: 1,
        }, i * .055);
      });
      gsap.from(receipt.current, {
        xPercent: 28, y: 36, rotation: -8, rotationY: 26, transformPerspective: 850,
        scale: 1.12, ease: "power2.out",
        scrollTrigger: { trigger: receipt.current, start: "top bottom", end: "top 65%", scrub: .2 },
      });
    });
    media.add("(min-width: 1280px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)", () => {
      const section = root.current!;
      const stage = section.querySelector<HTMLElement>(".story-stage")!;
      const props = section.querySelector<HTMLElement>(".story-objects")!;
      // The headline stays pinned and fully lit underneath the entire pass.
      // Use the sticky travel as the clock, leaving a hold at either end.
      const scene = gsap.timeline({
        defaults: { ease: "power1.out" },
        scrollTrigger: {
          trigger: section, start: "top top", end: "bottom bottom",
          scrub: .18, invalidateOnRefresh: true,
        },
      });
      scene.fromTo(receipt.current, {
        x: () => stage.clientWidth * .68, rotation: -9, rotationX: 24, rotationY: 44,
      }, {
        x: 0, rotation: -2, rotationX: 0, rotationY: 0, duration: .62,
      }, .20);
      // Keep the paper close until it has crossed the right edge.
      scene.fromTo(receipt.current, { z: 350 }, { z: 0, ease: "none", duration: .62 }, .20);
      scene.from(props, { opacity: 0, duration: .07, ease: "sine.inOut" }, .34);
      objects.forEach(({ name, x, y, roll, zoom, start }) => {
        const prop = props.querySelector(".prop-" + name)!;
        const duration = .9 - start;
        scene.from(prop, {
          x: () => stage.clientWidth * x, scale: zoom, rotation: roll, duration,
        }, start);
        scene.from(prop, {
          y: () => stage.clientHeight * y, ease: Math.abs(y) > 1 ? "power2.out" : "power1.out", duration,
        }, start);
      });
      // Turn the actual models as they pass, then return control to hover.
      const pose = { turn: 1 };
      scene.to(pose, {
        turn: 0, duration: .46, ease: "sine.inOut",
        onUpdate: () => motion.current?.turn(pose.turn),
      }, .36);
      scene.set([receipt.current, ...props.children], { pointerEvents: "none" }, 0);
      scene.set([receipt.current, ...props.children], { pointerEvents: "auto" }, .86);
      scene.to({}, { duration: .1 }, .9);

      // Tabbing from the reel should land on a visible, settled link.
      const reveal = (event: FocusEvent) => {
        if ((event.target as Element).matches(":focus-visible")) {
          const trigger = scene.scrollTrigger!;
          trigger.scroll(trigger.end);
          scene.progress(1);
        }
      };
      section.addEventListener("focusin", reveal);
      return () => {
        motion.current?.turn(0);
        section.removeEventListener("focusin", reveal);
      };
    });
    return () => media.revert();
  }, { scope: root });

  return (
    <StoryStage ref={motion}>
      <section id="About" className="story" ref={root} aria-label="About Nikhil">
        <div className="story-stage">
          <ScrollWords lines={["From storefronts", "to battery passports?"]} />
          <div className="story-objects">
            {objects.map(({ name }) => (
              <StoryProp key={name} name={name} />
            ))}
          </div>
          <div ref={receipt} className="story-receipt">
            <h3>About me</h3>
            <p>
              I’m Nikhil, a frontend developer based in Chandigarh. For the past three years,
              I’ve turned designs into websites and online stores. I like the small decisions that
              make a page feel right, from how a menu opens to what happens when you tap “Add to cart.”
            </p>
            <p>
              These days I’m also building <Link className="underline" href="/work/anviora">Anviora</Link> on my own. It’s a tool for Indian battery makers
              and exporters to turn specs, test reports and supplier records into a digital passport
              you can open with a QR code. I’m building both the interface and the backend.
            </p>
            <Link href="/about" className="story-link">
              <span className="roll-label"><span>More about me</span><span aria-hidden="true">My story →</span></span>
            </Link>
          </div>
        </div>
      </section>
    </StoryStage>
  );
}
