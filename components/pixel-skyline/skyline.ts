import { daylight, digits, dot, night, withPalette, type SkylinePalette } from "./pixels";
import type { FrameRenderer } from "./pixel-scene";

export type SkylineArea = { x: number; y: number; width: number; height: number };

export type SkylineLayout = {
  /** Horizontal fraction from the left edge. */
  sunPosition?: number;
  /** Suppress flickering windows and thin the mist in these grid regions. */
  quietAreas?: readonly SkylineArea[];
  /** Leave these grid regions transparent. */
  clearAreas?: readonly SkylineArea[];
};

export type SkylineOptions = {
  orientation?: "upright" | "inverted" | undefined;
  palette?: SkylinePalette | undefined;
  trainSpeed?: number | undefined;
  /** All dimensions are in logical pixels, measured from the top left. */
  layout?: ((width: number, height: number) => SkylineLayout) | undefined;
};

export function createSkylineRenderer({
  orientation = "upright", palette, trainSpeed = 1, layout,
}: SkylineOptions = {}): FrameRenderer {
  const light = withPalette(daylight, palette);
  const dark = withPalette(night, palette);
  const speed = Number.isFinite(trainSpeed) ? Math.max(0, trainSpeed) : 1;
  let width = 0;
  let height = 0;
  let regions: SkylineLayout = {};
  return (pixels, w, h, isDark, time, reveal, pointer, strength) => {
    if (w !== width || h !== height) {
      width = w;
      height = h;
      regions = layout?.(w, h) ?? {};
    }
    drawSkyline(pixels, w, h, isDark ? dark : light, time, reveal, pointer, strength,
      orientation === "inverted", speed, regions);
  };
}

