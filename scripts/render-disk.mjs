
// This high-resolution plate is used for the opening and the WebGL fallback.
// Thin equatorial disk at r >= 6M. Emissivity, turbulence and bloom are artistic.
import { grainAt, random } from "./disk-grain.mjs";
import { spawnSync } from "node:child_process";
import { trace, critical } from "../src/lib/geodesic.mjs";

const { PI, hypot, exp, log, sin, cos, floor, atan2, abs, max, min } = Math;
const width = 3000,
  height = 1920,
  radius = height / 6;
const pixels = Buffer.alloc(width * height * 3);
const step = PI / 480,
  n = 480 * 4;
const rays = new Float32Array(12000 * n);
for (let j = 1; j < 12000; j++) {
  trace((j * critical) / 1920, step, rays.subarray(j * n, (j + 1) * n));
}

const smooth = (t) => ease(max(0, min(t, 1)));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const emission = new Float32Array(width * height);
for (let i = 0; i < emission.length; i++) {
  const x = ((i % width) - width / 2) / radius,
    y = (floor(i / width) - height / 2) / radius;
  const d = hypot(x, y),
    b = d * 1920;
  if (d === 0) continue;
  const ray = floor(b) * n;
  // Null ray lies in a plane through the observer and image-plane pixel.
  const angle = atan2(0.135 * d, y);
  const j = angle / step,
    k = floor(j);
  let flux = 0;
  for (let pass = 0; pass < 3; pass++) {
    const p = ray + k + pass * 480;
    const u = lerp(
      lerp(rays[p], rays[p + 1], j - k),
      lerp(rays[p + n], rays[p + n + 1], j - k),
      b - floor(b),
    );
    if (u <= 1 / 29 || u > 1 / 6) continue;
    const r = 1 / u,
      az = atan2((sin(angle) * x) / d, cos(angle)) + pass * PI;
    flux +=
      grainAt(log(r), az) *
      smooth((r - 6) / 0.85) *
      smooth((29 - r) / 15) *
      (6.5 / r) ** 2.7 *
      (1 - (0.42 * x) / d) *
      0.68 ** pass;
  }
  emission[i] = flux + 0.34 * exp(-abs(d - 1) * 260);
}

// Separable box passes approximate light scattering at three scales.
function diffuse(data, size) {
  const out = new Float32Array(data.length);
  for (const [len, count, dx, dy] of [
    [width, height, 1, width],
    [height, width, width, 1],
  ]) {
    for (let j = 0; j < count; j++) {
      const start = j * dy;
      let total = 0;
      for (let i = -size; i < len; i++) {
        if (i + size < len) total += data[start + (i + size) * dx];
        if (i > size) total -= data[start + (i - size - 1) * dx];
        if (i >= 0) out[start + i * dx] = total / (2 * size + 1);
      }
    }
    data = out.slice();
  }
  return out;
}
const near = diffuse(diffuse(emission, 5), 6);
const mid = diffuse(diffuse(near, 34), 42);
const far = diffuse(diffuse(mid, 140), 170);
for (let i = 0; i < emission.length; i++) {
  const g = (random() - 0.5) * 3;
  const light = emission[i] * 1.12 + near[i] * 0.32 + mid[i] * 0.28 + far[i] * 0.32;
  pixels[3 * i] = max(0, 253 * (1 - exp(-light * 2.28)) + g);
  pixels[3 * i + 1] = max(0, 252 * (1 - exp(-light * 1.04)) + g);
  pixels[3 * i + 2] = max(0, 240 * (1 - exp(-light * 0.55)) + g);
}
const result = spawnSync(
  "ffmpeg",
  [
    "-loglevel",
    "error",
    "-y",
    "-f",
    "rawvideo",
    "-pixel_format",
    "rgb24",
    "-video_size",
    width + "x" + height,
    "-i",
    "pipe:0",
    "-quality",
    "87",
    "-frames:v",
    "1",
    "assets/disk.webp",
  ],
  { input: pixels },
);
if (result.status !== 0) throw result.error || Error(result.stderr.toString());
