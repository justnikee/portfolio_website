import { daylight, digits, dot, night, withPalette, type SkylinePalette } from "../pixel-skyline/pixels";
import type { FrameRenderer } from "../pixel-skyline/pixel-scene";

export type RooftopOptions = {
  showCharacter?: boolean | undefined;
  showCat?: boolean | undefined;
  showTrain?: boolean | undefined;
  trainSpeed?: number | undefined;
  palette?: SkylinePalette | undefined;
};

export function rooftopGrid(width: number, height: number) {
  // Preserve the original two-pixel grid at 192px and 208px. In narrow
  // containers keep the figures in frame and give extra height to the sky.
  const compact = width < 638 || width * 104 < height * 319;
  const rows = compact ? 96 : 104;
  const columns = Math.ceil(width * rows / Math.max(rows, height));
  return columns < 159
    ? { width: 159, height: Math.ceil(height * 159 / width) }
    : { width: columns, height: rows };
}

export function isCompact(width: number, height: number) {
  return height < 100 || width < 319;
}

export function createRooftopRenderer({
  showCharacter = true, showCat = true, showTrain = true, trainSpeed = 1, palette,
}: RooftopOptions = {}): FrameRenderer {
  const light = withPalette(daylight, palette);
  const dark = withPalette(night, palette);
  const speed = Number.isFinite(trainSpeed) ? Math.max(0, trainSpeed) : 1;
  return (pixels, width, height, isDark, time, _reveal, pointer, strength) => {
    drawRooftop(pixels, width, height, isDark ? dark : light, time, pointer, strength,
      showCharacter, showCat, showTrain, speed);
  };
}

// Coordinates are relative to the corner of the ledge. A cyan earcup and
// the sunset on the left shoulder keep the silhouette readable at 2x.
const listener = [
  "..............#ww#",
  "............######w#",
  "..........##########",
  ".........##++++++####",
  "........##+######+###",
  ".........###w####+####",
  "........#######w#+###",
  ".........r#######++###",
  ".........rr#####cc+##",
  "........rrr#ww#c##c##",
  ".........rrrww#c##c#",
  ".........rrrwww#cc##",
  "..........rrww#####",
  "...........#######",
  "............#####",
  "..........rrrr#######",
  ".........r+++++ww++++#",
  ".........r+www+++ww++#",
  ".........rww##www++##",
  "........r++ww###ww###",
  ".......r+ww+ww####ww##",
  ".......r+w#+ww#####ww#",
  "......r+ww#+ww######w#",
  "......rww##+w#######w##",
  ".....r+ww##+w#######w##",
  "....r+ww###+w#######w##",
  "...r+ww####+ww######ww#",
  "..r+ww##w##+ww#######w#",
  ".r+ww##w###+w########w#",
  "r+ww##ww###+w########w##",
  "rww##www###+ww#######w##",
  ".###wwww###+++++wwww####",
  "##wwwww####www+++++ww###",
  "......#################",
  ".....#########wwwww####",
  ".....#wwww############",
];

const cat = [
  ".r......+..",
  ".r#....#+..",
  ".r#++++##..",
  ".r######w..",
  ".r######w..",
  "..r####w...",
  "...rrrr#...",
  "..r#####w..",
  "..r######..",
  "..r######w.",
  ".r#######w.",
  ".r########w",
  ".#########w",
  ".##########",
];

