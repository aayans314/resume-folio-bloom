import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import earth from "../../assets/earth.jpg";
import { camera, cities, globeSurface, project, type View } from "@/lib/globe";
import "./globe.css";

export type GlobeHandle = { render: (stop: number, recenter?: boolean) => void };
type GlobeProps = { active: boolean; onSelect: (index: number) => void };
type Point = { x: number; y: number };
type Marker = Point & { z: number; i: number };
type Label = Point & { width: number };

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

// Leader labels move in screen space. The lights remain at the actual
// locations, even where Hanover and Waterville almost coincide.
function place(city: Marker, size: number, placed: Label[], pins: Marker[]): Label {
  const radius = size / 2;
  const width = (size < 340 ? 6.1 : 7.6) * cities[city.i].name.length + 10;
  const gap = clamp(size * 0.085, 26, 43);
  const down = city.i === 4 || city.i === 0 ? 1 : -1;
  const right = city.i === 4 || city.i === 3 ? -1 : 1;
  let best: Label,
    score = Infinity;
  for (const delta of [1, -1, 2, -2, 0]) {
    const y = clamp(city.y + down * gap * delta, 22, size - 22);
    const edge = Math.sqrt(radius * radius - (y - radius) ** 2);
    const reach = Math.max(0, edge - width / 2 - 3);
    for (const side of [0.8, -0.8, 1.8, -1.8]) {
      const x = clamp(city.x + right * gap * side, radius - reach, radius + reach);
      let penalty = Math.hypot(x - city.x, y - city.y) / size;
      if (delta <= 0) penalty += 0.2;
      if (side < 0) penalty += 0.1;
      for (const p of placed) {
        if (Math.abs(p.y - y) < 29 && Math.abs(p.x - x) < (p.width + width) / 2 + 3) penalty += 5;
      }
      for (const p of pins) {
        if (Math.abs(p.y - y) < 19 && Math.abs(p.x - x) < width / 2 + 7) penalty += 1;
      }
      if (penalty < score) {
        score = penalty;
        best = { x, y, width };
      }
    }
  }
  return best;
}

