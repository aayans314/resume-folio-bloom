const { sin, cos, floor } = Math;
let seed = 31;
export const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const noise = Float32Array.from({ length: 65536 }, random);
const at = (x, y) => noise[(x & 255) + 256 * (y & 255)];
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
function field(x, y) {
  const i = floor(x),
    j = floor(y);
  const t = ease(x - i),
    s = ease(y - j);
  return lerp(lerp(at(i, j), at(i + 1, j), t), lerp(at(i, j + 1), at(i + 1, j + 1), t), s);
}

export function grainAt(radial, az) {
  const a = sin(az + radial * 5),
    c = cos(az + radial * 5);
  const z = radial + 0.018 * field(4 * a + 12 * radial, 4 * c) + 0.003 * field(12 * a + 45 * radial, 16 * c);
  let grain = 0;
  for (let f = 1; f <= 32; f *= 2) grain += (field((z * 45 + a) * f, c * 1.7 * f) - 0.5) / f ** 0.24;
  const streak = 0.65 + 0.75 * field(radial * 133, 4);
  return Math.exp(grain * 1.65) * streak;
}
