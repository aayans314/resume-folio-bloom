import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  Github,
  Linkedin,
  Mail,
  SlidersHorizontal,
  X,
} from "lucide-react";
import disk from "../../assets/disk.webp";
import { beats, cityTime, clamp, journeyEnd, lightPath, portraitAt, ramp, story } from "@/lib/flight";
import { cities } from "@/lib/globe";
import { orbitScene } from "@/lib/orbitScene";
import { personal } from "@/data/portfolio.json";
import Globe, { type GlobeHandle } from "./Globe";
import Photon, { type Beacon } from "./Photon";
import About from "./About";
import "./hero.css";
import "./story.css";

const minimumImpact = 5.7;
const figures = ["Gravitational lensing", "Photon trajectory"];
const places = [
  ["Nepal", "I’m from the Kathmandu Valley."],
  ["Japan", "I represented Nepal at the International Physics Olympiad."],
  ["Maine", "Colby College · Physics and computer science"],
  ["Germany", "I studied optical computing with Heidelberg University’s Fischer Group."],
  ["New Hampshire", "Dartmouth College · Computer engineering"],
];
const questions = [
  <>
    How does the world <em>really work?</em>
  </>,
  <>
    <span>
      What can we <em>compute?</em>
    </span>{" "}
    <span>
      What can we <em>know?</em>
    </span>
  </>,
  <>
    Can physics alone explain <em>everything?</em>
  </>,
  <>
    I learn by <em>building things.</em>
  </>,
];

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const globe = useRef<GlobeHandle>(null);
  const tick = useRef<(time: number) => void>();
  const beacon = useRef<Beacon>({ x: 0, y: 0, angle: 0, free: 0, reduced: false });
  const [{ chapter, beat }, setScene] = useState({ chapter: 0, beat: 0 });
  const [city, setCity] = useState(0);
  const [details, setDetails] = useState(false);
  const [b, setB] = useState(minimumImpact);
  const trigger = useRef<HTMLButtonElement>(null);
  const [initialPath] = useState(() => lightPath(minimumImpact));
  const orbit = useRef(initialPath);
  const expanded = useRef(false);
  const redraw = useRef<() => void>();

  useEffect(() => setDetails(false), [chapter]);
  useLayoutEffect(() => {
    expanded.current = details;
    redraw.current?.();
  }, [details]);

  useLayoutEffect(() => {
    const panel = scene.current;
    const rootEl = root.current;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const intro = panel.querySelector<HTMLElement>(".intro");
    const profileEl = panel.querySelector<HTMLElement>(".profile");
    let dirty = false,
      last = 0,
      height = 1,
      goal = 0,
      t = 0,
      lastStage = -1,
      lastBeat = -1,
      lastStop = -1,
      span = 1;
    function queue() {
      dirty = true;
    }
    const view = orbitScene(panel, queue);
    function paint(now: number) {
      view.advance(now, reduce.matches, dirty);
      if (!dirty) return;
      dirty = false;
      const elapsed = last ? Math.min(now - last, 60) : 16;
      last = now;
      const reduced = reduce.matches;
      t += (goal - t) * (1 - Math.exp(-elapsed / 86));
      // A large jump past the sticky scene should reveal the shared sky immediately.
      if (reduced || goal === 1 || Math.abs(goal - t) < 0.000025) t = goal;
      else queue();
      const { part, beat, stop, time, profile, opacity } = story(t, reduced);
      panel.style.setProperty("--sky-opacity", String(1 - ramp(profile, 0.12, 0.97)));
      const index = Math.round(stop);
      if (lastStage !== part || lastBeat !== beat) {
        lastStage = part;
        lastBeat = beat;
        setScene({ chapter: part, beat });
      }
      if (lastStop !== index) {
        lastStop = index;
        setCity(index);
      }
      const fade = opacity * (1 - ramp(profile, 0, 0.47));
      intro.style.setProperty("--fade", String(fade));
      if (intro.inert !== fade < 0.1) intro.inert = fade < 0.1;
      profileEl.style.setProperty("--reveal", String(ramp(profile, 0.44, 1)));
      if (profileEl.inert !== (part !== 3)) profileEl.inert = part !== 3;
      const point = view.draw(time, orbit.current, expanded.current, t === goal ? 0 : elapsed, profile);
      globe.current?.render(stop);
      beacon.current = {
        ...point,
        free: reduced ? Number(scrollY > span) : ramp(scrollY, span, span + height * 0.7),
        reduced,
      };
    }
    function scroll() {
      goal = clamp(scrollY / span);
      if (t === 1 && goal === 1 && beacon.current.free === 1 && scrollY >= span + height * 0.7) return;
      if (!dirty) last = 0;
      queue();
    }
    function resize() {
      height = panel.clientHeight;
      span = Math.max(1, rootEl.offsetHeight - height);
      view.resize();
      goal = t = clamp(scrollY / span);
      queue();
    }
    tick.current = paint;
    redraw.current = queue;
    resize();
    if (scrollY > 0 || location.hash) panel.classList.add("restored");
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", resize);
    reduce.addEventListener("change", resize);
    return () => {
      tick.current = undefined;
      view.dispose();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", resize);
      reduce.removeEventListener("change", resize);
    };
  }, []);

  function adjust(value: number) {
    setB(value);
    orbit.current = lightPath(value);
    redraw.current?.();
  }
  const travel = useCallback((t: number) => {
    const el = root.current;
    window.scrollTo({ top: el.offsetTop + (el.offsetHeight - scene.current.offsetHeight) * t });
  }, []);
  const visit = useCallback(
    (i: number) => {
      if (i === city) globe.current?.render(i, true);
      travel(cityTime(i) * journeyEnd);
    },
    [travel, city],
  );
  const cityInfo = cities[city];

  return (
    <>
      <section id="top" ref={root} aria-label="Introduction">
        <span className="bio-anchor" id="about" style={{ "--at": portraitAt } as React.CSSProperties}>
          <span id="education" />
        </span>
        <div
          className="sky"
          ref={scene}
          data-stage={chapter}
          data-beat={beat}
          onKeyDown={(e) => {
            if (e.key === "Escape" && details) {
              setDetails(false);
              trigger.current?.focus();
            }
          }}
        >
          <div className="sky-backdrop" aria-hidden="true">
            <canvas className="starfield" aria-hidden="true" />
            <div className="glints" aria-hidden="true">
              {Array.from({ length: 32 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    left: ((i * 61.803) % 100) + "%",
                    top: ((i * 33.79) % 100) + "%",
                    animationDelay: -(i % 11) * 0.5 + "s",
                  }}
                />
              ))}
            </div>
          </div>
          <canvas className="space-dust" aria-hidden="true" />
          <div className="spacetime" aria-hidden="true">
            <img src={disk} alt="" fetchPriority="high" />
            <canvas className="moving-disk" />
          </div>
          <canvas className="trajectory" aria-hidden="true" />
          <canvas className="ringed-world" width={360} height={360} aria-hidden="true" />
          <div className="shade" aria-hidden="true" />
          <div className="planet">
            <Globe ref={globe} active={chapter === 2} onSelect={visit} />
          </div>

          <div className="intro">
            <div hidden={chapter !== 0}>
              <p className="greeting">Hi, I’m</p>
              <h1>
                Aayan <em>Shah</em>
              </h1>
              <p className="lede">
                I study physics and computer science at <strong>Colby</strong> and computer engineering at{" "}
                <strong>Dartmouth</strong>.
              </p>
              <div className="hero-actions">
                <a className="primary" href="#projects">
                  Explore projects <ArrowDownRight size={19} />
                </a>
                <a href={personal.links.github} target="_blank" rel="noreferrer" aria-label="GitHub">
                  <Github />
                </a>
                <a href={personal.links.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                  <Linkedin />
                </a>
                <a href={"mailto:" + personal.email} aria-label="Email Aayan">
                  <Mail />
                </a>
              </div>
            </div>
            <div className="questions" hidden={chapter !== 1}>
              {beat === 1 && <p className="question-note">Driving Factors</p>}
              <h2>{questions[beat - 1]}</h2>
            </div>
            <div className="city" hidden={chapter !== 2}>
              <div aria-live="polite" aria-atomic="true">
                <p className="eyebrow">{cityInfo.date}</p>
                <h2>
                  {cityInfo.name},<br /> <em>{places[city][0]}</em>
                </h2>
                <p className="lede">{places[city][1]}</p>
              </div>
              <div className="stops" role="group" aria-label="Places">
                <button disabled={!city} aria-label="Previous city" onClick={() => visit(city - 1)}>
                  <ArrowLeft />
                </button>
                {cities.map(({ name, date }, i) => (
                  <button
                    key={name}
                    onClick={() => visit(i)}
                    aria-label={name + ", " + date}
                    aria-current={city === i ? "step" : undefined}
                    title={name}
                  />
                ))}
                <button
                  disabled={city === cities.length - 1}
                  aria-label="Next city"
                  onClick={() => visit(city + 1)}
                >
                  <ArrowRight />
                </button>
              </div>
              <span className="drag-hint">Feel free to drag the globe.</span>
            </div>
          </div>
          <About active={chapter === 3} />
          <div className="sky-footer">
            {chapter === 3 ? (
              <a href="#projects" className="advance">
                <ArrowDown /> Explore projects
              </a>
            ) : chapter === 2 ? (
              <a href="#about" className="advance">
                <ArrowDown />
                About me
              </a>
            ) : (
              <button className="advance" onClick={() => travel(beats[beat + 1] * journeyEnd)}>
                <ArrowDown />
                {beat === 0 ? "Follow the photon" : beat === 4 ? "Back to Earth" : "Keep going"}
              </button>
            )}
            <button
              hidden={chapter >= 2}
              className="figure"
              onClick={() => setDetails(!details)}
              ref={trigger}
              aria-expanded={details}
              aria-controls="physics"
            >
              <span>Fig. 0{chapter + 1}</span> {figures[chapter]} <SlidersHorizontal size={15} />
            </button>
          </div>
          <aside className="physics" id="physics" hidden={!details}>
            <button
              aria-label="Close physics"
              onClick={() => {
                setDetails(false);
                trigger.current?.focus();
              }}
            >
              <X size={18} />
            </button>
            <h3>Bending light</h3>

            <label htmlFor="impact">
              Impact parameter b = {b.toFixed(1)} GM/c² <span>Bend {orbit.current.deflection}°</span>
            </label>
            <input
              id="impact"
              type="range"
              min={minimumImpact}
              max="12"
              step=".1"
              value={b}
              onChange={(e) => adjust(+e.target.value)}
            />
            <p>
              The path is a numerical solution to the photon orbit equation u″ + u = 3u² for a nonrotating
              black hole, with u = GM/(rc²).
            </p>
            <button className="reset-ray" onClick={() => adjust(minimumImpact)}>
              Reset path
            </button>
          </aside>
        </div>
      </section>
      <Photon target={beacon} tick={tick} />
    </>
  );
}
