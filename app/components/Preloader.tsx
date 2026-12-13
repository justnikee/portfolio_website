"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

type Props = { onReveal: () => void; onComplete: () => void };
const entryKey = "portfolio-entered";

export default function Preloader({ onReveal, onComplete }: Props) {
  const panel = useRef<HTMLDialogElement>(null);
  const number = useRef<HTMLSpanElement>(null);
  const [ready, setReady] = useState(false);
  const exiting = useRef(false);

  const { contextSafe } = useGSAP(() => {
    let skip = window.location.hash !== "" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    try { skip ||= sessionStorage.getItem(entryKey) === "yes"; } catch { /* Private browsing */ }
    if (skip) {
      onComplete();
      return;
    }

    const dialog = panel.current!;
    dialog.showModal();
    dialog.focus();
    let active = true;
    const progress = { value: 0 };
    const update = () => { number.current!.textContent = String(Math.round(progress.value)); };
    // Reserve the final ten points for the two faces used above the fold.
    const count = gsap.timeline({ onComplete: () => setReady(true) })
      .to(progress, { value: 90, duration: .78, ease: "power1.inOut", onUpdate: update })
      .addPause("fonts")
      .to(progress, { value: 100, duration: .22, ease: "power1.out", onUpdate: update });
    const finish = () => {
      if (!active) return;
      count.removePause("fonts");
      if (count.paused()) count.play();
    };
    const fallback = window.setTimeout(finish, 2500);
    Promise.allSettled([document.fonts.load("80px Boldonse"), document.fonts.load('700 16px "Geist Mono Variable"')])
      .then(finish);
    return () => {
      active = false;
      clearTimeout(fallback);
      dialog.close();
    };
  }, { scope: panel });

  const enter = contextSafe(() => {
    if (exiting.current) return;
    exiting.current = true;
    try { sessionStorage.setItem(entryKey, "yes"); } catch { /* Storage is optional */ }
    onReveal();
    gsap.to(panel.current, { yPercent: -101, duration: .8, ease: "power2.inOut", onComplete });
  });

  return (
    <dialog ref={panel} className="entry-panel" aria-label="Enter Nikhil’s portfolio" data-lenis-prevent
      onCancel={event => { event.preventDefault(); enter(); }}
      onKeyDown={event => { if (event.key === "Enter") enter(); }}>
      <span ref={number} className="entry-count" aria-hidden="true">0</span>
      <button type="button" className="entry-button" data-ready={ready} onClick={enter}
        aria-label={ready ? "Enter" : "Skip loading animation"}>
        <span className="roll-label"><span>Enter</span><span aria-hidden="true">Enter</span></span>
      </button>
    </dialog>
  );
}
