"use client";

import { useId, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import LocalTime from "./LocalTime";

type Props = { onReveal: () => void; onComplete: () => void };
const entryKey = "portfolio-entered";

function EntrySeal() {
  const id = useId().replace(/:/g, "");
  return (
    <div className="entry-seal" aria-hidden="true">
      <svg viewBox="0 0 200 200">
        <defs>
          <linearGradient id={id + "lime"} x2=".6" y2="1">
            <stop stopColor="#efff96" />
            <stop offset=".45" stopColor="#daef60" />
            <stop offset=".55" stopColor="#e4fa75" />
            <stop offset="1" stopColor="#c6df48" />
          </linearGradient>
          <linearGradient id={id + "fold"} x2=".15" y2="1">
            {["#85897d", "#eee", "#a9a99d", "#fff", "#bbbeb4"].map((color, i) =>
              <stop key={color} offset={i / 4} stopColor={color} />)}
          </linearGradient>
          <path id={id + "orbit"} d="M100 100m-78 0a78 78 0 1 1 156 0a78 78 0 1 1-156 0" />
          <clipPath id={id + "peel"}><path d="M0 0H200V124L112 200H0Z" /></clipPath>
        </defs>
        <g clipPath={`url(#${id}peel)`}>
          <circle cx="100" cy="100" r="99" fill={`url(#${id}lime)`} />
          <g className="entry-orbit">
            <text fontSize="16" fontWeight="800" letterSpacing="1.3">
              <textPath href={`#${id}orbit`} textLength="490">FRONTEND DEVELOPER ✳ FRONTEND DEVELOPER ✳ </textPath>
            </text>
          </g>
          <g transform="rotate(-12 100 100)">
            <ellipse cx="79" cy="83" rx="9" ry="21" />
            <ellipse className="entry-eye" cx="121" cy="83" rx="9" ry="21" />
            <path d="M52 115Q98 183 148 115M46 120L59 109M141 109L154 120" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
          </g>
          <path d="M122 193Q119 125 196 128Z" fill="#263300" opacity=".17" />
          <path d="M122 193Q130 131 196 128Z" fill={`url(#${id}fold)`} />
        </g>
      </svg>
    </div>
  );
}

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
    const ink = dialog.querySelector<HTMLElement>(".entry-ink")!;
    const progress = { value: 0 };
    const update = () => {
      const percent = Math.round(progress.value);
      number.current!.textContent = String(percent).padStart(3, "0");
      ink.style.transform = `scaleX(${progress.value / 100})`;
    };

    gsap.from(".entry-letter", {
      yPercent: 110, rotation: 7, stagger: .036, duration: .73, ease: "expo.out", clearProps: "transform",
    });
    gsap.from(".entry-seal", { scale: 0, rotation: -42, duration: .65, delay: .4, ease: "back.out(1.75)" });

    // The counter and the printed scale share the same font-readiness gate.
    const count = gsap.timeline({ onComplete: () => setReady(true) })
      .to(progress, { value: 90, duration: .9, ease: "power1.inOut", onUpdate: update })
      .addPause("fonts")
      .to(progress, { value: 100, duration: .23, ease: "power1.out", onUpdate: update });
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
    gsap.timeline({ onComplete })
      .to(".entry-seal", { scale: 1.14, rotation: 16, duration: .18, ease: "power2.out", overwrite: true })
      .to(".entry-sheet, .entry-lining", {
        yPercent: -108, stagger: { each: .09, from: "end" }, duration: .72, ease: "power3.inOut",
      }, .04)
      .call(onReveal, [], .32);
  });

  return (
    <dialog ref={panel} className="entry-panel" aria-label="Enter Nikhil’s portfolio" data-lenis-prevent
      onCancel={event => { event.preventDefault(); enter(); }}
      onKeyDown={event => { if (event.key === "Enter") enter(); }}>
      <div className="entry-lining" />
      <div className="entry-sheet">
        <div className="entry-meta">
          <span>
            <svg viewBox="0 0 32 32" aria-hidden="true">
              {[0, 30, 60, 90, 120, 150].map(angle =>
                <path key={angle} d="M16 0V32" stroke="currentColor" strokeWidth="4" transform={`rotate(${angle} 16 16)`} />)}
            </svg>
            Portfolio
          </span>
          <span><span className="entry-city">Chandigarh, IN</span><LocalTime /></span>
        </div>
        <div className="entry-center">
          <div className="entry-name" aria-hidden="true">
            {["NIKHIL", "THAKUR"].map(name => (
              <div className="entry-row" key={name}>
                {Array.from(name, (letter, i) => <span key={i} className="entry-letter">{letter}</span>)}
              </div>
            ))}
            <EntrySeal />
          </div>
          <button type="button" className="entry-button" data-ready={ready} onClick={enter}
            aria-label={ready ? "Enter" : "Skip loading animation"}>
            <span className="roll-label"><span>Skip</span><span>Enter</span></span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
              <path d="M21 4V15H3M10 8L3 15L10 22" />
            </svg>
          </button>
        </div>
        <div className="entry-progress" aria-hidden="true">
          <span><span ref={number}>000</span>%</span>
          <div className="entry-scale"><div className="entry-ink" /></div>
        </div>
      </div>
    </dialog>
  );
}
