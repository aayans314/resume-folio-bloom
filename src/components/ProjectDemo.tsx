import { useEffect, useId, useState } from "react";
import { ArrowUpRight, MapPin, Pause, Play, RotateCcw, StepForward } from "lucide-react";
import { initialState, program, step } from "./demoFibonacci";
import Fold from "./Fold";
import "./projectDemo.css";

// A small, idealized layer. Each mask tile has a separate path to one detector.
// A binary tile's mean transmission is its open area fraction.
const weights = [
  [0.84, 0.36, 0.14],
  [0.19, 0.48, 0.71],
];
const apertureOrder = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const emitters = [62, 162, 262];
const detectors = [107, 217];
const initialInputs = [0.9, 0.55, 0.2];

function OpticalLayer() {
  const [inputs, setInputs] = useState(initialInputs);
  const [binary, setBinary] = useState(true);
  const gradient = useId();
  const mask = weights.map((row) => row.map((w) => (binary ? Math.round(w * 16) / 16 : w)));
  const signals = mask.map((row) => row.reduce((total, w, i) => total + w * inputs[i], 0));
  const activation = Math.max(0, signals[0] - signals[1]);

  return (
    <div className="pd-layout">
      <svg
        className="pd-optics"
        viewBox="0 0 380 414"
        role="img"
        aria-label="Three adjustable LEDs shine through six mask tiles onto a pair of photodiodes. Each diode sums one row of the weighted input."
      >
        <defs>
          <radialGradient id={gradient}>
            <stop stopColor="#fff5df" />
            <stop offset=".24" stopColor="#ffc787" stopOpacity=".55" />
            <stop offset="1" stopColor="#fbad4c" stopOpacity="0" />
          </radialGradient>
        </defs>
        <text x="20" y="20">
          LEDs
        </text>
        <text x="130" y="20">
          Mask
        </text>
        <text x="330" y="20">
          Diodes
        </text>
        <rect x="116" y="44" width="28" height="236" fill="#cad7ff08" stroke="#cad7ff40" />
        {emitters.map((from, i) => (
          <g key={from}>
            {detectors.map((to, j) => {
              const mid = from + (to - from) / 3;
              const w = mask[j][i];
              const power = inputs[i] * w;
              return (
                <g key={to}>
                  <path d={`M30 ${from} L130 ${mid - 9} v18Z`} fill="#ffe4a6" opacity={inputs[i] * 0.19} />
                  <path
                    d={`M130 ${mid - 9} L330 ${to} L130 ${mid + 9}Z`}
                    fill="#ffe4a6"
                    opacity={power * 0.23}
                  />
                  <line x1="30" x2="130" y1={from} y2={mid} stroke="#ffd58c" opacity={inputs[i]} />
                  <line
                    x1="130"
                    x2="330"
                    y1={mid}
                    y2={to}
                    stroke="#ffde9f"
                    strokeWidth="1.5"
                    opacity={power}
                  />
                  <g transform={`translate(120 ${mid - 10})`}>
                    <rect width="20" height="20" fill="#11131a" stroke="#d5d6df88" />
                    {apertureOrder.map((threshold, n) => (
                      <rect
                        key={n}
                        x={(n % 4) * 5 + 0.5}
                        y={Math.floor(n / 4) * 5 + 0.5}
                        width="4"
                        height="4"
                        fill="#ffe4a8"
                        opacity={binary ? Number(threshold < 16 * w) : w}
                      />
                    ))}
                  </g>
                </g>
              );
            })}
            <circle cx="30" cy={from} r="30" fill={`url(#${gradient})`} opacity={inputs[i]} />
            <circle cx="30" cy={from} r="5" stroke="#ffde9f" fill="#fff8d8" fillOpacity={inputs[i]} />
            <text x="30" y={from + 26}>
              {i + 1}
            </text>
          </g>
        ))}
        {detectors.map((y, i) => (
          <g key={y}>
            <circle cx="330" cy={y} r="42" fill={`url(#${gradient})`} opacity={signals[i] / 1.4} />
            <rect
              x="327"
              y={y - 13}
              width="6"
              height="26"
              stroke="#ffde9f"
              fill="#fff8d8"
              fillOpacity={signals[i] / 1.4}
            />
            <text x="350" y={y + 4}>
              {i ? "−" : "+"}
            </text>
            <text x="330" y={y + 35}>
              {signals[i].toFixed(3)}
            </text>
          </g>
        ))}
        <g className="pd-equation">
          <text x="93" y="319">
            Weights
          </text>
          <text x="240" y="319">
            Input
          </text>
          <text x="338" y="319">
            Signals
          </text>
          <path d="M16 337h-6v64h6 M170 337h6v64h-6 M218 337h-6v64h6 M262 337h6v64h-6 M312 337h-6v64h6 M364 337h6v64h-6" />
          {mask.map((row, j) =>
            row.map((w, i) => (
              <text key={j * 3 + i} x={40 + i * 53} y={363 + j * 23}>
                {binary ? `${w * 16}/16` : w.toFixed(2)}
              </text>
            )),
          )}
          <text x="194" y="374">
            ×
          </text>
          {inputs.map((value, i) => (
            <text key={i} x="240" y={355 + i * 19}>
              {value.toFixed(2)}
            </text>
          ))}
          <text x="287" y="374">
            ≈
          </text>
          {signals.map((value, i) => (
            <text key={i} x="338" y={363 + i * 23}>
              {value.toFixed(3)}
            </text>
          ))}
        </g>
      </svg>
      <div className="pd-body">
        <h4>Multiply with light</h4>
        <p>
          Adjust the LED brightness to change the input vector. Each photodiode sums the light from all three
          LEDs, weighted by one row of the mask.
        </p>
        <div className="pd-inputs">
          {inputs.map((value, i) => (
            <label key={i}>
              LED {i + 1}
              <input
                type="range"
                min="0"
                max="1"
                step=".05"
                value={value}
                aria-label={`LED ${i + 1} brightness`}
                onChange={(e) =>
                  setInputs(inputs.map((v, j) => (i === j ? e.currentTarget.valueAsNumber : v)))
                }
              />
              <span>{value.toFixed(2)}</span>
            </label>
          ))}
        </div>
        <div className="pd-buttons" role="group" aria-label="Mask type">
          <button type="button" aria-pressed={!binary} onClick={() => setBinary(false)}>
            Continuous
          </button>
          <button type="button" aria-pressed={binary} onClick={() => setBinary(true)}>
            1-bit pixels
          </button>
        </div>
        <p>
          {binary
            ? "Each tile approximates its weight with 16 clear or opaque pixels. Count the openings to see how much light passes."
            : "Each tile transmits an exact fraction of the incoming light. Switch to 1-bit pixels to see what changes."}
        </p>
        <div className="pd-readout">
          <span>Neuron output</span>
          <output>
            max(0, {signals[0].toFixed(3)} − {signals[1].toFixed(3)}) ≈ {activation.toFixed(3)}
          </output>
        </div>
        <p>
          Analog electronics subtract the two signals and clip negative values to zero. This simplified
          example uses three inputs to illustrate one neuron.
        </p>
      </div>
    </div>
  );
}

