import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { getAddCommands, registryConfig } from "@/config/registry";
import { siteUrl, personalClientConfig } from "@/config/site-client";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

interface RegistryFileRef {
  path: string;
  type?: string;
  target?: string;
  content?: string;
}

interface RegistryItem {
  name: string;
  type: string;
  files: RegistryFileRef[];
  author: string;
  meta: { revision: string; source: string };
}

interface RegistryIndex {
  name: string;
  homepage: string;
  items: RegistryItem[];
}

const ROOT = process.cwd();
const PUBLIC_R_DIR = path.join(ROOT, "public", "r");

describe("Portfolio registry integrity", () => {
  const rawRootRegistry = readFileSync(path.join(ROOT, "registry.json"), "utf-8");
  const rootRegistry = JSON.parse(rawRootRegistry) as RegistryIndex;

  it("matches registry.json items to public/r/*.json 1:1", () => {
    assert.equal(rootRegistry.name, registryConfig.name);
    assert.equal(rootRegistry.homepage, siteUrl);
    assert.deepEqual(rootRegistry.items.map(item => item.name), ["pixel-skyline", "pixel-rooftop"]);

    const itemNames = rootRegistry.items.map((item) => item.name);
    assert.equal(new Set(itemNames).size, itemNames.length, "item names must be unique");

    const expectedFiles = new Set(["registry.json", ...itemNames.map((name) => `${name}.json`)]);
    const actualFiles = new Set(
      readdirSync(PUBLIC_R_DIR).filter((entry) => entry.endsWith(".json")),
    );

    assert.deepEqual(actualFiles, expectedFiles);
  });

  it("installs via the active host without a namespace or portfolio imports", () => {
    const origin = "http://127.0.0.1:3417";
    for (const item of rootRegistry.items) {
      const commands = getAddCommands(item.name, origin);
      assert.equal(commands.npm, `npx shadcn@latest add ${origin}/r/${item.name}.json`);
      for (const command of Object.values(commands)) {
        assert.ok(command.endsWith(` add ${origin}/r/${item.name}.json`));
      }
    }
    const [skyline, rooftop] = rootRegistry.items;
    const common = ["@components/pixel-skyline/pixel-scene.tsx", "@components/pixel-skyline/pixels.ts"];
    assert.deepEqual(skyline.files.map(file => file.target), [
      "@components/pixel-skyline/index.tsx", ...common, "@components/pixel-skyline/skyline.ts",
    ]);
    assert.deepEqual(rooftop.files.map(file => file.target), [
      "@components/pixel-rooftop/index.tsx", "@components/pixel-rooftop/rooftop.ts", ...common,
    ]);
  });

  it("keeps public/r/registry.json index in sync with root registry.json", () => {
    const publicIndexRaw = readFileSync(path.join(PUBLIC_R_DIR, "registry.json"), "utf-8");
    assert.equal(publicIndexRaw.includes("\r\n"), false, "public/r/registry.json must use LF line endings");
    assert.deepEqual(JSON.parse(publicIndexRaw), rootRegistry);
  });

  it("publishes valid JSON with LF-only line endings and matching source contents for every item", () => {
    for (const item of rootRegistry.items) {
      const targetPath = path.join(PUBLIC_R_DIR, `${item.name}.json`);
      assert.equal(existsSync(targetPath), true, `missing public/r/${item.name}.json`);

      const raw = readFileSync(targetPath, "utf-8");
      assert.equal(raw.includes("\r\n"), false, `CRLF detected in public/r/${item.name}.json`);

      const published = JSON.parse(raw) as RegistryItem;
      assert.equal(published.name, item.name);
      assert.equal(published.type, item.type);
      assert.equal(published.author, `${personalClientConfig.fullName} <${siteUrl}>`);
      const source = published.files.map(file => `// ${file.path}\n${file.content}`).join("\n");
      const revision = createHash("sha256").update(source).digest("hex");
      assert.equal(published.meta.revision, revision);
      assert.equal(published.meta.source, `/r/source/${item.name}-${revision}.txt`);
      assert.equal(readFileSync(path.join(ROOT, "public", published.meta.source), "utf8"), source);
      assert.equal(published.files.length, item.files.length);

      for (const file of published.files) {
        assert.equal(file.target, `@${file.path}`);
        for (const [, source] of file.content?.matchAll(/from ["']([^"']+)["']/g) ?? []) {
          if (source === "react") continue;
          const relative = path.posix.join(path.posix.dirname(file.path), source);
          assert.ok(published.files.some(other => other.path === relative + ".ts" || other.path === relative + ".tsx"),
            `Missing install dependency ${source} in ${file.path}`);
        }
        assert.equal(typeof file.content, "string");
        assert.ok((file.content ?? "").length > 0, `empty content for ${file.path}`);
        assert.equal((file.content ?? "").includes("\r\n"), false, `CRLF in embedded ${file.path}`);

        const diskContent = readFileSync(path.join(ROOT, file.path), "utf-8").replace(/\r\n/g, "\n");
        assert.equal(file.content, diskContent, `drift between ${file.path} and public/r/${item.name}.json`);
      }
    }
  });
});
