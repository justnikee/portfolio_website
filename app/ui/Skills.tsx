"use client";

import { useEffect, useRef, useState, type PointerEvent, type CSSProperties } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ScrollWords from "../components/ScrollWords";
import SkillSticker, { stickers } from "../components/SkillSticker";
import SkillScene from "../components/SkillScene";
import { projects } from "../data/projects";

gsap.registerPlugin(ScrollTrigger);

type Point = { x: number; y: number };
type Drag = Point & {
  id: number; offset: Point; moved: boolean; near: boolean;
  controller: AbortController;
  origin: Point; goal: Point; width: number; height: number; size: number;
  lastX: number; lastTime: number; tilt: number; position: Point;
};

// The resting position belongs to CSS. Animate only the short trip to the
// floor, with each successive bounce taking less time and reaching less height.
function fall(button: HTMLButtonElement, { x, y }: Point, floor: number, delay = 0) {
  const distance = floor - y;
  if (distance < 1 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  return button.animate([0, 1, .924, 1, .99, 1].map((progress, i) => ({
    translate: `calc(${x}cqw - 50%) calc(${y + distance * progress}cqw - 50%)`,
    offset: [0, .56, .72, .88, .94, 1][i],
    easing: i % 2 ? "cubic-bezier(.33,.66,.66,1)" : "cubic-bezier(.33,0,.66,.33)",
  })), { duration: Math.sqrt(distance) * 78, delay, fill: "backwards" });
}

function SkillTile({ index }: { index: number }) {
  const spec = stickers[index];
  const project = projects.find(item => item.id === spec.project);
  const cell = useRef<HTMLDivElement>(null);
  const target = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const falling = useRef<Animation | undefined>(undefined);
  const [manual, setManual] = useState<boolean | null>(null);
  const [revealed, setRevealed] = useState<boolean | null>(null);
  const [moving, setMoving] = useState(false);
  const sticker = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState(false);
  const [near, setNear] = useState(false);
  const suppressClick = useRef(false);
  const auto = revealed !== null && manual === null;
  const placed = manual ?? revealed ?? false;

  useEffect(() => {
    const tile = cell.current!;
    let entered = false;
    const observer = new IntersectionObserver(([entry]) => {
      setActive(entry.isIntersecting);
      if (entered || !entry.isIntersecting) return;
      entered = true;
      if (window.matchMedia("(min-width: 768px)").matches && !drag.current) {
        falling.current = fall(sticker.current!, { x: 50, y: 32 }, spec.start, index % 3 * 65);
      }
    });
    observer.observe(tile);
    return () => {
      observer.disconnect();
      falling.current?.cancel();
      drag.current?.controller.abort();
    };
  }, [index, spec.start]);

  const controlled = manual !== null;
  useGSAP(() => {
    if (controlled) return;
    const media = gsap.matchMedia();
    media.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
      falling.current?.cancel();
      setRevealed(false);
      const tile = cell.current!;
      // Both stickers in a row arrive together. Reveal the scene when the
      // scrubbed animation reaches the slot, including on reverse scroll.
      let shown = false;
      gsap.fromTo(sticker.current, { "--lift": "67cqw", "--turn": spec.tilt + "deg" }, {
        "--lift": "0cqw", "--turn": spec.angle + "deg", ease: "power2.inOut",
        scrollTrigger: { trigger: tile, start: "center 92%", end: "center 53%", scrub: .18 },
        onUpdate() {
          const landed = this.progress() >= .86;
          if (shown !== landed) {
            shown = landed;
            setRevealed(landed);
          }
        },
      });
      return () => setRevealed(null);
    });
    return () => media.revert();
  }, { scope: cell, dependencies: [controlled], revertOnUpdate: true });

  const resetPosition = () => {
    falling.current?.cancel();
    sticker.current?.style.removeProperty("--drag-x");
    sticker.current?.style.removeProperty("--drag-y");
    sticker.current?.style.removeProperty("--drag-tilt");
    sticker.current?.style.removeProperty("--return-time");
  };

  const finish = (grab: Drag, dropped?: boolean) => {
    grab.controller.abort();
    drag.current = null;
    suppressClick.current = grab.moved;
    if (grab.moved) {
      resetPosition();
      if (dropped !== undefined) setManual(dropped);
      if (dropped === false) {
        const button = sticker.current!;
        // The bounce controls translation until it lands. A simultaneous
        // CSS transition would take over if the fall is very short.
        button.style.setProperty("--return-time", "0s");
        button.style.setProperty("--drag-x", grab.position.x + "cqw");
        button.style.setProperty("--drag-tilt", grab.tilt + "deg");
        falling.current = fall(button, grab.position, spec.start);
      }
    }
    setMoving(false);
    setNear(false);
  };

  const startDrag = (event: PointerEvent<HTMLButtonElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    if (drag.current) {
      if (drag.current.id !== event.pointerId) return;
      finish(drag.current, drag.current.near);
    }
    suppressClick.current = false;
    const button = event.currentTarget;
    const rect = button.getBoundingClientRect();
    const bounds = cell.current!.getBoundingClientRect();
    const goal = target.current!.getBoundingClientRect();
    const { clientX: x, clientY: y } = event;
    const controller = new AbortController();
    drag.current = {
      id: event.pointerId, x, y, moved: false, near: false, controller,
      lastX: x, lastTime: event.timeStamp, tilt: spec.tilt, position: { x: 50, y: spec.start },
      origin: { x: bounds.x + window.scrollX, y: bounds.y + window.scrollY },
      goal: { x: goal.x + goal.width / 2 - bounds.x, y: goal.y + goal.height / 2 - bounds.y },
      width: button.offsetWidth, height: button.offsetHeight, size: bounds.width,
      offset: { x: rect.x + rect.width / 2 - x, y: rect.y + rect.height / 2 - y },
    };
    // A fast release can land outside the button before capture takes effect.
    window.addEventListener("pointerup", release, { capture: true, signal: controller.signal });
    window.addEventListener("pointercancel", release, { capture: true, signal: controller.signal });
    window.addEventListener("blur", () => {
      if (drag.current) finish(drag.current);
    }, { signal: controller.signal });
    button.setPointerCapture(event.pointerId);
  };

  const move = (event: globalThis.PointerEvent) => {
    const grab = drag.current;
    if (!grab || event.pointerId !== grab.id) return;
    const { clientX, clientY } = event;
    if (!grab.moved && Math.hypot(clientX - grab.x, clientY - grab.y) < 4) return;
    if (!grab.moved) {
      grab.moved = true;
      falling.current?.cancel();
      setManual(placed);
      setMoving(true);
    }
    // Read geometry once on press. Only the button moves during a drag.
    const { size, width, height, origin, offset, goal } = grab;
    const margin = size * .035;
    const x = gsap.utils.clamp(width / 2 + margin, size - width / 2 - margin, event.pageX - origin.x + offset.x);
    const y = gsap.utils.clamp(height / 2 + margin, size * spec.start / 100, event.pageY - origin.y + offset.y);
    const close = Math.hypot((x - goal.x) / width, (y - goal.y) / height) < .44;
    if (grab.near !== close) {
      grab.near = close;
      setNear(close);
    }
    const speed = (clientX - grab.lastX) / Math.max(8, event.timeStamp - grab.lastTime);
    grab.lastTime = event.timeStamp;
    grab.lastX = clientX;
    grab.tilt = gsap.utils.clamp(-7, 7, grab.tilt * .75 - speed * 3);
    grab.position = { x: x / size * 100, y: y / size * 100 };
    const style = sticker.current!.style;
    style.setProperty("--drag-x", grab.position.x + "cqw");
    style.setProperty("--drag-y", grab.position.y + "cqw");
    style.setProperty("--drag-tilt", (close ? spec.angle : grab.tilt) + "deg");
    return close;
  };

  const release = (event: globalThis.PointerEvent) => {
    const grab = drag.current;
    if (grab?.id !== event.pointerId) return;
    // Touch events can be coalesced. Use the release coordinates for the drop.
    finish(grab, event.type === "pointerup" ? move(event) : undefined);
  };

  const style = {
    "--size": spec.width + "%", "--tilt": spec.tilt + "deg", "--angle": spec.angle + "deg",
    "--start": spec.start + "cqw",
  } as CSSProperties;

  return (
    <div ref={cell} className="skill-cell" style={style} data-auto={auto} data-placed={placed} data-moving={moving}
      data-near={near} data-active={active} data-cursor="project" data-cursor-label="Drag and drop">
      <div className="skill-demo" aria-hidden="true"><SkillScene index={index} /></div>
      <div className="skill-target" ref={target} aria-hidden="true"><SkillSticker index={index} target /></div>
      <button ref={sticker} className="skill-sticker" type="button" aria-label={spec.label} aria-pressed={placed}
        aria-describedby="skill-instructions"
        onPointerDown={startDrag} onPointerMove={event => {
          if (event.buttons || event.pointerType !== "mouse") move(event.nativeEvent);
        }}
        onLostPointerCapture={event => release(event.nativeEvent)}
        onClick={event => {
          if (event.detail && suppressClick.current) return;
          resetPosition();
          setManual(!placed);
        }}>
        <SkillSticker index={index} />
      </button>
      {manual && !moving && <a className="skill-example" data-cursor-label="View project" href={project?.link ?? "#Work"}
        target={project?.link.startsWith("https:") ? "_blank" : undefined} rel="noopener noreferrer"
        aria-label={project ? project.title + " — " + project.label + " (opens in a new tab)" : "Selected work on this portfolio"}>
        {project?.title ?? "This portfolio"} ↗
      </a>}
    </div>
  );
}

export default function Skills() {
  return (
    <section className="skills" id="Skills" aria-label="Skills">
      <ScrollWords lines={["I turn designs into", "working products,", "from the first click", "to checkout."]} />
      <p className="sr-only" id="skill-instructions">
        Drag a sticker to its outline or press it to reveal a project. Press it again to reset.
      </p>
      <div className="skill-board">
        {stickers.map((skill, i) => <SkillTile key={skill.label} index={i} />)}
      </div>
    </section>
  );
}
