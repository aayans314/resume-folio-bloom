import { useEffect, useRef, useState } from "react";
import { createMatter } from "./matterArt";
import { focusDepth, scrollPosition, scrollStop } from "./matterZoom";
import "./matter.css";

const levels = [
  {
    scale: "Atom",
    diagram: "Electron cloud",
    field: "Applications",
    copy: "I build web and mobile apps, from study-seat maps to campus skill exchanges.",
    tools: ["TypeScript", "React", "React Native", "Next.js", "Dart", "Flutter"],
  },
  {
    scale: "Nucleus",
    diagram: "Protons and neutrons",
    field: "Systems & data",
    copy: "I build APIs, manage databases and run services on a Linux VPS.",
    tools: ["C", "Java", "FastAPI", "SQL", "PostgreSQL", "Redis", "Docker", "Git"],
  },
  {
    scale: "Nucleon",
    diagram: "Proton · valence quarks",
    field: "Machine learning",
    copy: "I experiment with neural networks to learn how they recognize patterns and where they make mistakes.",
    tools: ["Python", "PyTorch", "TensorFlow", "Keras", "Transformers", "pandas"],
  },
  {
    scale: "Quarks",
    diagram: "Up quark · schematic",
    field: "Hardware",
    copy: "I’ve programmed radar sensors and implemented a processor on an FPGA.",
    tools: ["VHDL", "Quartus", "GHDL", "GTKWave", "ESP32", "Arduino", "LTspice"],
  },
  {
    scale: "Strings",
    diagram: "String · hypothetical",
    field: "Physics & math",
    copy: "I use simulations to compare predictions with measurements.",
    tools: ["Ray tracing", "Optics", "NumPy", "Probability", "Monte Carlo", "Vector calculus"],
  },
  {
    scale: "Beyond",
    diagram: "Open questions",
    field: "What’s deeper?",
    copy: "I don’t know. That’s what keeps me learning.",
    tools: [],
  },
];

const lastLevel = levels.length - 1;

export default function Skills() {
  const [active, setActive] = useState(0);
  const track = useRef<HTMLElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const jump = useRef<(i: number) => void>();
  const level = levels[active];

  useEffect(() => {
    const root = track.current;
    const pane = sticky.current;
    let artwork: ReturnType<typeof createMatter>;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      last = 0,
      time = 0,
      lastDraw = -100,
      lastDrawTime = 0,
      current = 0,
      goal = 0,
      position = 0;
    let pending = true,
      remeasure = true;
    const distance = () => Math.max(1, root.offsetHeight - pane.offsetHeight);
    function draw(now: number) {
      frame = 0;
      if (pending) {
        // Read visibility and depth from the same frame. A resize or motion
        // preference change can move the entire track across the viewport.
        const bounds = root.getBoundingClientRect();
        if (bounds.bottom < -100 || bounds.top > innerHeight + 100) {
          last = 0;
          remeasure = true;
          return;
        }
        const scroll = -bounds.top,
          span = distance();
        goal = scrollPosition(scroll / span);
        // After a large jump past the sticky range, leave the correct end
        // frame in view instead of replaying a missed journey offscreen.
        if (scroll < -pane.clientHeight * 0.5 || scroll > span + pane.clientHeight * 0.5) position = goal;
        pending = false;
      }
      const dt = last ? Math.min(55, now - last) : 16;
      last = now;
      if (remeasure) {
        artwork ??= createMatter(canvas.current);
        position = goal;
        artwork?.resize();
        lastDraw = -100;
        remeasure = false;
      }
      // Smooth the scroll position before applying the easing at each stop.
      // Keep the native scrollbar and user control, including in reverse.
      const delta = goal - position;
      if (reduced.matches || Math.abs(delta) < 0.00008) position = goal;
      else position += Math.sign(delta) * Math.min(dt * 0.004, Math.abs(delta) * (1 - Math.exp(-dt / 84)));
      const depth = reduced.matches ? Math.round(goal) : focusDepth(position);
      const level = Math.round(depth);
      if (current !== level) {
        current = level;
        setActive(level);
      }
      if (!reduced.matches) time += dt * 0.001;
      // Lower idle frame rate while the camera rests.
      if (
        position !== goal ||
        Math.abs(lastDraw - depth) > 0.00001 ||
        now - lastDrawTime >= 40 ||
        reduced.matches
      ) {
        lastDraw = depth;
        lastDrawTime = now;
        artwork?.paint(depth, reduced.matches ? 0 : time);
        pane.style.setProperty("--scale-progress", (100 * depth) / lastLevel + "%");
      }
      if (!reduced.matches) frame = requestAnimationFrame(draw);
    }
    function schedule() {
      pending = true;
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function resize() {
      remeasure = true;
      schedule();
    }
    const size = new ResizeObserver(resize);
    size.observe(pane);
    size.observe(root);
    size.observe(canvas.current);
    window.addEventListener("scroll", schedule, { passive: true });
    reduced.addEventListener("change", resize);
    jump.current = (i) => {
      const top = root.getBoundingClientRect().top + scrollY + distance() * scrollStop(i);
      window.scrollTo({ top, behavior: reduced.matches ? "instant" : "smooth" });
    };
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      window.removeEventListener("scroll", schedule);
      reduced.removeEventListener("change", resize);
    };
  }, []);

  return (
    <section id="skills" ref={track} className="matter-track" aria-labelledby="matter-heading">
      <div ref={sticky} className="matter-sticky chapter">
        <div className="matter-inner">
          <div className="matter-intro">
            <div className="eyebrow">03 / Skills</div>
            <h2 id="matter-heading">
              A closer <em>look</em>
            </h2>
          </div>
          <figure className="matter-figure">
            <div className="matter-art" aria-hidden="true">
              <canvas ref={canvas} width="800" height="800" />
            </div>
            <figcaption>
              Fig. 0{active + 1} &nbsp; / &nbsp; {level.diagram}
            </figcaption>
          </figure>
          <div className="matter-copy" id="matter-description" aria-live="polite" aria-atomic="true">
            <div key={level.field} className="matter-level">
              <h3>{level.field}</h3>
              <p>{level.copy}</p>
              {level.tools.length > 0 && (
                <ul aria-label={level.field + " skills"}>
                  {level.tools.map((tool) => (
                    <li key={tool}>{tool}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <div className="matter-scale" role="group" aria-label="Choose a scale">
            {levels.map(({ scale }, i) => (
              <button
                key={scale}
                type="button"
                aria-controls="matter-description"
                aria-pressed={active === i}
                onClick={() => jump.current?.(i)}
              >
                {scale}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