const Globe = forwardRef<GlobeHandle, GlobeProps>(function Globe({ active, onSelect }, ref) {
  const root = useRef<HTMLDivElement>(null);
  const map = useRef<HTMLDivElement>(null);
  const surface = useRef<ReturnType<typeof globeSurface>>();
  const buttons = useRef<HTMLButtonElement[]>([]);
  const diameter = useRef(0);
  const stop = useRef(0);
  const angle = useRef<View>(camera(0));
  const drag = useRef<{ id: number; start: Point; initial: View; size: number; moved: boolean }>();
  const [pinned, pin] = useState<number | null>(null);

  function paint(view: View) {
    angle.current = view;
    surface.current?.draw(view);
    const size = diameter.current;
    if (!size) return;
    const marks = cities.map((city, i) => {
      const p = project(city, view);
      return { i, z: p.z, x: ((p.x + 1) * size) / 2, y: ((p.y + 1) * size) / 2 };
    });
    const visible = marks.filter((p) => p.z > 0.18);
    const selected = Math.round(stop.current);
    const placed: Label[] = [];
    for (const p of marks) {
      const el = buttons.current[p.i];
      el.hidden = p.z <= 0.18;
      if (el.hidden) continue;
      el.setAttribute("aria-pressed", String(p.i === selected));
      el.style.opacity = String(Math.min(1, (p.z - 0.18) * 6));
      el.style.transform = "translate(" + p.x + "px," + p.y + "px)";
      const label = place(p, size, placed, visible);
      placed.push(label);
      const dx = label.x - p.x,
        dy = label.y - p.y;
      el.style.setProperty("--dx", dx + "px");
      el.style.setProperty("--dy", dy + "px");
      el.style.setProperty("--length", Math.hypot(dx, dy) + "px");
      el.style.setProperty("--bearing", Math.atan2(dy, dx) + "rad");
      el.classList.toggle("globe-date-top", dy < 0 && label.y > 44);
      // Enlarge the near-coincident New England targets away from one
      // another so each pin remains selectable by its own coordinates.
      if (p.i === 2 || p.i === 4) {
        const other = marks[p.i === 2 ? 4 : 2];
        const distance = Math.hypot(p.x - other.x, p.y - other.y);
        const shift = Math.max(0, 14 / Math.max(distance, 0.01) - 0.5);
        el.style.setProperty("--hit-x", shift * (p.x - other.x) + "px");
        el.style.setProperty("--hit-y", shift * (p.y - other.y) + "px");
      }
    }
  }

  useImperativeHandle(
    ref,
    () => ({
      render(next, recenter) {
        next = clamp(next, 0, cities.length - 1);
        if (next === stop.current && !recenter) return;
        stop.current = next;
        drag.current = undefined;
        paint(camera(next));
      },
    }),
    [],
  );

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      surface.current = globeSurface(map.current, img);
      surface.current.draw(angle.current);
    };
    img.src = earth;
    const observer = new ResizeObserver(([entry]) => {
      diameter.current = entry.contentRect.width;
      paint(angle.current);
    });
    observer.observe(root.current);
    return () => {
      observer.disconnect();
      img.onload = null;
      surface.current?.dispose();
      surface.current = undefined;
    };
  }, []);

  return (
    <div
      ref={root}
      className="globe"
      role="group"
      tabIndex={active ? 0 : -1}
      aria-hidden={!active}
      aria-label="Earth. Drag or use the arrow keys to rotate. Escape restores the current stop."
      data-active={active}
      onKeyDown={(e) => {
        if (e.key === "Escape" || e.key === "Home") {
          pin(null);
          paint(camera(stop.current));
          e.preventDefault();
          return;
        }
        if (e.target !== root.current || !e.key.startsWith("Arrow")) return;
        e.preventDefault();
        const { lon, lat } = angle.current;
        paint({
          lon: lon + (e.key === "ArrowRight" ? 12 : e.key === "ArrowLeft" ? -12 : 0),
          lat: clamp(lat + (e.key === "ArrowUp" ? 10 : e.key === "ArrowDown" ? -10 : 0), -89, 89),
        });
      }}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        pin(null);
        drag.current = {
          id: e.pointerId,
          start: { x: e.clientX, y: e.clientY },
          initial: angle.current,
          size: root.current.getBoundingClientRect().width,
          moved: false,
        };
      }}
      onPointerMove={(e) => {
        const action = drag.current;
        if (!action || e.pointerId !== action.id || !e.buttons) return;
        const dx = e.clientX - action.start.x;
        const dy = e.pointerType === "touch" ? 0 : e.clientY - action.start.y;
        if (!action.moved) {
          if (Math.hypot(dx, dy) < 5) return;
          action.moved = true;
          root.current.setPointerCapture(e.pointerId);
        }
        paint({
          lon: action.initial.lon - (dx * 150) / action.size,
          lat: clamp(action.initial.lat + (dy * 135) / action.size, -89, 89),
        });
      }}
      onPointerCancel={() => {
        drag.current = undefined;
      }}
      onPointerUp={() => {
        drag.current = undefined;
      }}
    >
      <div className="globe-surface" ref={map} aria-hidden="true" />
      {cities.map(({ name, date }, i) => (
        <button
          type="button"
          key={name}
          ref={(el) => {
            buttons.current[i] = el;
          }}
          aria-label={"Visit " + name + ", " + date}
          className="globe-pin"
          disabled={!active}
          data-pinned={pinned === i}
          onBlur={() => pin(null)}
          onClick={() => {
            pin(i);

            onSelect(i);
          }}
        >
          <span className="globe-light" />
          <span className="globe-place">
            {name}
            <span>{date}</span>
          </span>
        </button>
      ))}
    </div>
  );
});

export default Globe;
