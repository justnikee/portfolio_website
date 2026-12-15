/**
 * Single source of truth for the shadcn registry published by this site.
 *
 * `registry.json` (project root) is the build input; `npm run registry:build`
 * compiles it into `public/r/*.json`, which is what `npx shadcn add` fetches.
 *
 * Kept free of any React imports so client components can use it without
 * pulling the icon sets that `config/site.ts` depends on.
 */

import { siteUrl } from "./site-client";
export { siteUrl };

export const repoBlobUrl = "https://github.com/justnikee/portfolio_website/blob/main/akoder";

export const registryConfig = {
  name: "sector-17",
  // Direct URLs work before a namespace has been registered.
  namespace: null as string | null,
  indexUrl: `${siteUrl}/r/registry.json`,
  itemUrlPattern: `${siteUrl}/r/{name}.json`,
} as const;

export type PackageManager = "npm" | "pnpm" | "yarn" | "bun";

export const PACKAGE_MANAGERS: readonly PackageManager[] = [
  "npm",
  "pnpm",
  "yarn",
  "bun",
];

/** Runner prefix per package manager for `shadcn` CLI invocations. */
const RUNNERS: Record<PackageManager, string> = {
  npm: "npx shadcn@latest",
  pnpm: "pnpm dlx shadcn@latest",
  yarn: "yarn dlx shadcn@latest",
  bun: "bunx --bun shadcn@latest",
};

/** Install prefix per package manager for plain npm dependencies. */
const INSTALLERS: Record<PackageManager, string> = {
  npm: "npm install",
  pnpm: "pnpm add",
  yarn: "yarn add",
  bun: "bun add",
};

/**
 * Per-package-manager install commands for a registry item's npm dependencies.
 * Returns null when the item has none, so callers can skip the block entirely.
 */
export function getDependencyCommands(
  dependencies: readonly string[],
): Record<PackageManager, string> | null {
  if (dependencies.length === 0) return null;
  const packages = dependencies.join(" ");
  return {
    npm: `${INSTALLERS.npm} ${packages}`,
    pnpm: `${INSTALLERS.pnpm} ${packages}`,
    yarn: `${INSTALLERS.yarn} ${packages}`,
    bun: `${INSTALLERS.bun} ${packages}`,
  };
}

/**
 * Per-package-manager `shadcn add` commands for the shadcn primitives an item
 * depends on (`registryDependencies`). Returns null when there are none.
 */
export function getPrimitiveCommands(
  registryDependencies: readonly string[],
): Record<PackageManager, string> | null {
  if (registryDependencies.length === 0) return null;
  const items = registryDependencies.join(" ");
  return {
    npm: `${RUNNERS.npm} add ${items}`,
    pnpm: `${RUNNERS.pnpm} add ${items}`,
    yarn: `${RUNNERS.yarn} add ${items}`,
    bun: `${RUNNERS.bun} add ${items}`,
  };
}

export function getItemUrl(id: string, origin = siteUrl): string {
  return new URL(`/r/${encodeURIComponent(id)}.json`, origin).href;
}

export function getAddCommands(id: string, origin = siteUrl): Record<PackageManager, string> {
  const target = getItemUrl(id, origin);
  return {
    npm: `${RUNNERS.npm} add ${target}`,
    pnpm: `${RUNNERS.pnpm} add ${target}`,
    yarn: `${RUNNERS.yarn} add ${target}`,
    bun: `${RUNNERS.bun} add ${target}`,
  };
}
