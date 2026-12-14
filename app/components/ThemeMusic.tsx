"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";

type ThemeState = { scattered: boolean; setScattered: (active: boolean) => void };
const ThemeContext = createContext<ThemeState | null>(null);

export function useThemeMusic() {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error("ThemeMusic must wrap the portfolio");
  return theme;
}

// Mounted in the shared layout so navigation never replaces the audio element.
export default function ThemeMusic({ children }: { children: ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [scattered, setActive] = useState(false);

  const setScattered = useCallback((active: boolean) => {
    const song = audio.current!;
    gsap.killTweensOf(song);
    setActive(active);
    if (active) {
      if (!song.src) song.src = "/theme-song.mp3";
      if (song.paused) song.volume = 0;
      void song.play().catch(() => { /* The browser may block or interrupt playback. */ });
      gsap.to(song, { volume: 1, duration: 1.12 * (1 - song.volume), ease: "none" });
    } else {
      gsap.to(song, {
        volume: 0, duration: .91 * song.volume, ease: "none",
        onComplete: () => {
          song.pause();
          song.currentTime = 0;
        },
      });
    }
  }, []);

  useEffect(() => {
    const song = audio.current!;
    return () => {
      gsap.killTweensOf(song);
      song.pause();
    };
  }, []);

  return (
    <ThemeContext.Provider value={{ scattered, setScattered }}>
      <audio ref={audio} preload="none" loop />
      {children}
    </ThemeContext.Provider>
  );
}

export function StopMusic() {
  const { scattered, setScattered } = useThemeMusic();
  if (!scattered) return null;
  return (
    <button className="theme-stop" type="button" title="Stop music and reset letters"
      aria-label="Stop music and reset letters" onClick={() => setScattered(false)}>
      <svg width="22" height="22" viewBox="0 0 22 22" fill="currentColor" aria-hidden="true">
        {[8, 16, 12, 20, 10].map((height, i) => (
          <rect key={height} x={2 + 4 * i} y={11 - height / 2} width="2" height={height} />
        ))}
      </svg>
    </button>
  );
}
