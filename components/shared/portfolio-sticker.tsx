import { PixelIcon } from "./pixel-icon";
import type { ComponentIcon } from "@/config/types";

export type NavigationStickerName = "notebook" | "briefcase" | "nav-home" | "nav-components" | "nav-testimonials" | "nav-sponsor";

export type DiscordActivityStickerName =
  | "activity-music"
  | "activity-watching"
  | "activity-playing"
  | "activity-streaming"
  | "activity-coding"
  | "activity-competing"
  | "activity-generic";

type PortfolioStickerName =
  | ComponentIcon
  | "work-open"
  | "work-closed"
  | NavigationStickerName
  | DiscordActivityStickerName;

export function PortfolioSticker({
  name,
  size = 64,
  className,
}: {
  name: PortfolioStickerName;
  size?: number | string;
  className?: string;
}) {
  return <PixelIcon symbol={`art-${name}`} size={size} className={className} />;
}
