"use client";

import { useTheme } from "next-themes";
import { PixelScene } from "@/components/pixel-skyline/pixel-scene";
import { drawRooftop } from "./sector-rooftop";

export function FooterRooftop() {
  const { resolvedTheme } = useTheme();
  return <PixelScene render={drawRooftop} theme={resolvedTheme === "dark" ? "dark" : "light"} />;
}
