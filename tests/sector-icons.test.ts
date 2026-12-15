import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { getEnabledComponents } from "@/config/components";
import { experienceConfig } from "@/config/experience";
import { githubSectionConfig } from "@/config/github";
import { skillsConfig } from "@/config/skills";
import { socialsConfig } from "@/config/socials";
import { aboutItems } from "@/config/site";

const source = readFileSync("public/icons/sector.svg", "utf8");
const ids = Array.from(source.matchAll(/<symbol id="([^"]+)"/g), (match) => match[1]);
const symbols = new Set(ids);

describe("Portfolio icons", () => {
  it("provides a local symbol for each configured sticker and brand", () => {
    assert.equal(symbols.size, ids.length);
    const stickers = [
      githubSectionConfig.repoSticker,
      ...experienceConfig.map(({ icon }) => icon),
      ...getEnabledComponents().map(({ icon }) => icon),
      ...aboutItems.map(({ illustration }) => illustration),
      "nav-home", "nav-components", "nav-testimonials", "nav-sponsor",
      "work-open", "work-closed", "coffee", "earth", "peace-hand", "app-badge", "crt-monitor", "chip", "terminal", "notebook",
    ];
    for (const name of stickers) assert.ok(symbols.has(`art-${name}`), name);
    for (const { icon } of [...skillsConfig, ...socialsConfig]) {
      assert.ok(symbols.has(`brand-${icon}`), icon);
    }
  });

  it("covers the site controls and each swappable mascot", () => {
    const controls = readFileSync("components/shared/site-icons.tsx", "utf8");
    for (const [, id] of controls.matchAll(/createSiteIcon\("([^"]+)"/g)) {
      assert.ok(symbols.has(`ui-${id}`), id);
    }
    for (const id of ["cat", "robot", "headphones", "terminal", "rabbit", "conductor"]) {
      assert.ok(symbols.has(`mascot-${id}`), id);
    }
  });
});
