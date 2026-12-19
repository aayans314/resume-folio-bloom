import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { projectOrbit, shadeBody, traceOrbits } from "./orbits";
import "./orbits.css";

const stops = [
  {
    name: "Colby",
    color: "#ffca89",
    location: "Waterville, ME",
    title: "Colby College",
    role: "CS & mathematics teaching assistant",
    period: "Feb 2025 – May 2026",
    text: "I mentored 30+ students weekly in probability, combinatorics, number theory and algorithms.",
    extra:
      "I helped rebuild Colby Hackers to 115+ members as co-president and led a quadruped robot build at Colby Robotics.",
    campus:
      "I also troubleshot hardware and networks at Colby ITS and supported 95 residents as a community advisor.",
  },
  {
    name: "Dartmouth",
    color: "#82deea",
    location: "Hanover, NH",
    title: "Dartmouth College",
    role: "CS 10 section leader",
    period: "Fall 2026",
    text: "I led sections for Data Structures and Algorithms at Dartmouth.",
    extra:
      "I led SeatNav’s software and firmware development. Six radar sensors tracked open seats in Feldberg Library.",
  },
  {
    name: "Heidelberg",
    color: "#c1a7ff",
    location: "Heidelberg, Germany",
    title: "Heidelberg University",
    role: "Research intern · IMSEAM",
    period: "Jun – Aug 2026",
    text: "I spent ten weeks in the Fischer Group through the Max Planck School Matter to Life program. The group is also part of the Max Planck Institute for Medical Research.",
    extra:
      "I simulated how a neural network could use light to recognize handwritten digits, built a touchscreen input and prepared optical masks for fabrication. On 10,000 test images, the simulation came within 0.42 percentage points of the digital network’s accuracy.",
  },
  {
    name: "SureStart",
    color: "#a3d6aa",
    location: "Remote",
    title: "SureStart",
    role: "Machine learning trainee",
    period: "May – Jul 2025",
    text: "I trained and benchmarked convolutional networks, recurrent networks and transformers on more than 50,000 image and text samples.",
    extra:
      "Our team prototyped AvayLable, a campus skill exchange. I helped move the mobile client from Flutter to React Native.",
  },
  {
    name: "CodePath",
    color: "#ffa8a0",
    location: "Remote",
    title: "CodePath",
    role: "AI 201 · Applications of AI Engineering",
    period: "Summer 2026",
    text: "I built a guide to Colby that cites its sources and fine-tuned a classifier to sort football analysis from hot takes.",
    extra:
      "I also submitted a fix to PathReview. Its health endpoint always returned zero safety events, so I connected it to the Redis monitor and added a regression test.",
  },
];

const paths = traceOrbits().map(projectOrbit);
const frames = paths[0].length;
const stars = Array.from({ length: 243 }, (_, i) => (
  <circle
    key={i}
    cx={(i * 137) % 1000}
    cy={((i + 1) * (i + 53) * 107) % 701}
    r={i % 11 ? 0.84 : 1.6}
    fill="#cee2f8"
    opacity={i % 11 ? 0.38 : 0.58}
  />
));
const orbitStyle = (i: number) => ({ "--body": stops[i].color }) as CSSProperties;
const motion = "(prefers-reduced-motion: reduce)";

type Position = { x: number; y: number; scale: number };

