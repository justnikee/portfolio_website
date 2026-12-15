// Draw on an integer grid so the skyline and
// the screen-printed gradients stay crisp as the windows and trains move.
const bayer = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
];

export function dot(x: number, y: number) {
  return (bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}

// Convert 0xRRGGBB into an opaque ImageData pixel in native byte order.
function rgb(hex: number) {
  return new Uint32Array(new Uint8Array([hex >> 16, hex >> 8, hex, 255]).buffer)[0];
}

export const daylight = {
  haze: rgb(0xd9dbff), far: rgb(0xada9f3), mid: rgb(0x7875dc),
  edge: rgb(0x5759c6), wall: rgb(0x323985), ink: rgb(0x161c4d),
  ice: rgb(0x61e7ff), rose: rgb(0xff4889), peach: rgb(0xff9960),
};
export const night = {
  haze: rgb(0x25204d), far: rgb(0x45377c), mid: rgb(0x6e57bf),
  edge: rgb(0x5162cf), wall: rgb(0x292e72), ink: rgb(0x111332),
  ice: rgb(0x68f9ff), rose: rgb(0xff589e), peach: rgb(0xffac6a),
};

// Five rows of the Sector 17 station sign, read from the high bit.
export const digits = [0b0100111, 0b1100001, 0b0100010, 0b0100010, 0b1110100];

export type SkylinePalette = Partial<Record<keyof typeof daylight, `#${string}`>>;

export function withPalette(base: typeof daylight, palette?: SkylinePalette) {
  if (!palette) return base;
  const colors = { ...base };
  for (const key of Object.keys(base) as (keyof typeof base)[]) {
    const value = palette[key];
    if (value && /^#[0-9a-f]{6}$/i.test(value)) {
      colors[key] = rgb(parseInt(value.slice(1), 16));
    }
  }
  return colors;
}
