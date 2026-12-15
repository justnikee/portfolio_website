"use client";

import { useCallback, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { PixelScene, type SceneTheme } from "../pixel-skyline/pixel-scene";
import { createRooftopRenderer, isCompact, rooftopGrid, type RooftopOptions } from "./rooftop";

export type { SkylinePalette as RooftopPalette } from "../pixel-skyline/pixels";

export type PixelRooftopProps = RooftopOptions & {
  height?: CSSProperties["height"];
  theme?: SceneTheme;
  paused?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
};

export function PixelRooftop({
  height = 208, theme = "system", paused = false, className, style, children,
  showCharacter, showCat, showTrain, trainSpeed, palette,
}: PixelRooftopProps) {
  const render = useMemo(
    () => createRooftopRenderer({ showCharacter, showCat, showTrain, trainSpeed, palette }),
    [showCharacter, showCat, showTrain, trainSpeed, palette],
  );

  // Reuse the canvas resize observation so the overlay follows the drawing,
  // including when the component is inside a narrow column on a wide screen.
  const [compact, setCompact] = useState(true);
  const grid = useCallback((width: number, height: number) => {
    const size = rooftopGrid(width, height);
    setCompact(isCompact(size.width, size.height));
    return size;
  }, []);

  return (
    <div className={className} style={{ position: "relative", width: "100%", height, ...style }}>
      <PixelScene render={render} grid={grid} theme={theme} paused={paused} />
      {children != null && (
        <div style={{
          position: "absolute", left: "50%", top: compact ? "12.5%" : "50%",
          transform: "translate(-50%, -50%)", width: "max-content",
          maxWidth: compact ? "90%" : "36%", textAlign: "center",
        }}>
          {children}
        </div>
      )}
    </div>
  );
}