// Fit the five captions around the projected discs. Retaining the previous
// side when possible keeps labels from flipping at near passes.
function labelBodies(positions: Position[], buttons: HTMLButtonElement[], w: number, h: number) {
  const font = Math.min(13, Math.max(10.5, 0.021 * w));
  const discs = positions.map(({ x, y, scale }, i) => ({
    x: (x * w) / 1000,
    y: (y * h) / 700,
    r: scale * (i < 3 ? Math.max(12, 0.045 * w) : Math.max(5, 0.016 * w)),
  }));
  const placed: { x: number; y: number; half: number }[] = [];
  discs.forEach(({ x, y, r }, i) => {
    const button = buttons[i];
    const half = font * 0.31 * stops[i].name.length;
    const tx = Math.max(half, Math.min(x, w - half));
    const preferred = Number(button.dataset.side) || (i < 3 || y > h / 2 ? 1 : -1);
    let bestY = 0,
      bestScore = Infinity;
    for (const side of [preferred, -preferred, 1.7, -1.7]) {
      const ty = y + side * (r + 16);
      let score = ty < 6 || ty > h - 6 ? 4 : 0;
      for (const other of placed) {
        if (Math.abs(other.x - tx) < half + other.half + 3 && Math.abs(other.y - ty) < font + 4) score += 3;
      }
      for (const other of discs) {
        if (Math.abs(other.x - tx) < half + other.r && Math.abs(other.y - ty) < other.r + 9) score += 2;
      }
      if (score < bestScore) {
        bestScore = score;
        bestY = ty;
      }
      if (!score) break;
    }
    placed.push({ x: tx, y: bestY, half });
    button.dataset.side = String(Math.sign(bestY - y));
    button.style.setProperty("--label-x", tx - x + "px");
    button.style.setProperty("--label-y", bestY - y + "px");
  });
}

