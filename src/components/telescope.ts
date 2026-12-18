type Point = { x: number; y: number; z: number };
type Pen = CanvasRenderingContext2D;
const { sin, cos, PI } = Math;
const tau = 2 * PI;
const count = 48;
const focal = 141;
const radius = 146;
const rings = 9;
const pivot = 23;
const angles = Array.from({ length: count }, (_, i) => i * tau / count);

// The origin is the centre of the elevation bearing. Look slightly down
// from the front so the pedestal and the dish share the same perspective.
function project(x: number, y: number, z: number): Point {
  const depth = z * cos(.14) + y * sin(.14);
  const scale = 1140 / (1140 - depth);
  return { x: 279 + x * scale, y: 238 - (y * cos(.14) - z * sin(.14)) * scale, z: depth };
}

function path(ctx: Pen, points: Point[], stroke: string, width: number, fill?: string | CanvasGradient) {
  ctx.beginPath();
  for (const p of points) ctx.lineTo(p.x, p.y);
  if (fill) {
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}

function beam(ctx: Pen, a: Point, b: Point, width: number, color = "#b1c6da") {
  path(ctx, [a, b], "#101827", width + 1.6);
  path(ctx, [a, b], color, width);
  path(ctx, [a, b], "#233448b3", width * .6);
}

function glow(ctx: Pen, p: Point, size: number, color: string) {
  const light = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, size);
  light.addColorStop(0, "#fff");
  light.addColorStop(.06, color);
  light.addColorStop(.23, color + "88");
  light.addColorStop(1, color + "00");
  ctx.fillStyle = light;
  ctx.fillRect(p.x - size, p.y - size, size * 2, size * 2);
}

function ground(ctx: Pen) {
  const ring = (y: number, r: number) => angles.map(a => project(r*cos(a), y, r*sin(a)));
  for (const r of [123, 129, 174]) {
    const points = ring(-129, r);
    path(ctx, [...points, points[0]], r === 129 ? "#8dbbdea1" : "#83b6db36", .65);
  }
  const steel = ctx.createLinearGradient(183, 0, 375, 0);
  steel.addColorStop(0, "#111f32");
  steel.addColorStop(.12, "#7998ad");
  steel.addColorStop(.33, "#334b62");
  steel.addColorStop(.82, "#101927");
  steel.addColorStop(1, "#506577");
  function drum(y: number, r: number, height: number) {
    const cover = ring(y, r);
    path(ctx, ring(y-height, r), "#56839b", 1.2, "#0a101d");
    path(ctx, [...cover.slice(0,25), ...ring(y-height,r).slice(0,25).reverse()], "#8ea6bb", .7, steel);
    path(ctx, cover, "#c7def0", 1, "#28394d");
  }
  drum(-120, 94, 9);
  drum(-114, 79, 5);
  const foot = (a: number) => project(70 * cos(a), -114, 70 * sin(a));
  const hub = (a: number) => project(25 * cos(a), -28, 25 * sin(a));
  const legs = [3.5, 5.07, 6.64, 8.21];
  legs.forEach((a,i) => {
    const b = legs[(i + 1) % legs.length];
    const tint = i === 0 ? "#52667d" : "#d2b68a";
    beam(ctx, foot(a), hub(b), 3, tint);
    beam(ctx, foot(b), hub(a), 3, tint);
    beam(ctx, foot(a), hub(a), 10);
    glow(ctx, foot(a), 9, "#ffc27a");
  });
  drum(-21, 40, 10);
  drum(-14, 33, 6);
}

