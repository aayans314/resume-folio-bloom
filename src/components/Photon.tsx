import { useEffect, useRef, type MutableRefObject } from "react";
import { clamp, mix, ramp } from "@/lib/flight";

export type Beacon = { x: number; y: number; angle: number; free: number; reduced: boolean };

export default function Photon({
  target,
  tick,
}: {
  target: MutableRefObject<Beacon>;
  tick: MutableRefObject<(time: number) => void>;
}) {
  const body = useRef<HTMLDivElement>(null);
  const packet = useRef<SVGPathElement>(null);

  useEffect(() => {
    const el = body.current;
    let lastReduced: Beacon;
    let x = 0,
      y = 0,
      angle = 0,
      offsetX = 0,
      offsetY = 0;
    let last = 0,
      frame = 0,
      hover = false,
      pressed = false,
      spread = 1;
    let phase = Math.random() * Math.PI * 2;
    let direction = 1;
    const seed = Math.random() * 100;
    let pointer: { x: number; y: number } | undefined;
    const near = (px: number, py: number) => Math.hypot(x - px, y - py) < 29;
    function move(e: PointerEvent) {
      if (e.pointerType === "touch") return;
      pointer = { x: e.clientX, y: e.clientY };
      hover = Math.hypot(x - e.clientX, y - e.clientY) < (hover ? 46 : 29);
    }
    function down(e: PointerEvent) {
      if (e.pointerType === "touch") pressed = near(e.clientX, e.clientY);
    }
    function up() {
      pressed = false;
    }
    function leave() {
      pointer = undefined;
      hover = false;
      pressed = false;
    }

    function paint(time: number) {
      tick.current?.(time);
      const t = target.current;
      frame = requestAnimationFrame(paint);
      if (t.reduced && t === lastReduced && !pressed && !hover && spread === 1) return;
      lastReduced = t;
      const dt = last ? Math.min(time - last, 64) : 64;
      last = time;
      const ease = 1 - Math.exp(-dt / 85);
      const free = t.free;
      const small = innerWidth < 760;
      const gutter = small ? 17 : Math.min(innerWidth * 0.035, 52);
      const seconds = time / 1000 + seed;
      const parkedX = innerWidth - gutter - (t.reduced ? 0 : 5 * Math.sin(seconds * 0.7));
      const parkedY = innerHeight * (0.57 + (t.reduced ? 0 : 0.17 * Math.sin(scrollY / 510)));
      let fx = parkedX,
        fy = parkedY;
      const gap = pointer ? Math.hypot(x - pointer.x, y - pointer.y) : Infinity;
      if (gap > 46) hover = false;
      const held = hover || pressed;
      if (pointer && !t.reduced && !held && free > 0) {
        // Drift in viewport coordinates. Scroll position never drives the
        // pointer offset or heading. Slow down as the pointer approaches.
        const radius = Math.min(
          180 + 19 * Math.sin(0.67 * seconds) + 9 * Math.cos(1.13 * seconds),
          0.39 * innerWidth,
          0.39 * innerHeight,
        );
        const step =
          dt *
          0.001 *
          direction *
          (0.207 + 0.095 * Math.cos(0.54 * seconds) + 0.052 * Math.sin(0.97 * seconds));
        const room = (a: number) =>
          Math.min(
            pointer.x + radius * Math.cos(a),
            innerWidth - pointer.x - radius * Math.cos(a),
            pointer.y + radius * Math.sin(a),
            innerHeight - pointer.y - radius * Math.sin(a),
          );
        if (room(phase + step) < 30 && room(phase + step) < room(phase)) direction *= -1;
        phase += Math.abs(step) * direction;
        if (room(phase) < 0) phase = Math.atan2(innerHeight / 2 - pointer.y, innerWidth / 2 - pointer.x);
        fx = Math.max(24, Math.min(innerWidth - 24, pointer.x + radius * Math.cos(phase)));
        fy = Math.max(24, Math.min(innerHeight - 24, pointer.y + radius * Math.sin(phase)));
      } else if (held) {
        fx = x;
        fy = y;
      }
      // Keep the photon close to the geodesic. Only a small attraction
      // acts during the flight. After Earth the pointer takes over.
      const drift =
        pointer && !hover && !t.reduced
          ? Math.min(10, Math.hypot(pointer.x - t.x, pointer.y - t.y) * 0.045)
          : 0;
      const towards = pointer ? Math.atan2(pointer.y - t.y, pointer.x - t.x) : 0;
      const follow = 1 - Math.exp(-dt / (pointer ? mix(1100, 315, ramp(gap, 40, 145)) : 360));
      const weight = mix(1, follow, free);
      offsetX = mix(offsetX, drift * Math.cos(towards), ease);
      offsetY = mix(offsetY, drift * Math.sin(towards), ease);
      const tx = mix(t.x + offsetX, fx, free),
        ty = mix(t.y + offsetY, fy, free);
      if (free > 0.5) {
        if (!held && Math.hypot(tx - x, ty - y) > 5) {
          const diff = Math.atan2(ty - y, tx - x) - angle;
          // A sinusoid has two equivalent axes. Take the smaller turn.
          const turn = Math.atan2(Math.sin(2 * diff), Math.cos(2 * diff)) / 2;
          angle += Math.sign(turn) * Math.min(dt * 0.0018, Math.abs(turn) * ease);
        }
      } else {
        angle += Math.atan2(Math.sin(t.angle - angle), Math.cos(t.angle - angle)) * clamp(2 * ease);
      }
      x = mix(x, tx, weight);
      y = mix(y, ty, weight);
      if (t.reduced) {
        x = tx;
        y = ty;
      }
      spread = t.reduced ? Number(!held) : clamp(spread + (held ? -dt / 460 : dt / 540));
      const diameter = ramp(spread, 0, 1);
      const size = 0.75 * mix(small ? 0.74 : 1, small ? 0.48 : 0.61, free);
      el.style.transform =
        "translate3d(" + x + "px," + y + "px,0) rotate(" + angle + "rad) scale(" + size + ")";
      el.style.opacity = String(1 - free * 0.2);
      const wavePhase = t.reduced ? 0 : time * 0.005;
      let d = "";
      for (let i = -48; i <= 48; i += 2) {
        const amp = 12 * Math.exp((-i * i) / 570) * diameter;
        const v = amp * Math.sin(i * 0.38 - wavePhase);
        d += (i === -48 ? "M" : "L") + (i * diameter).toFixed(1) + " " + v.toFixed(1);
      }
      packet.current.setAttribute("d", d);
      packet.current.style.opacity = String(ramp(diameter, 0.04, 0.6));
      el.classList.toggle("collapsed", held);
    }
    frame = requestAnimationFrame(paint);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    document.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      document.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
    };
  }, [target, tick]);
  return (
    <div className="photon" ref={body} aria-hidden="true">
      <svg viewBox="-50 -20 100 40">
        <path ref={packet} fill="none" stroke="currentColor" strokeWidth="1.7" />
      </svg>
      <i />
    </div>
  );
}
