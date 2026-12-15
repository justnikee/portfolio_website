import type { SkylinePalette } from "@/components/pixel-skyline";

export const palettes = {
  Sunset: undefined,
  Aurora: { rose: "#28e4b6", peach: "#cfff81", ice: "#79caff", mid: "#546fbd" },
  Orchid: { rose: "#c576ff", peach: "#ff95ae", ice: "#ffe49a", mid: "#945ecb" },
} satisfies Record<string, SkylinePalette | undefined>;

export type SceneSettings = {
  theme: "system" | "light" | "dark";
  palette: keyof typeof palettes;
  height: number;
  trainSpeed: number;
  paused: boolean;
};

export const sceneDefaults: SceneSettings = {
  theme: "dark",
  height: 164,
  trainSpeed: 1,
  palette: "Sunset",
  paused: false,
};

// The preview and the snippet share one set of props. Omit component defaults.
export function sceneProps(s: SceneSettings, defaultHeight: number) {
  const palette = palettes[s.palette];
  return {
    ...(s.theme !== "system" && { theme: s.theme }),
    ...(s.height !== defaultHeight && { height: s.height }),
    ...(s.trainSpeed !== 1 && { trainSpeed: s.trainSpeed }),
    ...(palette && { palette }),
    ...(s.paused && { paused: true }),
  };
}

export function sceneExample(scene: "pixel-skyline" | "pixel-rooftop", props: object, child?: string) {
  const component = scene === "pixel-skyline" ? "PixelSkyline" : "PixelRooftop";
  const attributes = Object.entries(props).map(([name, value]) => {
    if (value === true) return name;
    if (typeof value === "string") return `${name}="${value}"`;
    if (typeof value === "object") {
      const entries = Object.entries(value).map(([key, color]) => `        ${key}: "${color}",`);
      return `${name}={{\n${entries.join("\n")}\n      }}`;
    }
    return `${name}={${value}}`;
  });
  const attrs = attributes.length ? `\n      ${attributes.join("\n      ")}\n    ` : "";
  const tag = child
    ? `<${component}${attrs}>\n      ${child}\n    </${component}>`
    : `<${component}${attrs || " "}/>`;
  return `import { ${component} } from "@/components/${scene}";

export function ${scene === "pixel-skyline" ? "Banner" : "Footer"}() {
  return (
    ${tag}
  );
}`;
}
