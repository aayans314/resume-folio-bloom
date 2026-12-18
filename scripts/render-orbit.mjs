
// Bake the expensive parts of the disk shader once, independently of the camera.
import { spawnSync } from "node:child_process";
import { trace, critical } from "../src/lib/geodesic.mjs";
import { grainAt } from "./disk-grain.mjs";

function write(name, format, width, height, input) {
  const result = spawnSync(
    "ffmpeg",
    [
      "-loglevel",
      "error",
      "-y",
      "-f",
      "rawvideo",
      "-pixel_format",
      format,
      "-video_size",
      width + "x" + height,
      "-i",
      "pipe:0",
      "-frames:v",
      "1",
      "assets/" + name,
    ],
    { input },
  );
  if (result.status !== 0) throw result.error || Error(result.stderr.toString());
}

// Concentrate samples near the critical impact parameter, where a small
// change in radius makes the ray loop around the hole another time.
const width = 1024,
  height = 512;
const rays = Buffer.alloc(width * height * 3);
const values = new Float64Array(height);
for (let x = 1; x < width; x++) {
  const t = (3 * x) / (width - 1) - 1;
  const count = trace(critical * (1 + t * Math.abs(t)), (3 * Math.PI) / (height - 1), values);
  // Captured rays must remain inside the horizon. Zero padding would
  // interpolate a false disk crossing at their final sample.
  if (t < 0) values.fill(0.5, count);
  for (let y = 0; y < (t < 0 ? height : count); y++) {
    // Split u into high and low bytes so hardware interpolation works on both.
    rays.writeUInt16BE(Math.round(values[y] * 131070), 3 * (y * width + x));
  }
}
write("rays.png", "rgb24", width, height, rays);

// A periodic, logarithmic polar map of the same turbulent disk as disk.webp.
const dust = Buffer.alloc(2048 * 512);
for (let i = 0; i < dust.length; i++) {
  const r = Math.log(6) + (((i % 2048) + 0.5) / 2048) * Math.log(29 / 6);
  const az = ((Math.floor(i / 2048) + 0.5) / 512) * 2 * Math.PI;
  dust[i] = Math.min(255, 64 * Math.sqrt(grainAt(r, az)));
}
write("dust.webp", "gray", 2048, 512, dust);
