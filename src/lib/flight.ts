import { trace } from "./geodesic.mjs";

const { sin, cos, PI, min, max } = Math;
export const clamp = (x: number) => max(0, min(1, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export function ramp(t: number, a: number, b: number) {
  const u = clamp((t - a) / (b - a));
  return u * u * (3 - 2 * u);
}

export const firstCity = 0.62,
  interval = 0.09;
// The orbit and city stops share the first part of the sticky scene.
// Reserve the final stretch for the portrait and education.
export const journeyEnd = 0.84;
export const portraitAt = 0.955;
// Leave the middle of the swing and the flight to Earth free of text.
// Every shortcut lands within its caption's fully visible range.
const captions = [
  { at: 0, enter: 0, full: 0, leave: 0.085, end: 0.102 },
  { at: 0.145, enter: 0.102, full: 0.12, leave: 0.167, end: 0.184 },
  { at: 0.221, enter: 0.184, full: 0.202, leave: 0.25, end: 0.276 },
  { at: 0.37, enter: 0.31, full: 0.339, leave: 0.401, end: 0.418 },
  { at: 0.47, enter: 0.418, full: 0.436, leave: 0.488, end: 0.516 },
  { at: firstCity, enter: 0.548, full: 0.601, leave: 1, end: 1 },
];
export const beats = captions.map((cue) => cue.at);

export function story(progress: number, reduced: boolean) {
  const time = clamp(progress / journeyEnd);
  const next = captions.findIndex((cue) => time < cue.enter);
  const beat = (next < 0 ? captions.length : next) - 1;
  const cue = captions[beat];
  const profile = reduced ? Number(progress >= 0.896) : ramp(progress, journeyEnd, 0.942);
  const part = profile >= 0.5 ? 3 : beat === 5 ? 2 : beat ? 1 : 0;
  const fadeIn = cue.enter === cue.full ? 1 : ramp(time, cue.enter, cue.full);
  const fadeOut = cue.leave === cue.end ? 1 : 1 - ramp(time, cue.leave, cue.end);
  return {
    time: reduced ? beats[beat] : time,
    stop: reduced ? Math.round(cityStop(time)) : cityStop(time),
    beat,
    part,
    profile,
    opacity: reduced ? 1 : fadeIn * fadeOut,
  };
}
export const cityTime = (index: number) => firstCity + interval * index;
export function cityStop(t: number) {
  const s = 4 * clamp((t - firstCity) / (4 * interval));
  const i = Math.floor(s);
  return i + ramp(s - i, 0.1, 0.9);
}

// Pre-sample the null geodesic in an orbital plane inclined to the screen.
// Distances are scaled for the illustration, angles are in radians.
const step = 0.002,
  stride = 4;
export function lightPath(b: number) {
  const u = new Float64Array(5000);
  const count = trace(b, step, u);
  let peak = 1;
  while (peak < count - 1 && u[peak + 1] > u[peak]) peak++;
  const last = u[count - 1];
  const exit = step * (count - 1 + last / (u[count - 2] - last));
  const enter = min(0.56, (exit - PI) * 0.68);
  const sweep = exit - enter - min(0.22, (exit - PI) * 0.3);
  const points = [];
  for (let i = 1; i < count; i += stride) {
    const r = (1.73 * u[peak]) / u[i];
    if (r > 26) continue;
    const a = i * step,
      y = r * sin(a - 0.294);
    points.push({ a, x: -r * cos(a - 0.294), y: y * cos(0.69), z: y * sin(0.69) });
  }
  return { points, enter, sweep, deflection: (((exit - PI) * 180) / PI).toFixed(1) };
}

type Vec3 = { x: number; y: number; z: number };
export function observer(yaw: number, pitch: number, roll: number, distance: number) {
  const c = cos(yaw),
    s = sin(yaw),
    cp = cos(pitch),
    sp = sin(pitch),
    cr = cos(roll),
    sr = sin(roll);
  return ({ x, y, z }: Vec3) => {
    const side = x * c - z * s,
      depth = x * s + z * c;
    const down = y * cp + depth * sp;
    const near = depth * cp - y * sp;
    const k = distance / max(distance - near, 0.5);
    return { x: (side * cr - down * sr) * k, y: (side * sr + down * cr) * k, z: near };
  };
}

export function flight(path: ReturnType<typeof lightPath>, progress: number, w: number, h: number) {
  const narrow = w <= 760 && h > 540;
  const base = narrow ? min(0.202 * w, 0.088 * h) : min(0.113 * w, 0.17 * h);
  const t = clamp(progress / 0.53);
  const turn = ramp(t, 0.04, 0.97);
  const yaw = 3.55 * turn;
  const arch = sin(turn * PI);
  const pitch = Math.atan(0.135) + 0.71 * arch + 0.12 * turn;
  const roll = -0.262 - 1.38 * arch + 0.51 * turn;
  const distance = 15 - 6 * arch;
  const frame = ramp(t, 0.08, 0.39) * (1 - ramp(t, 0.64, 0.9));
  const view = observer(yaw, pitch, roll, distance);
  const project = (p: Vec3) => {
    const v = view(p);
    const ratio = 1 - (narrow ? 0.43 : 0) * (1 - frame);
    return { x: v.x * ratio, y: v.y * ratio, z: v.z };
  };
  const angle = path.enter + path.sweep * t;
  const start = path.points[0].a;
  const index = (angle - start) / (step * stride);
  const i = Math.floor(index);
  const p = project(path.points[i]),
    q = project(path.points[i + 1]);
  const dx = mix(p.x, q.x, index - i),
    dy = mix(p.y, q.y, index - i);

  const scale = base * (1 + frame * 0.22 - 0.42 * ramp(t, 0.81, 1));
  const cx = narrow ? w * 0.5 : w * (0.743 - 0.073 * ramp(t, 0.1, 0.39) - 0.36 * ramp(t, 0.47, 0.68));
  const cy = h * (narrow ? 0.688 - 0.088 * frame : 0.469 - 0.032 * frame);
  // Track the ray near the edges. The camera pans instead of cropping the
  // photon as it accelerates along the incoming and outgoing asymptotes.
  const px = cx + scale * dx,
    py = cy + scale * dy;
  const exit = ramp(progress, 0.455, 0.53);
  const x = mix(max(w * 0.08, min(w * 0.92, px)), w * (narrow ? 0.14 : 0.195), exit),
    y = mix(max(h * 0.115, min(h * 0.84, py)), h * (narrow ? 0.49 : 0.315), exit);
  const radius = scale * (1 - 0.72 * exit);
  return {
    project,
    scale: radius,
    x,
    y,
    cx: x - radius * dx,
    cy: y - radius * dy,
    yaw,
    pitch,
    roll,
    angle,
    i,
    tangent: Math.atan2(q.y - p.y, q.x - p.x),
    frame,
  };
}
