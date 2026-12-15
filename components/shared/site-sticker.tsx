import { PixelIcon } from "./pixel-icon";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

export type SiteStickerName =
  | "repo-chip"
  | "sun-burst"
  | "solid-star"
  | "starfish"
  | "lightning-bolt"
  | "flower-red"
  | "six-star"
  | "pink-dino"
  | "flower-yellow"
  | "red-crab"
  | "spiral"
  | "asterisk"
  | "star-outline"
  | "earth"
  | "crt-monitor"
  | "peace-hand"
  | "coffee"
  | "app-badge";

export interface SiteStickerProps {
  name: SiteStickerName;
  size?: number | string;
  width?: number | string;
  height?: number | string;
  className?: string;
  style?: CSSProperties;
  "aria-hidden"?: boolean | "true" | "false";
}

export function SiteSticker({
  name,
  size,
  width,
  height,
  className,
  style,
  "aria-hidden": ariaHidden = true,
}: SiteStickerProps) {
  return (
    <PixelIcon
      symbol={`art-${name}`}
      width={width ?? size ?? 16}
      height={height ?? size ?? 16}
      aria-hidden={ariaHidden}
      className={cn("inline-block select-none", className)}
      style={style}
    />
  );
}

export function PeaceHandSticker(props: Omit<SiteStickerProps, "name">) {
  return <SiteSticker name="peace-hand" {...props} />;
}
