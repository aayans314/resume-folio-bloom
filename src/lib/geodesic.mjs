// Schwarzschild null geodesic in the orbital plane, G = c = M = 1.
// u = 1/r, v = du/dφ. At infinity u = 0 and v = 1/b.
// https://www.astro.gla.ac.uk/users/martin/teaching/gr2/gr2_chap3.pdf §3.4.2
export const critical = Math.sqrt(27);
const acceleration = (u) => 3 * u * u - u;

// RK4. Store by angle for both ray/disk intersections and path playback.
export function trace(b, step, values) {
  let u = 0,
    v = 1 / b;
  for (let i = 0; i < values.length; i++) {
    values[i] = u;
    const a1 = acceleration(u);
    const v2 = v + (step * a1) / 2,
      a2 = acceleration(u + (step * v) / 2);
    const v3 = v + (step * a2) / 2,
      a3 = acceleration(u + (step * v2) / 2);
    const v4 = v + step * a3,
      a4 = acceleration(u + step * v3);
    u += (step * (v + 2 * v2 + 2 * v3 + v4)) / 6;
    v += (step * (a1 + 2 * a2 + 2 * a3 + a4)) / 6;
    if (u >= 0.5 || u <= 0) return i + 1;
  }
  return values.length;
}
