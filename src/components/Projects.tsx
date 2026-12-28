import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Github, Minus, Plus } from "lucide-react";
import { projects, spectrum, type Field, type Project } from "@/data/projects";
import ProjectDemo from "./ProjectDemo";
import Fold from "./Fold";
import ProjectPreview from "./ProjectPreview";
import { Schematic } from "./Waves";
import "./projects.css";

type Filter = Field | "All";

// Keep the glass proportional as the panel resizes. The rays fan out to meet
// the six controls, exaggerating the spread to make each wavelength selectable.
function Prism({ field, select }: { field: Filter; select: (value: Filter) => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(540);
  const [preview, setPreview] = useState<Filter>();
  const active = preview ?? field;

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(svg.current);
    return () => observer.disconnect();
  }, []);

  const scale = Math.min(1.02, width / 435);
  const cx = width * 0.37;
  const cy = 156;
  const entry = `${cx - 54 * scale} ${cy - 22 * scale}`;
  const sourceY = Math.min(cy + cx * 0.48, 264);
  const incident = `M12 ${sourceY} L${entry}`;

  function showAll() {
    setPreview(undefined);
    select("All");
  }

  return (
    <div className="prism-display" role="group" aria-label="Filter projects by field">
      <svg ref={svg} aria-hidden="true" viewBox={`0 0 ${Math.max(1, width)} 312`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="prism-glass" x1="0" y1="0" x2=".55" y2="1">
            <stop stopColor="#aebddd" stopOpacity=".38" />
            <stop offset=".38" stopColor="#3d445d" stopOpacity=".17" />
            <stop offset=".71" stopColor="#171d2e" stopOpacity=".6" />
            <stop offset=".93" stopColor="#7a8eb1" stopOpacity=".12" />
            <stop offset="1" stopColor="#cae2ff" stopOpacity=".56" />
          </linearGradient>
          <linearGradient id="prism-edge" x1=".8" y1="0" x2=".3" y2="1">
            <stop stopColor="#fcf6e6" />
            <stop offset=".45" stopColor="#bcd1ff" stopOpacity=".36" />
            <stop offset=".72" stopColor="#bacfff" stopOpacity=".19" />
            <stop offset="1" stopColor="#fff8ec" />
          </linearGradient>
          <linearGradient id="prism-white">
            <stop stopColor="white" />
            <stop offset=".32" stopColor="#fff3db" />
            <stop offset="1" stopColor="white" />
          </linearGradient>
          <radialGradient id="prism-flash">
            <stop stopColor="white" />
            <stop offset=".14" stopColor="#fff8eb" stopOpacity=".74" />
            <stop offset=".5" stopColor="#cbdfff" stopOpacity=".14" />
            <stop offset="1" stopColor="#91b1ff" stopOpacity="0" />
          </radialGradient>
          <filter id="prism-glow" x="-60%" y="-200%" width="220%" height="500%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        <g transform={`translate(${cx} ${cy}) scale(${scale})`}>
          <circle
            r="148"
            fill="none"
            stroke="#b3c8ff"
            strokeOpacity=".15"
            strokeDasharray="1 8.3"
            strokeWidth="4"
          />
          <circle r="140" fill="none" stroke="#cadfff" strokeOpacity=".07" />
          <path d="M-24 -104 L10 -120 L148 42 L120 55 Z" stroke="url(#prism-edge)" fill="url(#prism-glass)" />
          <path d="M10 -120 L-62 76 L-96 92 M-62 76 L148 42" stroke="#abcfff" opacity=".27" fill="none" />
          <path
            d="M-24 -104 L-96 92 L120 55 Z"
            stroke="url(#prism-edge)"
            strokeWidth="1.6"
            fill="url(#prism-glass)"
          />
          <path d="M-24 -99 L-91 87 L115 53 Z" fill="none" stroke="#bad3ff" strokeOpacity=".2" />
          <path d="M-96 92 L-24 -104 L-26 -83 Z M120 55 L-96 92 L-69 82 Z" fill="#f5f4ff" opacity=".23" />
          <path d="M10 -120 L148 42 L96 -11 Z" fill="#dbe9ff" opacity=".33" />
          <circle cx="-24" cy="-104" r="10" fill="url(#prism-flash)" />
          <circle cx="-96" cy="92" r="14" fill="url(#prism-flash)" />
        </g>
        <g
          className="prism-ray prism-incident"
          onPointerEnter={() => setPreview("All")}
          onPointerLeave={() => setPreview(undefined)}
          onClick={showAll}
        >
          <path d={incident} stroke="white" strokeWidth="8" filter="url(#prism-glow)" opacity=".6" />
          <path d={incident} stroke="url(#prism-white)" strokeWidth={preview === "All" ? 3 : 2} />
          <path d={incident} stroke="white" pathLength="100" className="prism-glint prism-photon" />
          <path d={incident} stroke="transparent" strokeWidth="48" vectorEffect="non-scaling-stroke" />
        </g>
        {spectrum.map(({ name, color }, index) => {
          const exitY = -47 + index * 3;
          const exitX = -24 + ((exitY + 104) * 144) / 159;
          const ray = `M${entry} L${cx + exitX * scale} ${cy + exitY * scale} L${width} ${26 + index * 52}`;
          const lit = name === active;
          return (
            <g
              key={name}
              className="prism-ray"
              fill="none"
              stroke={color}
              opacity={lit || active === "All" ? 1 : 0.2}
              onPointerEnter={() => setPreview(name)}
              onPointerLeave={() => setPreview(undefined)}
              onClick={() => select(name)}
            >
              <path d={ray} opacity={lit ? 0.8 : 0.44} strokeWidth="8" filter="url(#prism-glow)" />
              <path d={ray} strokeWidth={lit ? 2.4 : 1.4} />
              <path d={ray} stroke="white" pathLength="100" className="prism-glint" />
              <path d={ray} stroke="transparent" strokeWidth="18" />
            </g>
          );
        })}
        <g pointerEvents="none">
          <circle cx={cx - 54 * scale} cy={cy - 22 * scale} r={23 * scale} fill="url(#prism-flash)" />
          <circle cx={cx + 34 * scale} cy={cy - 40 * scale} r={32 * scale} fill="url(#prism-flash)" />
        </g>
      </svg>
      <button
        type="button"
        className="prism-source"
        style={{ top: `${(sourceY / 312) * 100}%` }}
        aria-label="All projects, white light"
        aria-pressed={field === "All"}
        onFocus={() => setPreview("All")}
        onBlur={() => setPreview(undefined)}
        onPointerEnter={() => setPreview("All")}
        onPointerLeave={() => setPreview(undefined)}
        onClick={showAll}
      >
        All projects
      </button>
      <div className="prism-controls">
        {spectrum.map(({ name, color, nm }) => (
          <button
            key={name}
            type="button"
            aria-pressed={field === name}
            onPointerEnter={() => setPreview(name)}
            onPointerLeave={() => setPreview(undefined)}
            onClick={() => select(name)}
          >
            <span className="prism-end" style={{ color }} />
            {name}
            <span className="prism-nm" style={{ color }}>
              {nm} nm
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function ProjectEntry({ project, jump }: { project: Project; jump?: number }) {
  const article = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(Boolean(jump));
  const { id, field, name, summary, feature, links } = project;
  const { color } = spectrum.find((band) => band.name === field);

  // A project can be absent from the DOM when a link is followed. Wait for
  // the filter reset to mount it before scrolling to the requested entry.
  useEffect(() => {
    if (jump) {
      setOpen(true);
      article.current.scrollIntoView({ block: "start" });
    }
  }, [jump]);

  return (
    <article id={`project-${id}`} ref={article} className={feature ? "lab-feature" : "lab-entry"}>
      <ProjectPreview id={id} name={name} />
      <div className="lab-copy">
        <div className="lab-title">
          <p style={{ color }}>{field}</p>
          <h3>{name}</h3>
        </div>
        <p className="lab-summary">{summary}</p>
        <div className="lab-links">
          {Object.entries(links).map(([label, url]) => (
            <a key={label} href={url} target="_blank" rel="noreferrer" aria-label={`${name} · ${label}`}>
              {url.startsWith("https://github.com") && !url.endsWith(".pdf") && (
                <Github aria-hidden="true" size={14} />
              )}
              {label} <ArrowUpRight aria-hidden="true" size={14} />
            </a>
          ))}
        </div>
      </div>
      {feature && (
        <>
          <div className="lab-illustration">
            <Schematic id={id} color={color} />
            <button
              className="lab-action"
              type="button"
              aria-expanded={open}
              aria-controls={`detail-${id}`}
              onClick={() => setOpen(!open)}
            >
              {open ? "Close" : feature.action}
              {open ? <Minus aria-hidden="true" /> : <Plus aria-hidden="true" />}
            </button>
          </div>
          <Fold id={`detail-${id}`} open={open}>
            <div className="lab-story">
              <div>
                <p>{feature.context}</p>
                <p>{feature.story}</p>
              </div>
              {id === "codepath-ai" && <ProjectPreview id={id} name={name} expanded />}
              {feature.demo && <ProjectDemo id={id} />}
            </div>
          </Fold>
        </>
      )}
    </article>
  );
}

export default function Projects() {
  const [field, setField] = useState<Filter>("All");
  const [destination, setDestination] = useState({ id: "", sequence: 0 });

  useEffect(() => {
    function followHash() {
      const project = projects.find((item) => location.hash === `#project-${item.id}`);
      if (!project) return;
      setField("All");
      setDestination((prev) => ({ id: project.id, sequence: prev.sequence + 1 }));
    }

    // Following the same anchor twice doesn't dispatch a second hashchange.
    function repeatLink(event: MouseEvent) {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target instanceof Element && event.target.closest("a[href]");
      if (anchor instanceof HTMLAnchorElement && anchor.href === location.href) followHash();
    }

    followHash();
    window.addEventListener("hashchange", followHash);
    document.addEventListener("click", repeatLink);
    return () => {
      window.removeEventListener("hashchange", followHash);
      document.removeEventListener("click", repeatLink);
    };
  }, []);

  const visible = projects.filter(
    (project) => field === "All" || project.field === field || project.alsoIn?.includes(field),
  );
  const selected = visible.filter((project) => project.feature);
  const index = visible.filter((project) => !project.feature);
  const entry = (project: Project) => (
    <ProjectEntry
      key={project.id}
      project={project}
      jump={destination.id === project.id ? destination.sequence : undefined}
    />
  );

  return (
    <section id="projects" className="chapter" aria-labelledby="lab-heading">
      <div className="lab-header">
        <div className="lab-intro">
          <p className="eyebrow">01 / Projects</p>
          <h2 id="lab-heading">
            Output <em>Dispersion</em>
          </h2>
          <p>Pick a color to filter projects. Select the white beam to see them all.</p>
        </div>
        <Prism
          field={field}
          select={(value) => {
            setDestination((prev) => ({ ...prev, id: "" }));
            setField(field === value ? "All" : value);
          }}
        />
      </div>
      <span className="sr-only" role="status">
        {field} · {visible.length} entries
      </span>
      {selected.map(entry)}
      <div className="lab-index">{index.map(entry)}</div>
    </section>
  );
}
