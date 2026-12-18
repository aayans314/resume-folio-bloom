import { child, microscope, targets, type Point, type Volume } from "./matterZoom";

type Pen = CanvasRenderingContext2D;
type Camera = ReturnType<typeof microscope>;
type Pixel = ReturnType<Camera["project"]>;
const { sin, cos, PI, max, min, sqrt } = Math;
const tau = 2 * PI;
const gold = "#ffb564",
  blue = "#6cdcff",
  rose = "#ff807f",
  white = "#fff3d8";
const [atom, nucleus, proton, up, string, beyond] = targets;

function noise(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function smooth(v: number) {
  v = max(0, min(1, v));
  return v * v * (3 - 2 * v);
}

function glow(c: Pen, x: number, y: number, r: number, color: string, intensity: number) {
  if (r < 0.4 || intensity <= 0) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(0.26, color + "70");
  g.addColorStop(1, color + "00");
  c.save();
  c.globalAlpha *= intensity;
  c.globalCompositeOperation = "lighter";
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
  c.restore();
}

// The four lobes sample the same illustrative d orbital as the original
// sketch. Retain the depth of every point for the entire camera move.
function electronCloud() {
  const random = noise(394);
  const lobes: Point[][] = [[], []];
  for (let n = 0; n < 11200; ) {
    const a = random() * tau,
      z = 2 * random() - 1,
      xy = sqrt(1 - z * z);
    const x = xy * cos(a),
      y = xy * sin(a);
    if (random() > 4 * (x * y) ** 2) continue;
    const r = -0.092 * Math.log(random() * random() * random() * random() * random() * random() * random());
    lobes[Number(x * y > 0)].push({ x: x * r, y: y * r, z: z * r });
    n++;
  }
  return lobes;
}

function haze(parent: Volume, count: number, seed: number) {
  const rand = noise(seed);
  return Array.from({ length: count }, () => {
    const a = tau * rand(),
      z = rand() * 2 - 1,
      r = 0.22 + rand() * 0.93;
    return child(parent, cos(a) * r * sqrt(1 - z * z), sin(a) * r * sqrt(1 - z * z), z * r, 0);
  });
}

// Paths are sampled in 3D, then projected point by point. Parts passing the
// camera leave the frame instead of connecting across the near plane.
function line(c: Pen, view: Camera, points: Point[], color: string, width: number, alpha: number) {
  if (alpha <= 0.002) return;
  c.save();
  c.strokeStyle = color;
  c.globalAlpha *= alpha;
  c.lineWidth = width;
  c.beginPath();
  let pen = false;
  for (const v of points) {
    const p = view.project(v);
    if (p.z > 0.94) {
      pen = false;
      continue;
    }
    if (pen) c.lineTo(p.x, p.y);
    else c.moveTo(p.x, p.y);
    pen = true;
  }
  c.stroke();
  c.restore();
}

function dust(c: Pen, view: Camera, points: Point[], color: string, size: number, strength: number) {
  c.save();
  c.globalCompositeOperation = "lighter";
  c.fillStyle = color;
  for (let j = 0; j < points.length; j++) {
    const p = view.project(points[j]);
    if (p.z > 0.95 || Math.abs(p.x) > 310 || Math.abs(p.y) > 310) continue;
    const d = min(6, (size * (j % 11 === 0 ? 1.9 : 1)) / max(0.28, 1 - p.z));
    c.globalAlpha = min(1, strength * (j % 7 === 0 ? 0.97 : 0.56) * max(0.22, 1 + p.z));
    c.fillRect(p.x, p.y, d, d);
  }
  c.restore();
}

// Rim lighting and a translucent interior keep the next structure visible
// while the lens passes through the boundary.
function sphere(c: Pen, p: Pixel, r: number, color: string, cutaway: boolean) {
  if (p.z > 0.95 || r < 0.55 || r > 920 || Math.abs(p.x) > 320 + r * 1.8 || Math.abs(p.y) > 320 + r * 1.8)
    return;
  c.save();
  c.translate(p.x, p.y);
  c.globalAlpha *= 1 - smooth((r - 305) / 415);
  glow(c, 0, 0, 1.65 * r, color, 0.33);
  const g = c.createRadialGradient(-r * 0.39, -r * 0.48, 0.015 * r, 0, 0, r);
  g.addColorStop(0, white);
  g.addColorStop(0.15, color);
  g.addColorStop(0.55, color + "aa");
  g.addColorStop(0.87, "#100f23");
  g.addColorStop(0.96, color + "80");
  g.addColorStop(1, color);
  c.beginPath();
  c.arc(0, 0, r, 0, tau);
  c.fillStyle = "#050a17";
  c.fill();
  c.fillStyle = g;
  c.save();
  if (cutaway) c.globalAlpha *= 1 - 0.78 * smooth((r - 28) / 150);
  c.fill();
  c.restore();
  c.strokeStyle = color + "da";
  c.lineWidth = min(1.7, r * 0.07);
  c.stroke();
  c.beginPath();
  c.arc(0, 0, r * 0.987, PI * 1.03, PI * 1.54);
  c.strokeStyle = "#fff8decd";
  c.stroke();
  c.restore();
}

const particles = [
  { body: child(nucleus, -0.31, -0.36, -0.2, 0.421), color: blue },
  { body: child(nucleus, 0.26, 0.36, -0.29, 0.42), color: blue },
  { body: child(nucleus, -0.38, 0.24, 0.29, 0.413), color: gold },
  { body: proton, color: gold },
];
const quarks = [
  { body: child(proton, -0.08, -0.47, -0.18, 0.18), color: rose, letter: "d" },
  { body: child(proton, 0.475, 0.17, -0.12, 0.18), color: gold, letter: "u" },
  { body: up, color: blue, letter: "u" },
];

function nucleons(c: Pen, view: Camera) {
  const sorted = particles
    .map(({ body, color }) => ({ body, color, p: view.project(body) }))
    .sort((a, b) => a.p.z - b.p.z);
  for (const { body, color, p } of sorted) sphere(c, p, body.radius * p.k, color, body === proton);
}

function binding(c: Pen, view: Camera, t: number, k: number) {
  const strength = smooth(k / 0.22) * (1 - smooth((k - 1.2) / 3));
  c.save();
  c.globalCompositeOperation = "lighter";
  for (let i = 0; strength > 0 && i < 3; i++) {
    const a = quarks[i].body,
      b = quarks[(i + 1) % 3].body;
    for (let j = 0; j < 9; j++) {
      const path: Point[] = [];
      for (let m = 0; m <= 55; m++) {
        const u = m / 55,
          arc = sin(PI * u) * proton.radius;
        const twist = 9 * PI * u + 2 * t + j * 0.66;
        const warp = 0.2 + 0.068 * cos(twist);
        path.push({
          x: a.x + u * (b.x - a.x) + (arc * warp * (a.y - b.y)) / proton.radius,
          y: a.y + u * (b.y - a.y) + (arc * warp * (b.x - a.x)) / proton.radius,
          z: a.z + u * (b.z - a.z) + arc * (0.11 * sin(twist) + 0.05 * j - 0.14),
        });
      }
      line(c, view, path, quarks[i].color, j ? 1 : 6, strength * (j ? 0.52 : 0.12));
    }
  }
  c.restore();
  for (const { body, color, letter } of quarks) {
    const p = view.project(body),
      r = body.radius * p.k;
    sphere(c, p, r, color, body === up);
    if (p.z > 0.93 || r < 10 || r > 105 || body === up) continue;
    c.save();
    c.globalAlpha = smooth((r - 10) / 10) * (1 - smooth((r - 72) / 33));
    c.fillStyle = white;
    c.font = "italic " + r * 0.93 + "px Georgia";
    c.textAlign = "center";
    c.fillText(letter, p.x, p.y + r * 0.24);
    c.restore();
  }
}

function currents(c: Pen, view: Camera, t: number, k: number) {
  const strength = smooth((k - 0.12) / 0.48) * (1 - smooth((k - 1.6) / 3));
  if (!strength) return;
  c.save();
  c.globalCompositeOperation = "lighter";
  for (let j = 0; j < 58; j++) {
    const r = 0.32 + (j % 15) * 0.044;
    const start = 2.4 * j + t * (0.2 + (j % 5) * 0.07);
    const angle = j * 0.4 + t * 0.21;
    const points: Point[] = [];
    for (let i = 0; i <= 50; i++) {
      const a = start + i * 0.048;
      const x = r * cos(a),
        y = r * sin(a) * 0.53;
      points.push(
        child(up, x * cos(angle) - y * sin(angle), x * sin(angle) + y * cos(angle), 0.84 * r * sin(a), 0),
      );
    }
    line(c, view, points, j % 6 ? blue : gold, j % 8 ? 0.8 : 2.3, strength * (j % 8 ? 0.35 : 0.72));
  }
  c.restore();
}

// A hypothetical vibrating closed loop. The strands sample nearby phases
// of the same curve, with the depth term separating the crossings.
function loop(c: Pen, view: Camera, t: number, k: number) {
  if (k < 0.013 || k > 6) return;
  const alpha = smooth((k - 0.013) / 0.095) * (1 - smooth((k - 2) / 4));
  c.save();
  c.globalCompositeOperation = "lighter";
  for (let j = -12; j <= 12; j++) {
    const points: Point[] = [];
    const phase = j * 0.017;
    const count = k < 0.3 ? 88 : 184;
    for (let i = 0; i <= count; i++) {
      const a = (tau * i) / count;
      const r = 0.635 + 0.234 * cos(3 * a + phase + 0.25 * sin(t)) + 0.034 * sin(9 * a + t * 2 + phase * 3);
      const v = 2 * a + phase + 0.16 * t;
      points.push(
        child(string, r * cos(v), r * sin(v), 0.39 * sin(3 * a + phase * 2) + 0.1 * sin(t + 6 * a), 0),
      );
    }
    const color = j < 0 ? blue : gold;
    if (j % 5 === 0) line(c, view, points, color, 10, alpha * 0.066);
    line(c, view, points, j === 0 ? white : color, j === 0 ? 1.7 : 0.82, alpha * (j === 0 ? 0.8 : 0.45));
  }
  c.restore();
}

function unknown(c: Pen, view: Camera, t: number, k: number) {
  if (k < 0.015) return;
  const p = view.project(beyond);
  const r = beyond.radius * p.k;
  glow(c, p.x, p.y, r * 1.4, "#5369ae", 0.75);
  glow(c, p.x, p.y, r * 0.6, gold, 0.28);
  c.save();
  c.translate(p.x, p.y);
  for (let i = 1; i <= 36; i++) {
    const a = 2.4 * i + 0.1 * t;
    const d = r * (0.35 + (0.68 * i) / 36);
    c.globalAlpha = 0.7;
    c.fillStyle = i % 4 ? blue : gold;
    c.font = "italic " + max(1, r * (0.04 + 0.026 * (i % 5))) + "px Georgia";
    c.fillText("?", d * cos(a), d * sin(a) * 0.89);
  }
  c.textAlign = "center";
  c.globalAlpha = 1;
  c.fillStyle = white;
  c.font = "italic " + r * 0.68 + "px Georgia";
  c.fillText("?", 0, r * 0.22);
  c.restore();
}

export function createMatter(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d");
  if (!c) return;
  const clouds = electronCloud();
  const grains = targets.map((body, i) => haze(body, i === 5 ? 1800 : 970, 246 + i));
  function resize() {
    const size = Math.min(1350, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2)));
    if (size > 0 && canvas.width !== size) canvas.width = canvas.height = size;
  }
  function paint(depth: number, t: number) {
    const view = microscope(depth, t);
    const density = targets.map((body) => body.radius / view.radius);
    const unit = canvas.width / 600;
    c.setTransform(unit, 0, 0, unit, canvas.width / 2, canvas.height / 2);
    c.clearRect(-301, -301, 602, 602);
    if (density[0] < 9) {
      const alpha = 1 - smooth((density[0] - 3) / 6);
      for (let i = 0; i < 2; i++) {
        const color = i ? blue : gold;
        for (const sign of [-1, 1]) {
          const v = view.project(child(atom, 0.36 * sign, 0.36 * sign * (2 * i - 1), 0, 0));
          glow(c, v.x, v.y, 132 * density[0], color, 0.29 * alpha);
        }
        dust(c, view, clouds[i], color, 1.14 * sqrt(density[0]), 0.93 * alpha);
      }
    }
    for (let i = 0; i < targets.length; i++) {
      const k = density[i];
      if (k > 0.05 && k < 8) {
        dust(
          c,
          view,
          grains[i],
          i % 2 ? gold : blue,
          min(2, 0.9 * sqrt(k)),
          smooth((k - 0.05) / 0.7) * (1 - smooth((k - 2) / 6)),
        );
      }
    }
    if (density[1] < 10) nucleons(c, view);
    // The quarks remain in view long after the enclosing proton recedes.
    if (density[3] < 7) binding(c, view, t, density[2]);
    currents(c, view, t, density[3]);
    loop(c, view, t, density[4]);
    unknown(c, view, t, density[5]);
  }
  return { resize, paint };
}