function OrbitPlot({ active, select }: { active: number; select: (i: number) => void }) {
  const plot = useRef<HTMLDivElement>(null);
  const id = useId();
  const markers = useRef<HTMLButtonElement[]>([]);
  const worlds = useRef<HTMLCanvasElement[]>([]);
  const trails = useRef<SVGPolylineElement[]>([]);
  const fades = useRef<SVGLinearGradientElement[]>([]);
  const time = useRef(0);
  const [running, setRunning] = useState(() => !window.matchMedia(motion).matches);
  const [restart, setRestart] = useState(0);

  useEffect(() => {
    worlds.current.forEach((canvas, i) => shadeBody(canvas, stops[i].color, i));
    const preference = window.matchMedia(motion);
    const update = () => setRunning(!preference.matches);
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    let frame = 0;
    let last = 0;
    let width = plot.current.clientWidth,
      height = plot.current.clientHeight;

    function render() {
      const cursor = ((time.current % 42000) / 42000) * frames;
      const index = Math.floor(cursor);
      const t = cursor - index;
      const positions = paths.map((path, i) => {
        const a = path[index];
        const b = path[(index + 1) % frames];
        const x = a.x + t * (b.x - a.x);
        const y = a.y + t * (b.y - a.y);
        const button = markers.current[i];
        button.style.left = x / 10 + "%";
        button.style.top = y / 7 + "%";
        const depth = a.scale + t * (b.scale - a.scale);
        button.style.setProperty("--depth", depth.toFixed(4));
        button.style.zIndex = String(Math.round(depth * 100));
        const end = path[(index + frames - 72) % frames];
        const fade = fades.current[i];
        fade.setAttribute("x1", String(x));
        fade.setAttribute("y1", String(y));
        fade.setAttribute("x2", String(end.x));
        fade.setAttribute("y2", String(end.y));
        const trail = [x + "," + y];
        for (let j = 0; j <= 72; j += 2) {
          const p = path[(index + frames - j) % frames];
          trail.push(p.x + "," + p.y);
        }
        trails.current[i].setAttribute("points", trail.join(" "));
        return { x, y, scale: depth };
      });
      labelBodies(positions, markers.current, width, height);
    }
    function tick(now: number) {
      if (last) time.current += Math.min(64, now - last);
      last = now;
      render();
      frame = requestAnimationFrame(tick);
    }
    render();
    const resize = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width;
      height = entry.contentRect.height;
      render();
    });
    resize.observe(plot.current);
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    if (running) observer.observe(plot.current);
    return () => {
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [running, restart]);

  return (
    <figure className="orbit-figure">
      <div className="orbit-plot" ref={plot}>
        <svg viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id={id + "rim"} x1="0%" y1="0%" x2="90%" y2="30%">
              <stop stopColor="#a2bfff" stopOpacity=".18" />
              <stop offset="1" stopColor="#dfebff" stopOpacity=".52" />
            </linearGradient>
            {stops.map(({ name, color }, i) => (
              <linearGradient
                key={name}
                id={id + i}
                ref={(el) => {
                  fades.current[i] = el;
                }}
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor={color} />
                <stop offset="1" stopColor={color} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          {stars}
          {[0, 3].map((i) => (
            <polyline
              key={i}
              fill="none"
              stroke={"url(#" + id + "rim)"}
              strokeWidth={i ? 1.8 : 1.4}
              strokeDasharray={i ? "2 6" : undefined}
              points={paths[i]
                .slice(0, i ? frames : frames / 2 + 1)
                .map((p) => p.x + "," + p.y)
                .join(" ")}
            />
          ))}
          {stops.map(({ name }, i) => (
            <polyline
              key={name}
              ref={(el) => {
                trails.current[i] = el;
              }}
              stroke={"url(#" + id + i + ")"}
              opacity={i === active ? 1 : 0.8}
              fill="none"
              strokeWidth={i < 3 ? 4 : 2.5}
              strokeLinecap="round"
              style={{ filter: "drop-shadow(0 0 5px " + stops[i].color + ")" }}
            />
          ))}
        </svg>
        {stops.map(({ name }, i) => (
          <button
            key={name}
            type="button"
            ref={(el) => {
              markers.current[i] = el;
            }}
            className={"orbit-body" + (i > 2 ? " orbit-tracer" : "")}
            style={orbitStyle(i)}
            onClick={() => select(i)}
            aria-label={name}
            aria-pressed={active === i}
            aria-controls="orbit-story"
          >
            <i className="orbit-world" aria-hidden="true">
              <canvas
                width="144"
                height="144"
                ref={(el) => {
                  worlds.current[i] = el;
                }}
              />
            </i>
            <span>{name}</span>
          </button>
        ))}
      </div>
      <figcaption>
        <span>Three equal masses · Two massless tracers</span>
        <div className="orbit-actions">
          <button
            type="button"
            onClick={() => setRunning(!running)}
            aria-label={running ? "Pause orbits" : "Play orbits"}
          >
            {running ? <Pause size={15} /> : <Play size={15} />}
          </button>
          <button
            type="button"
            onClick={() => {
              time.current = 0;
              markers.current.forEach((el) => delete el.dataset.side);
              setRestart((r) => r + 1);
            }}
            aria-label="Reset orbits"
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </figcaption>
    </figure>
  );
}

export default function Experience() {
  const [active, select] = useState(0);
  return (
    <section id="experience" className="chapter orbit-section" aria-labelledby="orbit-title">
      <div className="eyebrow">02 / Experience</div>
      <h2 id="orbit-title">
        Where I’ve <em>worked</em>
      </h2>
      <div className="orbit-layout">
        <OrbitPlot active={active} select={select} />
        <div className="orbit-copy">
          <div className="orbit-list" role="group" aria-label="Select an experience">
            {stops.map(({ name }, i) => (
              <button
                key={name}
                type="button"
                onClick={() => select(i)}
                style={orbitStyle(i)}
                aria-pressed={i === active}
                aria-controls="orbit-story"
              >
                {name}
              </button>
            ))}
          </div>
          <div id="orbit-story" style={orbitStyle(active)} aria-live="polite" aria-atomic="true">
            {stops.map((stop, i) => (
              <div key={stop.name} aria-hidden={i !== active}>
                <div className="orbit-info">
                  {stop.period} &nbsp; / &nbsp; {stop.location}
                </div>
                <h3>{stop.title}</h3>
                <h4>{stop.role}</h4>
                <p>{stop.text}</p>
                <p>{stop.extra}</p>
                {stop.campus && <p>{stop.campus}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
