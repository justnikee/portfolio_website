"use client";

import { useEffect, useRef, useState } from "react";
import { SpotifyMark, useNowPlaying } from "./NowPlaying";

const onRepeat = { id: "7tbzPLKvG08lwU6h33wSso", title: "Stitches", artist: "good problem" };

export default function SpotifyEmbed() {
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const minimize = useRef<HTMLButtonElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  // Freeze the track until the visitor closes the player, even while minimized.
  const data = useNowPlaying(!loaded);
  const id = data?.songUrl?.match(/^https:\/\/open\.spotify\.com\/track\/([a-zA-Z0-9]{22})(?:[?#]|$)/)?.[1];
  const track = id && data?.title ? { id, title: data.title, artist: data.artist, art: data.albumImageUrl } : onRepeat;
  const label = loaded ? "Your player" : track === onRepeat ? "On repeat" : data?.isPlaying ? "Now playing" : "Last played";

  function collapse(stop = false) {
    setOpen(false);
    if (stop) setLoaded(false);
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  }

  useEffect(() => {
    if (!open) return;
    minimize.current?.focus({ preventScroll: true });
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") collapse();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div className="song-card" ref={root} data-open={open}>
      <button className="song-cover" ref={trigger} type="button" hidden={open}
        aria-expanded={open} aria-controls="song-player"
        aria-label={`Open Spotify player for ${track.title}${track.artist ? " by " + track.artist : ""}`}
        onClick={() => { setLoaded(true); setOpen(true); }}>
        <span className="song-label"><SpotifyMark /><span>{label}</span></span>
        <span className="song-info">
          {"art" in track && track.art ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={track.art} alt="" width={44} height={44} />
          ) : <span className="song-disc" aria-hidden="true">♫</span>}
          <span className="song-copy"><strong>{track.title}</strong><span>{track.artist}</span></span>
          <span className="song-play" aria-hidden="true">▶</span>
        </span>
      </button>
      <div className="song-player" id="song-player" hidden={!open}>
        <div className="song-controls">
          <a href={`https://open.spotify.com/track/${track.id}`} target="_blank" rel="noopener noreferrer">
            <SpotifyMark /> Open Spotify ↗
          </a>
          <button ref={minimize} type="button" aria-label="Minimize player" onClick={() => collapse()}>−</button>
          <button type="button" aria-label="Stop and close player" onClick={() => collapse(true)}>×</button>
        </div>
        {loaded && <iframe
          title={`Spotify player for ${track.title}`}
          src={`https://open.spotify.com/embed/track/${track.id}?theme=0`}
          width="100%" height="152"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        />}
      </div>
    </div>
  );
}