function draw(ctx: Pen, t: number) {
  ctx.clearRect(0, 0, 500, 420);
  ctx.lineJoin = ctx.lineCap = "round";
  const yaw = 1.01 + .33 * sin(.42*t);
  const elevation = .71 + .108 * sin(.61*t - .3);
  const sy = sin(yaw), cy = cos(yaw), se = sin(elevation), ce = cos(elevation);

  // Rotate local coordinates around the two axes of the dish mount.
  // The feed, ribs and wavefronts all use the same local frame.
  function local(x: number, y: number, z: number) {
    const h = ce*z - se*y;
    return project(cy*x - sy*h, ce*y + se*z, sy*x + cy*h);
  }
  const axis = (z: number) => local(0, 0, z);
  const ring = (r: number, h: number) => angles.map(a => local(r*cos(a), r*sin(a), h));

  ground(ctx);
  for (const side of [-1,1]) {
    const end = local(side * 37, 0, 0);
    beam(ctx, project(side*cy*26, -21, side*sy*26), end, 15);
    beam(ctx, end, axis(pivot + 5), 12, "#bd9767");
  }

  // Reflector z = r²/(4f). Tilted facets use their local surface normal
  // for diffuse light and a soft brushed-metal highlight.
  const rows = Array.from({length: rings+1}, (_, j) => {
    const r = radius * j / rings;
    return ring(r, pivot + r*r/(4*focal));
  });
  const rim = rows[rings];
  const back = ring(radius-3, pivot + radius*radius/(4*focal) - 8);
  for (let i=0; i<count; i+=4) {
    beam(ctx, axis(1), back[i], 2.7, "#819caf");
    beam(ctx, back[i], rim[i], 3.5, "#e3b671");
  }
  path(ctx, [...back, back[0]], "#bb9664", 2);
  const panels = [];
  for (let j=0; j<rings; j++) {
    const slope = radius * (j+.5) / (2*rings*focal);
    for (let i=0; i<count; i++) {
      const next = (i+1)%count;
      const points = [rows[j][i], rows[j][next], rows[j+1][next], rows[j+1][i]];
      const a = angles[i] + PI/count;
      const x = -slope*cos(a), y = -slope*sin(a);
      const nx = cy*x - sy*(ce-se*y), ny = ce*y+se, nz = sy*x+cy*(ce-se*y);
      const diffuse = Math.max(0, -.55*nx+.77*ny+.32*nz) / Math.hypot(1,slope);
      const sheen = Math.max(0, -.52*nx+.49*ny+.70*nz) / Math.hypot(1,slope);
      const l = .52*diffuse**4 + .8*sheen**22;
      const color = `rgb(${7+121*l} ${17+148*l} ${35+150*l})`;
      panels.push({points, color, depth:points[0].z+points[2].z});
    }
  }
  panels.sort((a,b) => a.depth-b.depth);
  for (const panel of panels) path(ctx, panel.points, "#b5e2f97a", .62, panel.color);
  path(ctx, [...rim, rim[0]], "#583824", 4);
  path(ctx, [...rim, rim[0]], "#ffd798", 2);
  for (let i=0; i<count; i+=4) {
    path(ctx, rows.map(row => row[i]), "#ffe2a880", 1);
  }
  const focus = axis(pivot+focal);
  for (let i=0; i<count; i+=12) {
    beam(ctx, rim[i], focus, 2.7, "#ffdfa2");
    glow(ctx, rim[i], 8, "#ffcd7f");
  }
  beam(ctx, axis(pivot+focal-12), focus, 12, "#e4cfaa");
  glow(ctx, focus, 35 + 5*sin(t*3), "#ffbf61");
  glow(ctx, focus, 12, "#fff4c8");

  // Expanding caps of outgoing spherical waves centred on the feed.
  for (let i=0; i<4; i++) {
    const phase = (i/4 + t*.31 + .06) % 1;
    const distance = 12 + phase * 105;
    const points = [];
    for (let k=-15; k<=15; k++) {
      const a = k*.041;
      const d = distance * sin(a);
      points.push(local(d*.72, d*.694, pivot + focal + distance*cos(a)));
    }
    ctx.globalAlpha = sin(phase*PI);
    path(ctx, points, "#f6bc6d33", 5);
    path(ctx, points, "#ffdea5", 1.6);
  }
  ctx.globalAlpha = 1;
}

export function mountTelescope(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false, frame = 0, elapsed = 0, last = 0;

  function tick(now: number) {
    if (!last || now-last >= 1000/30 - 1) {
      if (last) elapsed += Math.min(100, now-last);
      last = now;
      draw(ctx, elapsed/1000);
    }
    frame = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame);
    last = 0;
    if (!visible || document.hidden) return;
    const width = Math.min(1180, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2)));
    if (canvas.width !== width) {
      canvas.width = width;
      canvas.height = Math.round(width * .84);
      ctx.setTransform(width/500, 0, 0, width/500, 0, 0);
    }
    if (reduced.matches) draw(ctx, 0);
    else frame = requestAnimationFrame(tick);
  }
  const resize = new ResizeObserver(update);
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  });
  resize.observe(canvas);
  view.observe(canvas);
  reduced.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    view.disconnect();
    reduced.removeEventListener("change", update);
    document.removeEventListener("visibilitychange", update);
  };
}
