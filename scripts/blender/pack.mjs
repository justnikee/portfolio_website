// Convert transparent Cycles renders into a small poster and a seamless loop.
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

const [folder, ...names] = process.argv.slice(2);
if (!folder) throw new Error("Pass the directory of rendered frames");
const out = "public/props";
await mkdir(out, { recursive: true });
for (const name of names.length ? names : ["drive", "cup", "key", "battery"]) {
  const input = n => sharp(join(folder, name, String(n).padStart(4, "0") + ".png"));
  const { width, height } = await input(1).metadata();
  const fps = name === "cup" ? 48 : 24;
  const frames = 2.5 * fps;
  const data = Buffer.alloc(width * height * 4 * frames);
  const delay = [];
  for (let i = 0; i < frames; i++) {
    const pixels = await input(i + 1).ensureAlpha().raw().toBuffer();
    pixels.copy(data, i * pixels.length);
    delay.push(Math.round((i+1)*1000/fps) - Math.round(i*1000/fps));
    // Leave at least one transparent pixel between the prop and every edge.
    for (let p = 0; p < width; p++) {
      for (const edge of [p, width*(height-1)+p, p*width, p*width+width-1]) {
        if (pixels[4*edge + 3] > 8) throw Error(name + " cropped in frame " + (i + 1));
      }
    }
  }
  await input(1).webp({ quality: 92 }).toFile(join(out, name + ".webp"));
  const file = join(out, name + "-motion.webp");
  const result = await sharp(data, {
    raw: { width, height: height * frames, channels: 4, pageHeight: height },
  }).webp({ quality: 84, effort: 5, loop: 0, delay }).toFile(file);
  const info = await sharp(file).metadata();
  if (info.pages !== frames || info.delay.reduce((a,b) => a+b) !== 2500) throw Error("Invalid timing for " + name);
  console.log(name, info.pages, "frames,", result.size, "bytes");
}
