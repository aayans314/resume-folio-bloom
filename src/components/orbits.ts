// Newtonian choreography in dimensionless units, G = m1 = m2 = m3 = 1.
// The Moore / Chenciner–Montgomery figure eight closes in one period.
type Body = { x: number; y: number; vx: number; vy: number };
const period = 6.32591398;
const dt = period / 4096;

function drift(bodies: Body[]) {
  for (const p of bodies) {
    p.x += (p.vx * dt) / 2;
    p.y += (p.vy * dt) / 2;
  }
}

// Leapfrog integrator. All five particles respond to gravity, but only
// the first three have mass and can accelerate the others.
function step(bodies: Body[]) {
  drift(bodies);
  for (const p of bodies) {
    for (let j = 0; j < 3; j++) {
      const q = bodies[j];
      if (p === q) continue;
      const dx = q.x - p.x;
      const dy = q.y - p.y;
      const r2 = dx * dx + dy * dy;
      const factor = dt / (r2 * Math.sqrt(r2));
      p.vx += dx * factor;
      p.vy += dy * factor;
    }
  }
  drift(bodies);
}

// Replay two periods at an independent display rate. The test particles
// follow the same outer orbit one period apart. Their initial conditions
// were found by shooting from a symmetry crossing at t = T/4 for y = vx = 0
// at t = 5T/4, then advancing the solution to t = T and t = 2T.
export function traceOrbits() {
  const bodies: Body[] = [
    { x: 0.97000436, y: -0.24308753, vx: 0.466203685, vy: 0.43236573 },
    { x: -0.97000436, y: 0.24308753, vx: 0.466203685, vy: 0.43236573 },
    { x: 0, y: 0, vx: -0.93240737, vy: -0.86473146 },
    { x: 1.51618675, y: 1.71651737, vx: 0.9177166, vy: -0.77140109 },
    { x: -1.79829748, y: -1.60644012, vx: -0.8641394, vy: 0.79545854 },
  ];
  const paths = bodies.map(() => [] as { x: number; y: number }[]);
  for (let n = 0; n < 8192; n++) {
    if (n % 8 === 0) {
      bodies.forEach(({ x, y }, i) => paths[i].push({ x, y }));
    }
    step(bodies);
  }
  return paths;
}

// Perspective changes screen distances, so keep the physical positions
// separate for conservation checks.
export function projectOrbit(path: { x: number; y: number }[], i: number) {
  return path.map(({ x, y }) => {
    // Compress the outer paths for legibility, only in display space.
    // Pitch/yaw by 30°, roll by 15°, then perspective divide.
    const v = y * (i < 3 ? 1.18 : 0.54);
    const u = 0.866 * x + 0.25 * v;
    const depth = 0.5 * x - 0.433 * v;
    const scale = 1 / (1 - depth * (i < 3 ? 0.4 : 0.15));
    const lens = scale * (i < 3 ? 260 : 211);
    return {
      x: 428 + lens * (0.966 * u - 0.259 * 0.866 * v),
      y: 350 - lens * (0.259 * u + 0.966 * 0.866 * v),
      scale,
    };
  });
}

// Bake a lit sphere once per body. The view-space normal gives both
// the terminator and a thin band of atmospheric scattering at grazing angles.
export function shadeBody(canvas: HTMLCanvasElement, color: string, index: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const side = canvas.width;
  const pixels = ctx.createImageData(side, side);
  const rgb = color
    .slice(1)
    .match(/../g)
    .map((channel) => parseInt(channel, 16));
  const tilt = [0.28, -0.63, 0.7, 0, 0][index];
  const sin = Math.sin,
    cos = Math.cos;
  for (let row = 0; row < side; row++) {
    const y = ((row + 0.5) * 2) / side - 1;
    for (let col = 0; col < side; col++) {
      const x = ((col + 0.5) * 2) / side - 1;
      const r2 = x * x + y * y;
      if (r2 >= 1) continue;
      const z = Math.sqrt(1 - r2);
      const sun = -0.67 * x - 0.58 * y + 0.46 * z;
      const limb = (1 - z) ** 2 * (0.65 + 0.35 * sun);
      const latitude = y * cos(tilt) + x * sin(tilt) - 0.24 * z;
      const band = latitude + 0.026 * sin(14 * x + 12 * y) + 0.034 * cos(9 * y - 7 * x + z * 5);
      const grain = sin(33 * band + 1.2 * sin(12 * band)) + 0.62 * cos(71 * band) + 0.43 * sin(167 * band);
      const diffuse = Math.max(0, sun + 0.08) ** 0.68;
      const light = 0.06 + diffuse * (0.91 + 0.12 * grain) + limb;
      const sparkle = 115 * Math.max(0, sun) ** 10 + 80 * limb;
      const offset = (row * side + col) * 4;
      for (let c = 0; c < 3; c++) {
        pixels.data[offset + c] = rgb[c] * light + sparkle + 4 * c;
      }
      pixels.data[offset + 3] = Math.min(255, (1 - r2) * side * 95);
    }
  }
  ctx.putImageData(pixels, 0, 0);
}
