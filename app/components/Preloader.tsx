"use client";

import { useId, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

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
  const exitFallback = useRef<number | undefined>(undefined);

  const enter = () => {
    const dialog = panel.current;
    if (!dialog || dialog.hasAttribute("data-exiting")) return;
    try { sessionStorage.setItem(entryKey, "yes"); } catch { /* Storage is optional */ }
    dialog.setAttribute("data-exiting", "");
    onReveal();
    // Never leave the page locked if a browser suppresses the CSS animation.
    exitFallback.current = window.setTimeout(onComplete, 1000);
  };

  useGSAP(() => {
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

    // The counter and the printed scale share the same font-readiness gate.
    const count = gsap.timeline()
      .to(progress, { value: 90, duration: .9, ease: "power1.inOut", onUpdate: update })
      .addPause("fonts")
      .to(progress, { value: 100, duration: .23, ease: "power1.out", onUpdate: update })
      .call(enter, [], "+=.18");
    // Start the rising letters at their final font metrics. Don't swap faces
    // halfway up the mask on a cold connection.
    let release: number | undefined;
    const showName = () => {
      if (!active || release !== undefined) return;
      dialog.setAttribute("data-lettering", "");
      release = window.setTimeout(() => {
        count.removePause("fonts");
        if (count.paused()) count.play();
      }, 820);
    };
    const fallback = window.setTimeout(showName, 1200);
    Promise.allSettled([document.fonts.load("80px Boldonse"), document.fonts.load('700 16px "Geist Mono Variable"')])
      .then(showName);
    return () => {
      active = false;
      clearTimeout(fallback);
      clearTimeout(release);
      clearTimeout(exitFallback.current);
      dialog.removeAttribute("data-lettering");
      dialog.close();
    };
  }, { scope: panel });

  return (
    <dialog ref={panel} className="entry-panel" aria-label="Loading Nikhil’s portfolio" data-lenis-prevent
      onClick={enter}
      onCancel={event => { event.preventDefault(); enter(); }}
      onKeyDown={event => { if (event.key === "Enter" || event.key === " ") enter(); }}>
      <div className="entry-lining" onAnimationEnd={onComplete} />
      <div className="entry-sheet">
        <div className="entry-name" aria-hidden="true">
          {["NIKHIL", "THAKUR"].map((name, row) => (
            <div className="entry-row" key={name}>
              {Array.from(name, (letter, i) => (
                <span key={i} className="entry-letter" style={{ animationDelay: `${100 + (row * 6 + i) * 32}ms` }}>{letter}</span>
              ))}
            </div>
          ))}
          <EntrySeal />
        </div>
        <div className="entry-progress" aria-hidden="true">
          <span><span ref={number}>000</span>%</span>
          <div className="entry-scale"><div className="entry-ink" /></div>
        </div>
      </div>
    </dialog>
  );
}
