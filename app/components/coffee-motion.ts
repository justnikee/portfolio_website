import { BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, Group, Mesh, MeshStandardMaterial } from "three";

// Layout shared with scripts/blender/export_web.py. Each 48 Hz sample contains
// two ring grids in world space, so released liquid no longer follows the cup.
const samples = 120;
const surfaceSize = 12 * 32 * 3;
const streamRows = 226, streamColumns = 8;
const stride = surfaceSize + streamRows * streamColumns * 3;
// Blender samples the flow at 480 Hz and exports 48 frames per second.
const rowsPerFrame = 10;

export async function loadCoffee(signal: AbortSignal) {
  const response = await fetch("/props/liquid.bin.gz", { signal });
  if (!response.ok) throw new Error("Missing coffee motion");
  let bytes = await response.arrayBuffer();
  // Some static hosts set Content-Encoding and the browser decodes it first.
  if (new Uint8Array(bytes)[0] === 0x1f) {
    const decoded = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    bytes = await new Response(decoded).arrayBuffer();
  }
  const cache = new Int16Array(bytes);
  if (cache.length !== samples * stride) throw new Error("Invalid coffee motion");
  return cache;
}

// Collapse the two ends of a stretched neck as the flow breaks up. Without
// this, triangles span the gap for a few frames after the drops separate.
function pinchStream(xyz: Float32Array) {
  const step = streamColumns * 3;
  const opposite = step / 2;
  for (let row = step; row < xyz.length; row += step) {
    const y = row + 1;
    const gap = (xyz[y] + xyz[y+opposite] - xyz[y-step] - xyz[y-step+opposite]) * .5;
    if (gap <= .09) continue;
    const pinch = Math.min(1, (gap - .09) / .12);
    for (let start = row - step; start <= row; start += step) {
      for (let axis = 0; axis < 3; axis++) {
        const center = (xyz[start+axis] + xyz[start+axis+opposite]) * .5;
        for (let i = start + axis; i < start + step; i += 3) {
          xyz[i] += (center - xyz[i]) * pinch;
        }
      }
    }
  }
}

function grid(rows: number, cols: number, material: MeshStandardMaterial, shift = 0) {
  const last = (rows - 1) * cols * 3;
  rows += shift;
  const geometry = new BufferGeometry();
  const position = new BufferAttribute(new Float32Array(rows * cols * 3), 3);
  geometry.setAttribute("position", position.setUsage(DynamicDrawUsage));
  const indices = [];
  for (let row = 0; row < rows - 1; row++) {
    for (let col = 0; col < cols; col++) {
      const a = row * cols + col, b = row * cols + (col + 1) % cols;
      indices.push(a, b, b + cols, a, b + cols, a + cols);
    }
  }
  geometry.setIndex(indices);
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  function update(cache: Int16Array, a: number, b: number, t: number) {
    const xyz = position.array as Float32Array;
    const step = cols * 3;
    // Each stream ring follows a parcel. It moves ten rows down the grid
    // per frame. Matching equal indices would smear drops across empty air.
    const offset = a === b ? 0 : shift * step;
    for (let row = 0; row < xyz.length; row += step) {
      const from = a + Math.min(row, last);
      const to = b + Math.max(0, Math.min(row - offset, last));
      for (let i = 0; i < step; i++) {
        xyz[row+i] = (cache[from+i] * (1-t) + cache[to+i] * t) / 4096;
      }
    }
    if (shift) pinchStream(xyz);
    position.needsUpdate = true;
    geometry.computeVertexNormals();
  }
  return { mesh, update };
}

export function addCoffee(scene: Group, cache: Int16Array) {
  const liquid = new MeshStandardMaterial({ roughness: .22, metalness: .07, side: DoubleSide });
  liquid.color.setRGB(.44, .88, .001);
  const surface = grid(12, 32, liquid);
  const stream = grid(streamRows, streamColumns, liquid, rowsPerFrame);
  scene.add(surface.mesh, stream.mesh);

  const active = (i: number) => !!(cache[i] || cache[i+1] || cache[i+2]);
  return (seconds: number) => {
    const frame = seconds * 48;
    const sample = Math.floor(frame);
    const t = frame - sample;
    const a = sample * stride, b = ((sample + 1) % samples) * stride;
    surface.update(cache, a, b, t);
    const first = a + surfaceSize, next = b + surfaceSize;
    // Empty stream frames are all zero. Don't interpolate through the origin.
    stream.mesh.visible = active(first);
    if (stream.mesh.visible) stream.update(cache, first, active(next) ? next : first, t);
  };
}