function drawRooftop(
  pixels: Uint32Array,
  width: number,
  height: number,
  p: typeof daylight,
  time: number,
  pointer: number,
  strength: number,
  showCharacter: boolean,
  showCat: boolean,
  showTrain: boolean,
  speed: number,
) {
  const compact = isCompact(width, height);
  const drift = (pointer - 0.5) * strength;
  const roof = height - (compact ? 23 : 38);
  const ledge = Math.round(Math.min(width * (compact ? 0.57 : 0.71), width - 80));
  const corner = ledge + Math.round(drift * 6);
  const horizon = roof + 3;
  const moon = Math.round(width * (compact ? 0.29 : 0.245));
  const moonX = moon - Math.round(drift * 4);
  const moonY = roof - (compact ? 29 : 31);
  const radius = compact ? 16 : 20;

  function rect(x: number, y: number, w: number, h: number, color: number) {
    const left = Math.max(0, x);
    const right = Math.min(width, x + w);
    if (right <= left) return;
    for (let row = Math.max(0, y); row < Math.min(height, y + h); row++) {
      pixels.fill(color, row * width + left, row * width + right);
    }
  }

  pixels.fill(0);
  // The sky is the page itself. Only a little dotted haze near the horizon.
  for (let x = 0; x < width; x++) {
    const top = horizon - 19 + Math.round(Math.sin(x * 0.052) * 3);
    for (let y = top; y < height; y++) {
      if (dot(x, y) < (y - top) / 24) pixels[y * width + x] = p.haze;
    }
  }
  for (let dy = -radius; dy <= radius; dy++) {
    if (dy === 3 || dy === 8 || dy === 12 || dy === 13) continue;
    const half = Math.floor(Math.sqrt(radius * radius - dy * dy));
    for (let x = moonX - half; x <= moonX + half; x++) {
      const pink = 0.55 + dy / radius;
      rect(x, moonY + dy, 1, 1, pink > dot(x, dy) ? p.rose : p.peach);
    }
  }

  // Thin horizontal clouds, with one crossing the moon.
  const cloud = Math.round(5 * Math.sin(time * 0.26));
  rect(moonX - radius - 11 + cloud, moonY + 4, 19, 1, p.haze);
  rect(moonX + radius - 5 + cloud, moonY - 4, 18, 1, p.haze);
  rect(moonX + radius + 4 + cloud, moonY - 6, 5, 1, p.haze);

  // Keep the centre low and pale behind foreground content.
  let seed = 17;
  function random(size: number) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * size);
  }
  for (let layer = 0; layer < 2; layer++) {
    const color = layer ? p.mid : p.far;
    // Generate towers in fixed world coordinates before applying parallax.
    for (let worldX = -6; worldX < width + 2;) {
      const x = worldX - Math.round(drift * (layer + 1));
      const w = 5 + random(10);
      const edge = Math.abs(worldX / width - 0.5) * 2;
      const y = horizon - 6 + layer * 7 - random(7) - Math.floor(edge ** 3 * random(22));
      rect(x, y, w, height - y, color);
      rect(x + 1, y - 2, 3, 2, color);
      if (random(4) === 0 && Math.abs(worldX + 2 - moon) > radius + 2) {
        rect(x + 2, y - 7, 1, 6, color);
      }
      for (let row = y + 2; row < horizon + 10; row += 3) {
        if (random(3) === 0) rect(x + 2, row, w - 4, 1, p.haze);
      }
      worldX += w + random(4);
    }
  }

  // The last train heads back towards the moon.
  const rail = horizon + 1;
  rect(0, rail, width, 2, p.wall);
  rect(0, rail + 2, width, 1, p.edge);
  for (let x = 14; x < width; x += 31) {
    rect(x, rail + 3, 3, 20, p.wall);
    rect(x - 2, rail + 3, 7, 2, p.wall);
  }
  if (showTrain) {
    const span = ledge + 118;
    const nose = ledge + 8 - Math.floor((time * 15 * speed + ledge - moon + 23) % span);
    for (let i = 0; i < 3; i++) {
      const car = nose + i * 20;
      rect(car, rail - 4, 19, 4, p.wall);
      rect(car, rail - 4, 19, 1, p.rose);
      for (let j = 1; j < 17; j += 4) rect(car + j, rail - 2, 3, 1, p.ice);
    }
    rect(nose - 2, rail - 3, 2, 3, p.ink);
    rect(nose - 4, rail - 2, 2, 2, p.peach);
  }

  for (let x = -2, id = 0; x < corner; id++) {
    const w = 10 + random(14);
    const top = horizon + 6 + random(10);
    rect(x, top, w, height - top, p.ink);
    rect(x, top, 4, height - top, p.wall);
    rect(x + 2, top - 2, 5, 2, p.ink);
    for (let y = top + 3; y < height; y += 4) {
      for (let col = 2; col < w - 1; col += 4) {
        const phase = y + id * 17 + col;
        if (phase % 5 === 0 && Math.sin(time * 0.85 + phase) > -0.75) {
          rect(x + col, y, 2, 1, id % 3 ? p.ice : p.rose);
        }
      }
    }
    x += w + 2;
  }

  // A relay pole and the two sagging lines terminating at its crossbar.
  const pole = Math.max(1, Math.round(width * 0.08 + drift * 3));
  const tip = horizon - 38;
  rect(pole, tip, 2, height - tip, p.ink);
  rect(pole - 4, tip + 5, 10, 2, p.ink);
  rect(pole, tip - 1, 2, 2, Math.sin(time * 2) > 0 ? p.rose : p.edge);
  for (let x = 0; x <= pole; x++) {
    const t = x / pole;
    const y = tip + Math.round(-6 + t * 11 + 22 * t * (1 - t));
    rect(x, y, 1, 1, p.ink);
    rect(x, y + 3, 1, 1, p.wall);
  }

  rect(corner, roof, width - corner, height - roof, p.ink);
  rect(corner, roof, width - corner, 1, p.mid);
  // A small station number in the same lettering as the header.
  const sign = pole + 4;
  const signTop = horizon - (compact ? 26 : 21);
  rect(sign, signTop, 11, 11, p.ink);
  rect(sign + 1, signTop + 1, 9, 9, p.rose);
  for (let row = 0; row < digits.length; row++) {
    for (let col = 0; col < 7; col++) {
      if (digits[row] & (64 >> col)) rect(sign + 2 + col, signTop + 3 + row, 1, 1, p.ink);
    }
  }
  rect(pole + 2, signTop + 1, 2, 1, p.ink);
  rect(pole + 2, signTop + 9, 2, 1, p.ink);
  rect(corner, roof + 2, width - corner, 1, p.wall);
  rect(corner, roof + 3, 2, height - roof, p.edge);

  const colors: Record<string, number> = {
    "#": p.ink, w: p.wall, "+": p.edge, r: p.rose, c: p.ice,
  };
  function sprite(rows: string[], x: number, y: number) {
    rows.forEach((line, row) => {
      for (let col = 0; col < line.length; col++) {
        const color = colors[line[col]];
        if (color) rect(x + col, y + row, 1, 1, color);
      }
    });
  }

  if (showCharacter) {
    // Shoes, dangling legs, seat and jacket. The loose hem lifts in the breeze.
    for (let leg = 0; leg < 2; leg++) {
      const x = corner - 12 + leg * 6;
      const knee = roof - 6 + leg * 2;
      rect(x, knee, 16, 6, p.ink);
      rect(x, knee, 12, 1, leg ? p.wall : p.edge);
      const lean = leg === 0 ? 3 : 1;
      for (let dy = 1; dy < 16; dy++) {
        const left = x - Math.floor(dy * lean / 15);
        rect(left, knee + dy, 5, 1, p.ink);
        rect(left, knee + dy, 1, 1, p.wall);
      }
      rect(x - lean - 3, knee + 15, 8, 3, p.ink);
      rect(x - lean - 4, knee + 17, 9, 1, p.ice);
    }
    const lift = Math.round(Math.sin(time * 1.7));
    rect(corner + 15, roof - 7 + lift, 5, 3, p.ink);
    rect(corner + 19, roof - 6 + lift, 2, 2, p.edge);
    sprite(listener, corner - 5, roof - listener.length);
  }

  if (showCat) {
    const catX = corner + 25;
    sprite(cat, catX, roof - cat.length);
    for (let i = 0; i < 13; i++) {
      const y = Math.round(Math.sin(time * 1.6 - i * 0.28) * (i / 4));
      const tail = roof - 2 - Math.floor(i / 5) + y;
      rect(catX + 9 + i, tail - 1, 2, 1, p.wall);
      rect(catX + 9 + i, tail, 2, 2, p.ink);
    }
  }
}