function Fibonacci() {
  const [state, setState] = useState(initialState);
  const [playing, setPlaying] = useState(false);
  const done = state.pc === program.length;
  useEffect(() => {
    if (!playing || done) return;
    const id = window.setInterval(() => setState(step), 270);
    return () => window.clearInterval(id);
  }, [playing, done]);

  return (
    <div className="pd-layout">
      <ol className="pd-list" start={0} aria-label="Program memory">
        {program.map((line, pc) => (
          <li key={pc} aria-current={state.pc === pc ? "step" : undefined}>
            <span>{String(pc).padStart(2, "0")}</span>
            <span>{pc === 5 && "loop:"}</span>
            <code>{line.join(" ")}</code>
          </li>
        ))}
        <li aria-current={done ? "step" : undefined}>
          <span>13</span>
          <span>break:</span>
        </li>
      </ol>
      <div className="pd-body">
        <h4>Fibonacci on 16 bits</h4>
        <p>
          Step through my assembly program one instruction at a time. The highlighted line runs next. RC
          counts down until the zero flag ends the loop.
        </p>
        <div className="pd-buttons">
          <button
            type="button"
            onClick={() => {
              if (done) setState(initialState);
              setPlaying(done || !playing);
            }}
          >
            {playing && !done ? <Pause /> : <Play />}
            {done ? "Replay" : playing ? "Pause" : "Run"}
          </button>
          <button type="button" onClick={() => setState(step)} disabled={playing || done}>
            <StepForward />
            Step
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setState(initialState);
            }}
          >
            <RotateCcw />
            Reset
          </button>
        </div>
        <dl className="pd-registers">
          {Object.entries(state.registers).map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="pd-flags">
          <span>PC {state.pc}</span>
          <span>Zero flag {Number(state.zero)}</span>
          <span>{done ? "Complete" : playing ? "Running" : "Ready"}</span>
        </div>
        <div className="pd-readout">
          <span>Output history</span>
          <output>{state.output.join(" · ") || "—"}</output>
        </div>
      </div>
    </div>
  );
}

function EmbeddedDemo({ seat }: { seat: boolean }) {
  const [loaded, setLoaded] = useState(false);
  const seatUrl = "https://seatnav.onrender.com/?demo";
  const link = seat ? seatUrl : "https://youtu.be/ZBMVM6sMS1M";
  const title = seat ? "Inside Feldberg Library" : "Sajag hackathon simulation";
  return (
    <div className="pd-embed">
      <div className="pd-body">
        <h4>{title}</h4>
        <p>
          {seat
            ? "Explore the ground floor at Dartmouth with simulated occupancy data. The first load on Render may take a minute."
            : "See how the team’s concept handles a simulated flood alert and rescue response."}
        </p>
      </div>
      <div className="pd-buttons">
        <button type="button" aria-expanded={loaded} onClick={() => setLoaded(!loaded)}>
          {seat ? <MapPin /> : <Play />}
          {loaded ? "Close" : seat ? "Load map" : "Load video"}
        </button>
        <a href={link} target="_blank" rel="noreferrer">
          {seat ? "Open SeatNav" : "Watch on YouTube"} <ArrowUpRight />
        </a>
      </div>
      <Fold open={loaded}>
        <iframe
          title={title}
          className={seat ? "pd-map" : "pd-video"}
          src={seat ? seatUrl : "https://www.youtube-nocookie.com/embed/ZBMVM6sMS1M"}
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </Fold>
    </div>
  );
}

export default function ProjectDemo({ id }: { id: string }) {
  return (
    <div className="project-demo">
      {id === "optics" && <OpticalLayer />}
      {id === "cpu" && <Fibonacci />}
      {(id === "seatnav" || id === "sajag") && <EmbeddedDemo key={id} seat={id === "seatnav"} />}
    </div>
  );
}
