"use client";

import { useMemo, type CSSProperties } from "react";
import { PixelScene, type SceneTheme } from "./pixel-scene";
import { createSkylineRenderer, type SkylineOptions } from "./skyline";

export type { SkylineArea, SkylineLayout } from "./skyline";
export type { SkylinePalette } from "./pixels";

export type PixelSkylineProps = SkylineOptions & {
  height?: CSSProperties["height"];
  theme?: SceneTheme;
  paused?: boolean;
  className?: string;
  style?: CSSProperties;
};

// Preserve square pixels as the canvas scales beyond the original banner sizes.
function skylineGrid(width: number, height: number) {
  const rows = height < 160 ? 68 : 82;
  return { width: Math.ceil(width * rows / Math.max(rows, height)), height: rows };
}

export function PixelSkyline({
  orientation, trainSpeed, palette, layout,
  height = 164, theme = "system", paused = false, className, style,
}: PixelSkylineProps) {
  const render = useMemo(
    () => createSkylineRenderer({ orientation, trainSpeed, palette, layout }),
    [orientation, trainSpeed, palette, layout],
  );

  return (
    <PixelScene
      render={render}
      grid={skylineGrid}
      theme={theme}
      paused={paused}
      className={className}
      style={{ height, ...style }}
    />
  );
}
