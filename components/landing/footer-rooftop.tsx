"use client";

import { useTheme } from "next-themes";
import { PixelRooftop } from "@/components/pixel-rooftop";

export function FooterRooftop() {
  const { resolvedTheme } = useTheme();
  return <PixelRooftop height="100%" theme={resolvedTheme === "dark" ? "dark" : "light"} />;
}
