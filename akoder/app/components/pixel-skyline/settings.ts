import type { PixelSkylineProps, SkylinePalette } from "@/components/pixel-skyline";

export const palettes = {
  Sunset: undefined,
  Aurora: { rose: "#28e4b6", peach: "#cfff81", ice: "#79caff", mid: "#546fbd" },
  Orchid: { rose: "#c576ff", peach: "#ff95ae", ice: "#ffe49a", mid: "#945ecb" },
} satisfies Record<string, SkylinePalette | undefined>;

export type Settings = {
  orientation: "upright" | "inverted";
  theme: "system" | "light" | "dark";
  palette: keyof typeof palettes;
  height: number;
  trainSpeed: number;
  paused: boolean;
};

export const defaults: Settings = {
  orientation: "upright",
  theme: "dark",
  height: 164,
  trainSpeed: 1,
  palette: "Sunset",
  paused: false,
};

// The preview and the snippet share one set of props. Omit component defaults.
export function previewProps(s: Settings): PixelSkylineProps {
  const palette = palettes[s.palette];
  return {
    ...(s.orientation !== "upright" && { orientation: s.orientation }),
    ...(s.theme !== "system" && { theme: s.theme }),
    ...(s.height !== 164 && { height: s.height }),
    ...(s.trainSpeed !== 1 && { trainSpeed: s.trainSpeed }),
    ...(palette && { palette }),
    ...(s.paused && { paused: true }),
  };
}

export function exampleCode(props: PixelSkylineProps) {
  const attributes = Object.entries(props).map(([name, value]) => {
    if (value === true) return name;
    if (typeof value === "string") return `${name}="${value}"`;
    if (typeof value === "object") {
      const entries = Object.entries(value).map(([key, color]) => `        ${key}: "${color}",`);
      return `${name}={{\n${entries.join("\n")}\n      }}`;
    }
    return `${name}={${value}}`;
  });
  const tag = attributes.length ? `<PixelSkyline\n      ${attributes.join("\n      ")}\n    />` : "<PixelSkyline />";
  return `import { PixelSkyline } from "@/components/pixel-skyline";

export function Banner() {
  return (
    ${tag}
  );
}`;
}
