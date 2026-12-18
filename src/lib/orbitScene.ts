import { prepareDisk } from "./disk";
import { flight, lightPath, mix, ramp } from "./flight";
import { sky } from "./sky";
import { landmark, renderWorld } from "./landmark";

// Project nearby specks against the more distant, slowly drifting sky.
const dust = Array.from({ length: 640 }, (_, i) => {
  const z = (i + 0.5) / 320 - 1;
  const r = Math.sqrt(1 - z * z);
  const az = i * 2.39996323;
  const d = 6 + ((i * 13) % 37) / 3;
  return { x: d * r * Math.cos(az), y: d * r * Math.sin(az), z: d * z };
});

export function orbitScene(panel: HTMLDivElement, refresh: () => void) {
  const canvas = (selector: string) => panel.querySelector<HTMLCanvasElement>(selector);
  const plate = canvas(".moving-disk");
  const stars = canvas(".starfield");
  const track = canvas(".trajectory").getContext("2d");
  const world = canvas(".ringed-world").getContext("2d");
  const field = canvas(".space-dust").getContext("2d");
  const ring = panel.querySelector<HTMLElement>(".spacetime");
  const planet = panel.querySelector<HTMLElement>(".planet");
  const shade = panel.querySelector<HTMLElement>(".shade");
  const disk = prepareDisk(plate, refresh);
  let seconds = 0,
    lastTick = 0,
    lastDraw = 0,
    progress = 1;
  let lastFlight: ReturnType<typeof flight>;

  function advance(now: number, reduced: boolean, dirty: boolean) {
    if (reduced || document.hidden || progress >= 0.579) {
      lastTick = 0;
      return;
    }
    if (lastTick) seconds += Math.min(now - lastTick, 100) / 1000;
    lastTick = now;
    if (dirty || now - lastDraw < 1000 / 30 - 1) return;
    lastDraw = now;
    disk?.draw(lastFlight.pitch, lastFlight.yaw, seconds);
    if (progress > 0.065 && progress < 0.486) renderWorld(world, lastFlight, progress, seconds);
  }
  let width = 0,
    budget = 1120,
    slow = 0;
  let w = 0,
    h = 0,
    narrow = false,
    size = 0;

  function resize() {
    w = panel.clientWidth;
    h = panel.clientHeight;
    narrow = w <= 760 && h > 540;
    size = Math.min(w * (narrow ? 0.78 : 0.405), h * (narrow ? 0.39 : 0.66));
    planet.style.width = planet.style.height = size + "px";
    planet.style.margin = -size / 2 + "px";
    sky(stars);
    const dpr = Math.min(devicePixelRatio, 2, 2200 / w);
    for (const ctx of [field, track]) {
      ctx.canvas.width = w * dpr;
      ctx.canvas.height = h * dpr;
      ctx.scale(dpr, dpr);
    }
    width = narrow ? 960 : Math.min(1800, Math.round(w * dpr * 1.2));
  }

  function orbit(t: number, path: ReturnType<typeof lightPath>, details: boolean, dt: number) {
    const f = flight(path, t, w, h);
    const { cx, cy, scale, roll, project, frame } = f;
    const land = ramp(t, 0.51, 0.579);
    const recession = ramp(t, 0.53, 0.579);
    const diskScale = scale * (1 - 0.96 * recession);
    ring.style.transform =
      "translate3d(" +
      (cx - w * 0.14 * recession) +
      "px," +
      (cy + h * 0.12 * recession) +
      "px,0) rotate(" +
      roll +
      "rad) scale(" +
      (diskScale * 9.375) / 1000 +
      ")";
    ring.style.opacity = String(1 - land);
    // While scrolling, trade disk resolution for frame time on slower GPUs.
    // Restore full detail as soon as the camera comes to rest.
    if (dt > 30 && ++slow >= 3) budget = 640;
    const pixels = dt ? Math.min(width, budget) : width;
    if (plate.width !== pixels) {
      plate.width = pixels;
      plate.height = Math.round(pixels * 0.64);
    }
    if (land < 1) disk?.draw(f.pitch, f.yaw, seconds);
    renderWorld(world, f, t, seconds);
    stars.style.transform = "translate3d(" + -5 * t + "%," + -7 * t + "%,0) rotate(" + -4 * frame + "deg)";
    field.clearRect(0, 0, w, h);
    field.fillStyle = "#fff0d8";
    for (const point of dust) {
      const p = project(point);
      const x = cx + p.x * scale,
        y = cy + p.y * scale;
      if (x < 0 || x > w || y < 0 || y > h) continue;
      const depth = ramp(p.z, -10, 10);
      field.globalAlpha = (0.12 + 0.7 * depth) * (1 - land);
      const r = 0.9 + 1.4 * depth;
      field.fillRect(x, y, r, r);
    }
    landmark(field, f, t, false);
    track.clearRect(0, 0, w, h);
    landmark(track, f, t, true);
    track.globalAlpha = 1 - ramp(t, 0.496, 0.534);
    track.beginPath();
    track.strokeStyle = "#ffe2ad";
    track.lineWidth = 1.25;
    track.setLineDash([]);
    for (let j = 0; j < path.points.length; j++) {
      const p = project(path.points[j]);
      track.lineTo(cx + p.x * scale, cy + p.y * scale);
      if (j === f.i) {
        track.lineTo(f.x, f.y);
        track.stroke();
        track.beginPath();
        track.moveTo(f.x, f.y);
        track.lineWidth = 1;
        track.strokeStyle = details ? "#ffe2adcc" : "#ffe2ad83";
        track.setLineDash([2, 6]);
      }
    }
    track.stroke();
    return f;
  }

  let orbitVisible = true;
  function draw(
    t: number,
    path: ReturnType<typeof lightPath>,
    details: boolean,
    dt: number,
    profile: number,
  ) {
    progress = t;
    if (t < 0.62 || orbitVisible) lastFlight = orbit(t, path, details, dt);
    orbitVisible = t < 0.62;
    const f = lastFlight;
    const arrival = ramp(t, 0.508, 0.617);
    const ex = w * (narrow ? 0.5 : 0.728),
      ey = h * (narrow ? 0.64 : 0.494);
    const px = mix(w * (narrow ? 0.75 : 0.81), ex, arrival),
      py = mix(h * (narrow ? 0.47 : 0.39), ey, arrival);
    planet.style.transform =
      "translate3d(" +
      px +
      "px," +
      py +
      "px,0) scale(" +
      (0.03 + 0.97 * arrival) * (1 - 0.39 * profile) +
      ")";
    planet.style.opacity = String(ramp(t, 0.502, 0.547) * (1 - ramp(profile, 0.03, 0.78)));
    shade.style.setProperty(
      "--shade",
      String(
        (1 - ramp(t, 0.27, 0.31) + ramp(t, 0.31, 0.335)) * (1 - ramp(t, 0.504, 0.535) + ramp(t, 0.55, 0.607)),
      ),
    );
    // The exit point is shared with the end of the geodesic. Reveal a
    // curved trail behind the photon until it reaches the Lalitpur pin.
    if (t > 0.53 && t < 0.62) {
      const u = ramp(t, 0.53, 0.62);
      const arc = (v: number) => ({
        x: mix(f.x, ex, v * v * (2 - v)),
        y: mix(f.y, ey, v) - h * (narrow ? 0.135 : 0.19) * Math.sin(Math.PI * v),
      });
      const pos = arc(u),
        next = arc(u + 0.001);
      track.globalAlpha = 1 - ramp(t, 0.586, 0.619);
      track.strokeStyle = "#ffd591";
      track.setLineDash([]);
      track.beginPath();
      for (let i = 0; i <= 80; i++) {
        const pt = arc((u * i) / 80);
        track.lineTo(pt.x, pt.y);
      }
      track.stroke();
      return { ...pos, angle: Math.atan2(next.y - pos.y, next.x - pos.x) };
    }
    if (t <= 0.53) return { x: f.x, y: f.y, angle: f.tangent };
    const a = -2.53 + (t - 0.62) * 3.55;
    const r = size * 0.57 * ramp(t, 0.621, 0.683);
    const x = mix(ex + r * Math.cos(a), w * (narrow ? 0.54 : 0.86), profile);
    const y = mix(ey + r * Math.sin(a), h * (narrow ? 0.166 : 0.78), profile);
    const angle = a + Math.PI / 2 + profile * 1.14;
    return { x, y, angle };
  }
  return { resize, draw, advance, dispose: () => disk?.dispose() };
}
