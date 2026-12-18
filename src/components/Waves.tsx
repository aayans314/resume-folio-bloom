// Phase offsets fan a family of curves into an interference pattern.
const fan = Array.from({ length: 22 }, (_, i) => {
  const phase = i / 21;
  const offset = 75 * phase;
  return (
    <path
      key={i}
      pathLength="1000"
      d={`M-80 ${144 + offset} C230 ${136 - offset * 2} 340 ${325 + offset} 618 ${176 - offset}
        S985 ${18 + offset * 4} 1280 ${192 - offset * 2} S1570 ${82 + offset} 1700 135`}
      opacity={0.22 + phase * 0.52}
    />
  );
});

export function WaveBand() {
  return (
    <div className="wave-band" aria-hidden="true">
      <svg viewBox="0 0 1600 320" preserveAspectRatio="none" fill="none" stroke="currentColor">
        <g>{fan}</g>
        <g className="wave-crest">{fan}</g>
      </svg>
    </div>
  );
}

// Small line drawings for the featured projects, using their prism colors.
const diagrams = {
  optics: (
    <>
      {[10, 28, 46].map((y) => (
        <g key={y}>
          <path d={`M15 ${y} 115 13 M15 ${y} 115 43`} opacity=".48" />
          <circle cx="15" cy={y} r="3" fill="currentColor" />
          <path className="pulse-trace" d={`M15 ${y} 115 13 M15 ${y} 115 43`} />
        </g>
      ))}
      <path d="M48 4V52M116 7v12m0 18v12" strokeWidth="4" strokeDasharray="3 2" />
    </>
  ),
  seatnav: (
    <>
      {[14, 24, 36, 48].map((r) => (
        <path key={r} d={`M${64 - r} 51a${r} ${r} 0 0 1 ${r * 2} 0`} opacity=".55" />
      ))}
      <path d="M7 51H121M64 51V4M29 16L64 51 99 16" opacity=".4" />
      <path className="radar-sweep" d="M64 51V3" strokeWidth="2" />
      <circle cx="85" cy="36" r="2.7" fill="currentColor" />
      <circle cx="52" cy="13" r="2" fill="currentColor" />
    </>
  ),
  cpu: (
    <>
      <path d="M46 10H82V46H46ZM53 17H75V39H53Z" />
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(64 28) scale(${side} 1)`}>
          <path d="M18 -10H28L39 -21H58 M18 10H28L39 21H58 M18 0H54 M6 -18V-26 M-6 18V26" opacity=".6" />
          <path className="pulse-trace" d="M18 -10H28L39 -21H58 M18 10H28L39 21H58 M18 0H54" />
          <circle cx="55" r="2.5" />
        </g>
      ))}
    </>
  ),
  sajag: (
    <>
      {[0, 6, 12, 18, 24].map((offset) => (
        <path
          key={offset}
          d={`M4 ${29 + offset}q10 -9 20 0t20 0t20 0t20 0t20 0t20 0`}
          opacity={1 - offset / 33}
        />
      ))}
      <path d="M10 24 32 6 54 24 83 2 115 23" opacity=".8" />
      <path className="pulse-trace" d="M4 35q10 -9 20 0t20 0t20 0t20 0t20 0t20 0" />
    </>
  ),
  avaylable: (
    <>
      <path d="M11 46C12 -20 109 75 117 9M11 46Q66 65 117 9M11 46 117 9" opacity=".52" />
      <path className="pulse-trace" d="M11 46C12 -20 109 75 117 9M11 46Q66 65 117 9" />
      <circle cx="11" cy="46" r="4" />
      <circle cx="117" cy="9" r="4" />
      <circle cx="64" cy="28" r="3" fill="currentColor" />
    </>
  ),
};

export function Schematic({ id, color }: { id: string; color: string }) {
  const drawing = diagrams[id as keyof typeof diagrams];
  return drawing ? (
    <svg
      viewBox="0 0 128 56"
      className="schematic"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      style={{ color }}
      strokeWidth="1.25"
    >
      {drawing}
    </svg>
  ) : null;
}
