// Each focus point is inside the previous object. Distances are compressed
// for this conceptual illustration, especially between the atom and nucleus.
export type Point = { x: number; y: number; z: number };
export type Volume = Point & { radius: number };

const atom = { x: 0, y: 0, z: 0, radius: 1 };
export function child(parent: Volume, x: number, y: number, z: number, radius: number): Volume {
  return {
    x: parent.x + x * parent.radius,
    y: parent.y + y * parent.radius,
    z: parent.z + z * parent.radius,
    radius: parent.radius * radius,
  };
}

const nucleus = child(atom, 0, 0, 0, 0.0945);
const proton = child(nucleus, 0.36, -0.25, 0.34, 0.435);
const up = child(proton, -0.366, 0.25, 0.22, 0.1395);
const string = child(up, 0, 0, 0, 0.224);
const beyond = child(string, 0, 0, 0, 0.134);
export const targets = [atom, nucleus, proton, up, string, beyond];
export const end = targets.length - 1;

// Pull back slightly at these two stops so the smaller scale is visible
// both inside the parent and when the camera settles on the target.
const framing = targets.map((body) =>
  body === nucleus || body === up ? body.radius * 1.06 : body.radius,
);

// Shorter runs on the two steepest dives. Keep the buttons and camera on
// the same timeline so a direct selection still lands at exact focus.
const stops = [0, 0.65, 1.65, 2.3, 3.3, 4.3];
export const scrollStop = (index: number) => stops[index] / stops[end];
export function scrollPosition(fraction: number) {
  if (fraction <= 0) return 0;
  if (fraction >= 1) return end;
  const i = stops.findIndex((_, j) => scrollStop(j) >= fraction);
  return i - 1 + (fraction - scrollStop(i - 1)) / (scrollStop(i) - scrollStop(i - 1));
}

// Flat shoulders give the text time to settle, without snapping or wheel capture.
export function focusDepth(position: number) {
  const x = Math.max(0, Math.min(end, position));
  const i = Math.floor(x),
    f = x - i;
  return i + 0.08 * f + 0.92 * f * f * f * (10 + f * (-15 + 6 * f));
}

const { sin, cos, pow } = Math;
export function microscope(depth: number, time: number) {
  const index = Math.min(end - 1, Math.floor(depth));
  const a = targets[index],
    b = targets[index + 1],
    f = depth - index;
  const ratio = framing[index + 1] / framing[index];
  const radius = framing[index] * pow(ratio, f);
  const travel = (1 - pow(ratio, 1.45 * f)) / (1 - pow(ratio, 1.45));
  const cx = a.x + (b.x - a.x) * travel,
    cy = a.y + (b.y - a.y) * travel,
    cz = a.z + (b.z - a.z) * travel;
  const yaw = 0.25 * sin(depth * 1.85) + 0.12 * sin(0.38 * time);
  const pitch = 0.18 * cos(depth * 2.75) + 0.08 * sin(0.31 * time);
  const roll = 0.41 * sin(depth * 1.74) + 0.05 * sin(0.24 * time);
  const c = cos(yaw),
    s = sin(yaw),
    cp = cos(pitch),
    sp = sin(pitch),
    cr = cos(roll),
    sr = sin(roll);
  const distance = 4 * radius;
  // A pinhole camera moves through one set of coordinates. Clipping is
  // relative to focus distance so it works even at the smallest scale.
  function project(point: Point) {
    const x = point.x - cx,
      y = point.y - cy,
      z = point.z - cz;
    const side = x * c - z * s,
      depth = x * s + z * c;
    const up = y * cp - depth * sp,
      near = y * sp + depth * cp;
    const k = 820 / Math.max(0.04 * distance, distance - near);
    return { x: (side * cr - up * sr) * k, y: (side * sr + up * cr) * k, z: near / distance, k };
  }
  return { radius, project };
}
