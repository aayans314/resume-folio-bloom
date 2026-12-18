import { clamp, type flight, ramp } from "./flight";

type Frame = ReturnType<typeof flight>;

const anchor = { x: -1.5, y: -1, z: 1.75 };
function position(a: number) {
  const c = Math.cos(a);
  const s = (Math.sin(a) * Math.hypot(anchor.x, anchor.y, anchor.z)) / Math.hypot(anchor.x, anchor.z);
  return { x: anchor.x * c + anchor.z * s, y: anchor.y * c, z: anchor.z * c - anchor.x * s };
}
const circle = Array.from({ length: 161 }, (_, i) => position((i * 2 * Math.PI) / 160));
const visibility = (t: number) => ramp(t, 0.065, 0.119) * (1 - ramp(t, 0.42, 0.486));

export function landmark(ctx: CanvasRenderingContext2D, f: Frame, t: number, front: boolean) {
  const opacity = visibility(t);
  if (!opacity) return;
  const { scale, cx, cy } = f;
  ctx.save();
  // The photon guide leaves a dash pattern on the shared canvas.
  ctx.setLineDash([]);
  ctx.translate(cx, cy);
  ctx.globalAlpha = opacity;
  ctx.lineWidth = 0.85;
  ctx.strokeStyle = front ? "#9cd4ff60" : "#9cd4ff48";
  ctx.beginPath();
  let pen = false;
  for (const pt of circle) {
    const v = f.project(pt);
    if (v.z >= 0 !== front) {
      pen = false;
      continue;
    }
    if (pen) ctx.lineTo(v.x * scale, v.y * scale);
    else ctx.moveTo(v.x * scale, v.y * scale);
    pen = true;
  }
  ctx.stroke();
  ctx.restore();
}

// The small canvas can move along the projected orbit while the guide
// and photon trajectory stay cached on their own canvases.
export function renderWorld(ctx: CanvasRenderingContext2D, f: Frame, t: number, seconds: number) {
  const canvas = ctx.canvas;
  const opacity = visibility(t);
  if (!opacity) {
    canvas.hidden = true;
    return;
  }
  const p = f.project(position((2 * Math.PI * (seconds % 48)) / 48));
  const radius = Math.min(44, Math.max(13, f.scale * 0.17)) * (1 + 0.09 * p.z);
  const size = 4 * radius;
  const visible = p.z >= 0 ? 1 : ramp(Math.hypot(p.x, p.y), 0.94, 1.34);
  canvas.hidden = false;
  canvas.style.opacity = String(opacity * visible * (0.75 + 0.25 * clamp(p.z)));
  const x = f.cx + p.x * f.scale,
    y = f.cy + p.y * f.scale;
  canvas.style.transform =
    "translate3d(" +
    (x - canvas.width / 2) +
    "px," +
    (y - canvas.height / 2) +
    "px,0) scale(" +
    size / canvas.width +
    ")";
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.scale(canvas.width / 4, canvas.height / 4);
  const rotation = 0.58 + f.roll * 0.75;
  ctx.rotate(rotation);
  const illumination = Math.atan2(-p.y, -p.x) - rotation;
  const dx = Math.cos(illumination),
    dy = Math.sin(illumination);
  const tilt = 0.18 + 0.26 * f.pitch;
  function rings() {
    for (const [radius, width, alpha] of [
      [1.33, 0.06, 0.42],
      [1.5, 0.235, 0.73],
      [1.69, 0.034, 0.87],
      [1.79, 0.045, 0.5],
    ]) {
      const inner = radius - width / 2,
        outer = radius + width / 2;
      ctx.fillStyle = "rgba(173,211,245," + alpha + ")";
      ctx.beginPath();
      ctx.ellipse(0, 0, outer, outer * tilt, 0, 0, 2 * Math.PI);
      ctx.moveTo(inner, 0);
      ctx.ellipse(0, 0, inner, inner * tilt, 0, 0, 2 * Math.PI);
      ctx.fill("evenodd");
    }
  }
  // Draw uninterrupted bands, then restore the near side across the planet.
  rings();
  const light = ctx.createRadialGradient(dx * 0.92, dy * 0.92, 0, dx * 0.73, dy * 0.73, 1.5);
  light.addColorStop(0, "#d4f7ff");
  light.addColorStop(0.26, "#74c5f1");
  light.addColorStop(0.54, "#255e9c");
  light.addColorStop(0.73, "#0a1834");
  light.addColorStop(1, "#030817");
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, 2 * Math.PI);
  ctx.fillStyle = light;
  ctx.fill();
  ctx.strokeStyle = "#b5e7ff88";
  ctx.lineWidth = 0.024;
  ctx.stroke();
  ctx.clip();
  ctx.beginPath();
  ctx.rect(-1, 0, 2, 1);
  ctx.clip();
  rings();
  ctx.restore();
}
