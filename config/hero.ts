import { PeaceHandSticker } from "@/components/shared/site-sticker";
import type { HeroConfig } from "@/config/types";
import { personalClientConfig } from "@/config/site-client";

export const heroConfig: HeroConfig = {
  greeting: personalClientConfig.fullName,
  waveEmoji: PeaceHandSticker,
  headlineBefore: "I build",
  highlightedPhrases: ["storefronts", "and web apps"],
  headlineAfter: ".",
  description:
    "I’m a frontend developer at Cybergineer Solutions. On my own, I’m building Anviora, a digital battery passport platform for Indian manufacturers.",
  descriptionHighlight: "Anviora",
};