function drawSkyline(
  pixels: Uint32Array,
  width: number,
  height: number,
  p: typeof daylight,
  time: number,
  reveal: number,
  pointer: number,
  strength: number,
  inverted: boolean,
  speed: number,
  { sunPosition = 0.5, quietAreas = [], clearAreas = [] }: SkylineLayout,
) {
  const mobile = height < 80;
  const rail = height - 20;
  // Map the same buildings to either edge without flipping the station lettering.
  const offset = mobile ? 5 : 8;
  const ground = height + offset;
  const screenY = (y: number) => inverted ? ground - 1 - y : y - offset;
  const rowStart = (y: number) => screenY(y) * width;
  const sun = Math.round(width * Math.max(0, Math.min(1, sunPosition)));
  const radius = mobile ? 15 : 20;
  const center = rail - radius - 8;
  const cursor = pointer * width;
  const clearance = mobile ? 29 : 33;
  const mast = mobile ? Math.max(38, sun - 34) : sun + 43;
  const tip = center - (mobile ? 2 : 13);
  const sign = mobile ? sun + 45 : sun - 73;
  let seed = 17;
  function random(n: number) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * n);
  }

  function rect(x: number, y: number, w: number, h: number, color: number) {
    const left = Math.max(0, x);
    const right = Math.min(width, x + w);
    if (right <= left) return;
    for (let row = Math.max(offset, y); row < Math.min(ground, y + h); row++) {
      const start = rowStart(row);
      pixels.fill(color, start + left, start + right);
    }
  }

  pixels.fill(0);
  // Dithered mist around the skyline.
  for (let x = 0; x < width; x++) {
    const quiet = quietAreas.some(area => x >= area.x && x < area.x + area.width);
    const rise = Math.max(0, 1 - Math.abs(x - sun) / (radius * 3));
    const top = quiet ? clearance : rail - 20 - rise * 20 + 3 * Math.sin(x * 0.11 + time * 0.3);
    for (let y = Math.max(offset + 4, Math.floor(top)); y < ground; y++) {
      if (dot(x, y) < (y - top) / 21) pixels[rowStart(y) + x] = p.haze;
    }
  }

  // A slatted sun. Longer gaps towards the horizon suggest scan lines.
  for (let dy = -radius; dy <= radius; dy++) {
    if (dy === -2 || dy === 3 || dy === 7 || dy === 8 || (dy > 10 && dy % 3 !== 0)) continue;
    const half = Math.floor(Math.sqrt(radius ** 2 - dy ** 2));
    for (let x = sun - half; x <= sun + half; x++) {
      const pink = 0.7 + dy / radius;
      rect(x, center + dy, 1, 1, pink > dot(x, dy) ? p.rose : p.peach);
    }
  }
  for (let i = 0; i < 12; i++) {
    const x = Math.floor((random(width) + time * (2 + i % 3)) % (width + 34)) - 34;
    const y = Math.max(clearance, center + random(12));
    rect(x, y, 6 + random(24), 1, p.haze);
  }

  // Two receding rows of towers. Keep a valley around the sun.
  for (const [index, color] of [p.far, p.mid].entries()) {
    for (let x = -3; x < width;) {
      const w = 4 + random(9);
      const distance = Math.min(1, Math.abs(x - sun) / 56);
      const roof = rail - 4 - Math.round(distance * (5 + random(13))) - random(8) + index * 7;
      const top = Math.max(clearance + random(7), roof);
      rect(x, top, w, ground - top, color);
      rect(x + 1, top - 2, random(w - 1), 2, color);
      if (random(3) === 0) rect(x + 2, top - 4, 1, 5, color);
      for (let y = top; y < top + 9; y++) {
        for (let col = x; col < Math.min(width, x + w); col++) {
          if (col >= 0 && dot(col, y) > 0.56 + (y - top) / 18) {
            pixels[rowStart(y) + col] = index ? p.far : p.haze;
          }
        }
      }
      if (random(3) === 0) rect(x + w - 2, top + 1, 1, 7, p.haze);
      x += w + random(3);
    }
  }

  // Raised metro with illuminated carriage windows and a tapered cab.
  rect(0, rail, width, 2, p.wall);
  rect(0, rail + 2, width, 1, p.edge);
  for (let x = sun % 32; x < width; x += 32) {
    rect(x, rail + 3, 3, ground - rail - 3, p.wall);
    rect(x - 2, rail + 3, 7, 2, p.wall);
  }
  // Wrap the train out of sight behind the foreground buildings.
  const west = Math.min(sign, mast);
  const east = Math.max(sign, mast);
  const nose = west + Math.floor((time * 18 * speed + sun - west + 18) % (east - west + 132));
  function train(x: number, y: number, w: number, h: number, color: number) {
    const left = Math.max(west, x);
    rect(left, y, Math.min(x + w, east) - left, h, color);
  }
  for (let car = 0; car < 3; car++) {
    const x = nose - 23 - car * 24;
    train(x, rail - 5, 23, 5, p.ink);
    train(x, rail - 5, 23, 1, p.rose);
    for (let i = 0; i < 5; i++) train(x + 2 + i * 4, rail - 3, 3, 1, p.ice);
  }
  train(nose, rail - 4, 2, 4, p.ink);
  train(nose + 2, rail - 3, 2, 3, p.ink);
  train(nose + 2, rail - 2, 2, 1, p.peach);

  function tower(x: number, roof: number, w: number, id: number) {
    const lit = id % 3 === 0 ? p.rose : p.ice;
    const side = Math.floor(w / 3);
    rect(x, roof, w, ground - roof, p.ink);
    rect(x, roof, side, ground - roof, p.wall);
    rect(x + 2, roof - 2, side + 1, 2, p.ink);
    rect(x, roof, w, 1, p.edge);
    if (id % 2 === 0 && roof >= clearance) {
      const antenna = Math.min(5 + id % 8, roof - clearance + 2);
      rect(x + 3, roof - antenna, 1, antenna, p.wall);
      rect(x + 3, roof - antenna, 1, 1, Math.sin(time * 2 + id) > 0 ? p.rose : p.edge);
    }
    for (let y = roof + 3; y < ground; y += 3) {
      for (let col = 2; col < w - 1; col += 3) {
        const row = screenY(y);
        const windowX = Math.max(0, x + col);
        const quiet = quietAreas.some(area =>
          windowX >= area.x && windowX < area.x + area.width &&
          row >= area.y && row < area.y + area.height);
        const phase = col * 83 + y * 19 + id * 61;
        const flicker = Math.sin(time * 1.5 + phase);
        const hover = strength * Math.max(0, 1 - Math.abs(cursor - x - col) / 22);
        const on = !quiet && (phase % 17) + flicker + hover * 7 > 14;
        if (on || phase % 4 === 0) rect(x + col, y, 2, 1, on ? lit : p.edge);
      }
    }
    if (id % 3 === 1) rect(x + w - 2, roof + 1, 1, 9, lit);
  }

  for (let x = -6, i = 0; x < width; i++) {
    const w = 9 + random(15);
    const gap = Math.min(1, Math.abs(x + w / 2 - sun) / 82);
    const roof = Math.max(
      clearance + 3 + random(7),
      rail + 10 - Math.floor((19 + random(19)) * gap),
    );
    tower(x, roof, w, i);
    x += w + random(6);
  }

  // Station 20 sign and a relay mast framing the crossing.
  const roof = mobile ? rail - 21 : rail - 26;
  tower(sign, roof, 18, 10);
  rect(sign + 4, roof + 2, 11, 11, p.ink);
  rect(sign + 5, roof + 3, 9, 9, p.rose);
  // Read the glyph rows in reverse to keep the sign legible.
  for (let y = 0; y < 5; y++) {
    for (let x = 0; x < 7; x++) {
      if (digits[inverted ? 4 - y : y] & (64 >> x)) rect(sign + 6 + x, roof + 5 + y, 1, 1, p.ink);
    }
  }
  rect(mast, tip, 1, rail - tip, p.ink);
  rect(mast - 1, tip + 9, 3, rail - tip - 9, p.wall);
  rect(mast - 3, tip + 12, 7, 2, p.ink);
  rect(mast - 2, tip + 12, 5, 1, p.ice);
  rect(mast, tip, 1, 2, p.rose);
  tower(mast - 5, tip + 18, 12, 7);
  tower(mast - 8, tip + 25, 17, 9);

  // Twin suspended cables arc away from the radio tower.
  const direction = mobile ? -1 : 1;
  const span = mobile ? 54 : 92;
  for (let i = 0; i < span; i++) {
    const t = i / span;
    const x = mast + i * direction;
    const y = tip + 15 + Math.round(13 * t + 36 * t * (1 - t));
    rect(x, y, 1, 1, p.ink);
    rect(x, y + 2 + Math.round(11 * t * (1 - t)), 1, 1, p.ink);
    if (i % 16 === 0) rect(x, y, 1, 3, p.ink);
  }

  for (const area of clearAreas) {
    const left = Math.max(0, Math.floor(area.x));
    const right = Math.min(width, Math.ceil(area.x + area.width));
    if (right <= left) continue;
    for (let y = Math.max(0, Math.floor(area.y)); y < Math.min(height, area.y + area.height); y++) {
      pixels.fill(0, y * width + left, y * width + right);
    }
  }

  // Reveal from the grounded edge outwards.
  if (reveal >= 1) return;
  for (let y = 0; y < height; y++) {
    const sweep = reveal * (height + 15) - (inverted ? y : height - 1 - y);
    if (sweep >= 16) continue;
    for (let x = 0; x < width; x++) {
      if (sweep < 16 * dot(x + 1, y)) pixels[y * width + x] = 0;
    }
  }
}
