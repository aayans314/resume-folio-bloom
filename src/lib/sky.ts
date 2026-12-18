const { PI } = Math;

// A seeded sky keeps stellar positions stable across screen rotations.
export function sky(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const scale = Math.min(devicePixelRatio, 2, 2400 / canvas.clientWidth);
  const w = (canvas.width = canvas.clientWidth * scale);
  const h = (canvas.height = canvas.clientHeight * scale);
  let seed = 112;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < (w * h) / 490; i++) {
    const x = random() * w,
      y = random() * h,
      size = random() ** 10;
    const r = (0.22 + size * 0.83) * scale;
    const color = random() > 0.55 ? "192,215,255" : "255,235,215";
    ctx.fillStyle = "rgba(" + color + "," + (0.16 + random() * 0.62) + ")";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, PI * 2);
    ctx.fill();
    if (size > 0.9) {
      const glint = ctx.createRadialGradient(x, y, 0, x, y, 8 * r);
      glint.addColorStop(0, "rgba(" + color + ",.38)");
      glint.addColorStop(1, "rgba(" + color + ",0)");
      ctx.fillStyle = glint;
      ctx.fillRect(x - 8 * r, y - 8 * r, r * 16, r * 16);
      if (random() > 0.81) {
        ctx.fillRect(x - 0.4 * scale, y - 6 * r, 0.8 * scale, 12 * r);
        ctx.fillRect(x - 5 * r, y - 0.4 * scale, 10 * r, 0.8 * scale);
      }
    }
  }
}
