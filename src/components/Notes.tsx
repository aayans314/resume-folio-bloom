import { useEffect, useRef } from "react";
import { wanderingThought } from "./thought";

const files = import.meta.glob("../notes/????-??-??-*.md", { query: "?raw", import: "default", eager: true });
const notes = Object.keys(files)
  .sort()
  .reverse()
  .map((file) => {
    const [title, ...lines] = String(files[file]).trim().split(/\r?\n/);
    return {
      date: file.split("/").pop().slice(0, 10),
      title: title.replace(/^#\s+/, ""),
      paragraphs: lines
        .join("\n")
        .trim()
        .split(/\n\s*\n/),
    };
  });

function Sketch() {
  const sketch = useRef<SVGSVGElement>(null);
  const dot = useRef<SVGGElement>(null);
  const trace = useRef<SVGPathElement>(null);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const orbit = wanderingThought();
    const trail = [orbit.point()];
    let visible = false,
      frame = 0,
      last = 0;
    const step = 1000 / 24;
    function animate(now: number) {
      frame = requestAnimationFrame(animate);
      if (!last) last = now;
      if (now - last < step) return;
      last = Math.max(last, now - 3 * step);
      while (now - last >= step) {
        last += step;
        trail.push(orbit.step());
        if (trail.length > 56) trail.shift();
      }
      const p = trail[trail.length - 1];
      dot.current.setAttribute("transform", "translate(" + p.x + " " + p.y + ")");
      trace.current.setAttribute(
        "d",
        "M" + trail.map((p) => p.x.toFixed(1) + " " + p.y.toFixed(1)).join("L"),
      );
    }
    function update() {
      cancelAnimationFrame(frame);
      last = 0;
      if (motion.matches) {
        dot.current.setAttribute("transform", "translate(281 72)");
        trace.current.removeAttribute("d");
      } else if (visible) frame = requestAnimationFrame(animate);
    }
    const observer = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      update();
    });
    observer.observe(sketch.current);
    motion.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      motion.removeEventListener("change", update);
    };
  }, []);
  return (
    <svg
      ref={sketch}
      viewBox="0 0 390 208"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
    >
      <defs>
        <filter id="pencil">
          <feTurbulence type="fractalNoise" baseFrequency=".067" numOctaves="4" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" />
        </filter>
      </defs>
      <g filter="url(#pencil)">
        <ellipse cx="186" cy="113" rx="109" ry="25" transform="rotate(-21 186 113)" />
        <ellipse cx="186" cy="113" rx="106" ry="24" transform="rotate(-22 186 113)" opacity=".56" />
        <circle cx="186" cy="113" r="48" />
        {Array.from({ length: 14 }, (_, i) => (
          <path key={i} d={"M" + (151 + i * 1.36) + " " + (81 + i * 3) + "q5 40 49 40"} opacity=".5" />
        ))}
        <path d="M337 31Q279 20 285 59l5 -10m-5 10-6-8M90 116Q50 110 30 154M50 98l21 4m-11-24 16 12m5-23 6 16" />
      </g>
      <path
        ref={trace}
        stroke="#83472f"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity=".76"
      />
      <g ref={dot} transform="translate(281 72)" stroke="#773c2a">
        <circle r="5" fill="#8a4730" />
        <ellipse rx="8.3" ry="7.6" opacity=".63" transform="rotate(-31)" />
        <path d="M-11 -3l-7 -3m10 -4-4 -6m11 5 1 -7" opacity=".74" />
      </g>
      <text x="282" y="20" fill="currentColor" stroke="none" fontSize="23">
        a thought
      </text>
      <text x="10" y="178" fill="currentColor" stroke="none" fontSize="24">
        in orbit...
      </text>
    </svg>
  );
}

export default function Notes() {
  return (
    <section className="chapter notebook" id="notes">
      <div className="paper">
        <div className="eyebrow">04 / Notebook</div>
        <h2>Field notes</h2>
        {notes.length === 0 && <p>No entries yet.</p>}
        <Sketch />
        {notes.map(({ date, title, paragraphs }) => (
          <details key={date + title}>
            <summary>
              {title} · {date}
            </summary>
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </details>
        ))}
      </div>
    </section>
  );
}
