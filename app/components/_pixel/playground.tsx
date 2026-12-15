"use client";

import { useId, useSyncExternalStore, type ReactNode } from "react";
import { Check, Copy, RotateCcw } from "@/components/shared/site-icons";
import { InstallCommand } from "@/components/showcase/copy-block";
import { getAddCommands } from "@/config/registry";
import { useCopy } from "@/lib/use-copy";
import { palettes, type SceneSettings } from "./settings";
import styles from "./playground.module.css";

export function Choice<T extends string>({ label, options, value, onChange }: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}) {
  const group = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div className="flex rounded-lg bg-muted p-1">
        {options.map(option => (
          <label key={option} className="flex-1 cursor-pointer">
            <input className="peer sr-only" type="radio" name={group} value={option}
              checked={value === option} onChange={() => onChange(option)} />
            <span className="flex h-8 items-center justify-center rounded-md px-1 text-[13px] text-foreground/70 capitalize peer-checked:bg-background peer-checked:text-foreground peer-checked:shadow-sm peer-focus-visible:outline-2 peer-focus-visible:outline-ring">
              {option}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Slider({ label, unit, min, max, step, value, onChange, disabled }: {
  label: string;
  unit: string;
  disabled?: boolean;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-center justify-between text-sm font-medium">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id} className="font-mono text-xs text-foreground/70">{value}{unit}</output>
      </div>
      <input id={id} type="range" disabled={disabled} className="block h-9 w-full cursor-pointer accent-primary disabled:cursor-default disabled:opacity-50"
        min={min} max={max} step={step} value={value} aria-valuetext={`${value}${unit}`}
        onChange={event => onChange(event.currentTarget.valueAsNumber)} />
    </div>
  );
}

// The URL stays fixed for the lifetime of the document. Wait for hydration
// so a local preview never offers a command pointing at production.
const subscribe = () => () => {};
function Installation({ code, id }: { code: string; id: string }) {
  const origin = useSyncExternalStore(subscribe, () => window.location.origin, () => "");
  const { copy, status } = useCopy();
  return (
    <section id="install" aria-labelledby="install-heading" className="scroll-mt-20">
      <h2 id="install-heading" className="section-heading">Install</h2>
      <div className="space-y-4 px-6 py-5 text-sm">
        <p>Run this in a React project set up with shadcn. Each scene uses four editable TypeScript files. The canvas and colour files are shared.</p>
        {origin ? (
          <InstallCommand commands={getAddCommands(id, origin)} componentId={id} location="playground" />
        ) : <div className="h-20" />}
        <div className="flex items-center justify-between gap-3 pt-2">
          <h3 className="font-medium">Your example</h3>
          <button type="button" className="flex min-h-9 items-center gap-1.5 rounded-md px-2 text-sm hover:bg-muted"
            onClick={() => void copy(code)}>
            {status === "copied" ? <Check size={16} /> : <Copy size={16} />}
            <span aria-live="polite">{status === "copied" ? "Copied" : status === "error" ? "Copy failed" : "Copy JSX"}</span>
          </button>
        </div>
        <pre className="overflow-x-auto rounded-lg border bg-muted/40 p-4 font-mono text-xs leading-5" tabIndex={0}>
          <code>{code}</code>
        </pre>
      </div>
    </section>
  );
}

export function ScenePlayground({ id, settings, change, reset, code, preview, options, layers, trainVisible = true }: {
  id: "pixel-skyline" | "pixel-rooftop";
  settings: SceneSettings;
  change: (patch: Partial<SceneSettings>) => void;
  reset: () => void;
  code: string;
  preview: ReactNode;
  options?: ReactNode;
  layers?: ReactNode;
  trainVisible?: boolean;
}) {
  const rooftop = id === "pixel-rooftop";
  return (
    <>
      <section aria-label="Playground">
        <div className={styles.scene} data-theme={settings.theme}>{preview}</div>
        <div className="flex items-center justify-between gap-2 border-b border-dashed px-6 py-1.5 text-sm">
          <span className="flex items-center gap-2 font-medium">
            <span className="size-2 bg-primary" />Preview
          </span>
          <div className="flex items-center gap-1">
            <span className="hidden text-xs text-foreground/70 motion-reduce:inline">Reduced motion</span>
            <button type="button" className="flex h-10 items-center gap-2 rounded-md px-2 hover:bg-muted motion-reduce:hidden"
              onClick={() => change({ paused: !settings.paused })}>
              <span aria-hidden="true" className={settings.paused ? styles.play : styles.pause} />
              {settings.paused ? "Play" : "Pause"}
            </button>
            <button type="button" onClick={reset}
              className="flex h-10 items-center gap-1.5 rounded-md px-2 hover:bg-muted">
              <RotateCcw size={16} /> Reset
            </button>
          </div>
        </div>
        <div className="grid gap-x-6 gap-y-4 px-6 py-5">
          {layers}
          <div className={options ? "grid gap-4 sm:grid-cols-[1fr_1.25fr_1.4fr]" : "grid gap-4 sm:grid-cols-2"}>
            {options}
            <Choice label="Theme" options={["system", "light", "dark"] as const} value={settings.theme}
              onChange={value => change({ theme: value })} />
            <Choice label="Palette" options={Object.keys(palettes) as SceneSettings["palette"][]} value={settings.palette}
              onChange={value => change({ palette: value })} />
          </div>
          <div className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            <Slider label="Height" min={rooftop ? 144 : 112} max={rooftop ? 272 : 240} step={4} unit="px" value={settings.height}
              onChange={value => change({ height: value })} />
            <Slider label="Train speed" disabled={!trainVisible} min={0} max={3} step={0.25} unit="×" value={settings.trainSpeed}
              onChange={value => change({ trainSpeed: value })} />
          </div>
        </div>
      </section>
      <Installation code={code} id={id} />
    </>
  );
}
