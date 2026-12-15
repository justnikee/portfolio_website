import { writeFile } from "node:fs/promises";
import { brands, catalog, controls, markers, mascots, palette, stickers } from "./sector-art.mjs";

// Coalesce each horizontal run into a single path segment, grouped by colour.
// Each symbol has its own viewBox so that non-square stickers keep their aspect.
function symbol(id, art) {
  const rows = typeof art === "string" ? art.split("/") : art;
  const width = Math.max(...rows.map(row => row.length));
  const paths = new Map();
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length;) {
      const key = row[x];
      let end = x + 1;
      while (row[end] === key) end++;
      if (key !== ".") {
        if (!palette[key]) throw new Error(`Unknown colour ${key} in ${id}`);
        const segment = `M${x} ${y}h${end - x}v1H${x}z`;
        paths.set(key, (paths.get(key) ?? "") + segment);
      }
      x = end;
    }
  });
  const shapes = [...paths].map(([key, d]) => `<path fill="${palette[key]}" d="${d}"/>`);
  return `<symbol id="${id}" viewBox="0 0 ${width} ${rows.length}" shape-rendering="crispEdges">${shapes.join("")}</symbol>`;
}

const sets = { art: { ...stickers, ...markers, ...catalog }, ui: controls, brand: brands, mascot: mascots };
const symbols = Object.entries(sets).flatMap(([type, items]) =>
  Object.entries(items).map(([id, art]) => symbol(`${type}-${id}`, art)),
);
const sprite = ['<svg xmlns="http://www.w3.org/2000/svg">', ...symbols, '</svg>', ''].join("\n");
await writeFile(new URL("../public/icons/sector.svg", import.meta.url), sprite);
