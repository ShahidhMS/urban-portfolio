/**
 * A small cartoon of Shahidh, drawn in SVG, and the things he works with at each stop.
 * Joints are nested groups, so CSS (chibi.css) can bend them: "run" while travelling,
 * or one pose per kind of work once he arrives.
 */

export type Kind =
  | "graduate" | "designer" | "transcribe" | "architect" | "survey"
  | "drone" | "manager" | "energy" | "thesis" | "transport" | "wave";
export type Mode = Kind | "run";

/** Chooses the activity from the job or degree title, so new entries in the JSON also work. */
export function kindOf(title: string): Kind {
  const rules: [RegExp, Kind][] = [
    [/mphil|philosophy|phd|master/i, "thesis"],
    [/bsc|bachelor/i, "graduate"],
    [/transcri|translat/i, "transcribe"],
    [/architect/i, "architect"],
    [/project manager|coordinator/i, "manager"],
    [/transport|traffic|road/i, "transport"],
    [/intern\b|survey/i, "survey"],
    [/research & business|drone|uav/i, "drone"],
    [/gis|analyst|energy/i, "energy"],
    [/design/i, "designer"],
  ];
  return rules.find(([r]) => r.test(title))?.[1] ?? "wave";
}

const SKIN = "#c98d62", SKIN2 = "#b0744b", HAIR = "#1d1412", HAIR2 = "#3a2620", SUIT = "#1f2738", SUIT2 = "#2d3850", SHIRT = "#f6f8fb", SHOE = "#0c101b";

/* ---------- the character: feet at 0,0, about 150 units tall, facing right ---------- */

function Leg({ name }: { name: string }) {
  return (
    <g className={`j ${name}`}>
      <rect x={-6} y={-3} width={12} height={19} rx={6} fill={name === "legB" ? SUIT : SUIT2} />
      <g transform="translate(0 14)">
        <g className={`j ${name}s`}>
          <rect x={-5.5} y={-3} width={11} height={15} rx={5} fill={name === "legB" ? SUIT : SUIT2} />
          <path d="M-6 9h9q9 0 9 6H-6z" fill={SHOE} />
        </g>
      </g>
    </g>
  );
}

function Arm({ name, children }: { name: string; children?: React.ReactNode }) {
  return (
    <g className={`j ${name}`}>
      <rect x={-5.5} y={-5} width={11} height={22} rx={5.5} fill={name === "armB" ? SUIT : SUIT2} />
      <g transform="translate(0 14)">
        <g className={`j ${name}f`}>
          <rect x={-5} y={-4} width={10} height={17} rx={5} fill={name === "armB" ? SUIT : SUIT2} />
          <rect x={-4.6} y={10.5} width={9.2} height={4} rx={1.5} fill={SHIRT} />
          <g transform="translate(0 17)">{children}<circle r={5.6} fill={SKIN} /></g>
        </g>
      </g>
    </g>
  );
}

/** What he holds in the front hand. */
function Held({ mode }: { mode: Mode }) {
  if (mode === "architect" || mode === "thesis")
    return <g transform="rotate(-18)"><rect x={-1.8} y={-4} width={3.6} height={20} rx={1} fill={mode === "thesis" ? "#3b82f6" : "#fb923c"} /><path d="M-1.8 16h3.6L0 21z" fill="#0b0f19" /></g>;
  if (mode === "designer") return <g className="a-held-block"><path d="M-9 8l9-5 9 5v11l-9 5-9-5z" fill="#2dd4bf" /><path d="M0 13l9-5v11l-9 5z" fill="#138f80" /><path d="M-9 8l9-5 9 5-9 5z" fill="#8ff0e2" /></g>;
  if (mode === "drone")
    return <g transform="rotate(62)"><rect x={-20} y={-1} width={27} height={13} rx={5} fill="#e7edf5" /><circle cx={-13} cy={5} r={3} fill="#334155" /><circle cx={0} cy={5} r={3} fill="#334155" /><path d="M-16-1v-11M3-1v-11" stroke="#94a3b8" strokeWidth={2} /></g>;
  if (mode === "manager") return <path d="M0 0L5 27" stroke="#e2e8f0" strokeWidth={2.6} strokeLinecap="round" />;
  if (mode === "energy" || mode === "transport")
    return <g transform="rotate(66) translate(-15 -2)"><rect width={27} height={19} rx={3} fill="#0b1220" stroke="#94a3b8" strokeWidth={1.6} /><path className="a-screen" d={mode === "energy" ? "M4 14l5-6 5 3 8-7" : "M5 15V9m6 6V5m6 10V8m5 7v-4"} fill="none" stroke="#2dd4bf" strokeWidth={2.4} /></g>;
  return null;
}

/** What he wears on the head. */
function Headwear({ mode }: { mode: Mode }) {
  if (mode === "graduate")
    return (
      <g className="a-cap">
        <path d="M-27-29q27-13 54 0v12q-27-10-54 0z" fill="#111827" />
        <path d="M0-52l44 15L0-23l-44-14z" fill="#1e293b" /><path d="M0-52l44 15L0-23l-44-14z" fill="none" stroke="#475569" strokeWidth={1.2} />
        <path d="M0-37l30 6v15" fill="none" stroke="#fb923c" strokeWidth={2.4} /><path d="M27-17h6l1 10h-8z" fill="#fb923c" />
      </g>
    );
  if (mode === "transcribe")
    return <g><path d="M-33-2q-3-44 32-45t33 42" fill="none" stroke="#3b82f6" strokeWidth={5} strokeLinecap="round" /><rect x={-36} y={-8} width={16} height={26} rx={7.5} fill="#2563eb" /><rect x={-32} y={-2} width={8} height={14} rx={4} fill="#93c5fd" /></g>;
  if (mode === "manager" || mode === "survey")
    return <g><path d="M-36-17q0-34 36-34t36 34z" fill="#fb923c" /><path d="M-6-51h12l3 32H-9z" fill="#fdba74" /><path d="M-39-20h80q8 0 8 7h-88z" fill="#ea7a1b" /></g>;
  return null;
}

export function Chibi({ mode }: { mode: Mode }) {
  return (
    <g className={`chibi m-${mode}`}>
      <ellipse className="c-shadow" cx={0} cy={0} rx={25} ry={4} fill="#000" opacity={0.3} />
      <g className="c-body">
        <g transform="translate(-3 -56)"><Arm name="armB" /></g>
        <g transform="translate(-6 -29)"><Leg name="legB" /></g>
        <g transform="translate(6 -29)"><Leg name="legF" /></g>
        <g className="c-torso">
          <path d="M-17-60q17-8 34 0 4 18 2 36-19 6-38 0-2-18 2-36z" fill={SUIT2} />
          <path d="M-3-64h14l-3 38h-4z" fill={SHIRT} />
          <path d="M-5-65l10 21-9 20h-6zM13-64L5-44l6 20h6z" fill={SUIT} />
          <circle cx={5} cy={-34} r={1.3} fill="#94a3b8" />
          {mode === "transport" && <path d="M-16-60l8-3 8 20 1 19h-18q-2-18 1-36zM17-60l-4-3-6 19v20h11q2-18-1-36z" fill="#fb923c" />}
          {mode === "transport" && <path d="M-18-42H0M7-42h12M-18-34H1M7-34h12" stroke="#fef3c7" strokeWidth={3} />}
        </g>
        <g transform="translate(1 -66)">
          <g className="c-head">
            <rect x={-7} y={-4} width={15} height={12} rx={5} fill={SKIN2} />
            <g transform="translate(0 -32)">
              {/* hair at the back, ear, face */}
              <path d="M-35 6q-7-40 30-44 38-2 38 34l-8 12h-52z" fill={HAIR} />
              <path d="M-31-4q0-31 32-31t32 32q0 22-12 31-9 7-19 7-16 0-26-12-7-9-7-27z" fill={SKIN} />
              <circle cx={-27} cy={5} r={7} fill={SKIN} /><path d="M-29 3q4 1 3 6" fill="none" stroke={SKIN2} strokeWidth={1.8} />
              {/* beard and moustache */}
              <path d="M-25 3q3 15 13 16 6-5 15-5 6-1 11 0 9 0 12 3 5-5 6-14 2 15-7 24-10 11-24 10-14-1-22-12-5-8-4-22z" fill={HAIR} />
              <path d="M-4 16q7-6 13-3 7-3 14 3-6 3-13 2-8 1-14-2z" fill={HAIR2} />
              <path className="c-mouth" d="M1 19.5q8 6 17 0-2 7-9 7t-8-7z" fill="#fff" />
              {/* eyes, brows, nose */}
              <g className="c-eyes"><ellipse cx={-3} cy={1} rx={4.6} ry={6.2} fill="#160f0d" /><ellipse cx={20} cy={1} rx={4.4} ry={6.2} fill="#160f0d" /><circle cx={-1} cy={-1.6} r={1.8} fill="#fff" /><circle cx={21.8} cy={-1.6} r={1.8} fill="#fff" /></g>
              <path d="M-11-9q7-5 15-2M14-11q7-3 13 1" fill="none" stroke={HAIR} strokeWidth={3.8} strokeLinecap="round" />
              <path d="M9 5q5 3 1 5" fill="none" stroke={SKIN2} strokeWidth={2.2} strokeLinecap="round" />
              <ellipse cx={-10} cy={10} rx={4.5} ry={2.6} fill="#e08863" opacity={0.45} />
              {/* swept-up hair */}
              {mode !== "manager" && mode !== "survey" && (
                <g className="c-hair">
                  <path d="M-34 2q-9-25 6-38 3-13 20-14 20-9 36 3 16 8 10 27-4-9-13-12-17 5-31 1-13 4-18 15-1 10-4 18z" fill={HAIR} />
                  <path d="M-22-28q10-15 29-13M-13-25q14-12 34-6M-29-15q2-9 9-14" fill="none" stroke={HAIR2} strokeWidth={2.6} strokeLinecap="round" />
                </g>
              )}
              {mode === "thesis" && <g fill="none" stroke="#e2e8f0" strokeWidth={2.2}><circle cx={-3} cy={1} r={9.5} /><circle cx={20} cy={1} r={9} /><path d="M6.5 0h4.5M-12.5 0l-12 2" /></g>}
              <Headwear mode={mode} />
            </g>
          </g>
        </g>
        <g transform="translate(9 -56)"><Arm name="armF"><Held mode={mode} /></Arm></g>
      </g>
    </g>
  );
}

/* ---------- what stands at each stop: ground at y = 0, he stands at x = 0 ---------- */

const T = "var(--secondary)", B = "var(--primary)", O = "var(--accent)", INK = "var(--prop-ink)", PAPER = "var(--prop-paper)", WOOD = "#b9855a";

export function Props({ kind }: { kind: Kind }) {
  switch (kind) {
    case "graduate":
      return (
        <g>
          <g transform="translate(52 0)"><rect y={-13} width={58} height={13} rx={2} fill={B} /><rect x={5} y={-25} width={50} height={12} rx={2} fill={O} /><rect x={1} y={-36} width={52} height={11} rx={2} fill={T} /><path d="M6-7h44M10-19h38M7-31h38" stroke="#fff" strokeOpacity={0.5} strokeWidth={2} />
            <g transform="translate(8 -48) rotate(-6)"><rect width={42} height={11} rx={5} fill="#fef3c7" /><rect x={18} width={6} height={11} fill="#dc2626" /></g></g>
          <g className="a-confetti">{[-70, -48, -30, 34, 58, 82, 104].map((x, i) => <rect key={x} x={x} y={-150 - (i % 3) * 16} width={6} height={9} rx={1} fill={[T, B, O][i % 3]} style={{ animationDelay: `${i * -0.37}s` }} />)}</g>
        </g>
      );
    case "designer":
      return (
        <g>
          <path d="M34-36h104l-8 8H42zM46-28l-4 28M126-28l4 28" fill={WOOD} stroke={WOOD} strokeWidth={5} />
          <path d="M40-38l46-15 48 15-46 8z" fill={PAPER} stroke={INK} strokeWidth={1} />
          {[[58, 24, O], [76, 42, B], [96, 32, T], [114, 20, O]].map(([x, h, c], i) => (
            <g key={i} className="a-rise" style={{ animationDelay: `${i * 0.35}s` }} transform={`translate(${x} -40)`}>
              <g className="a-rise-in" style={{ animationDelay: `${i * 0.35}s` }}><path d={`M-8 0v-${h}l8-4 8 4V0l-8 4z`} fill={c as string} /><path d={`M0 4v-${h}l8-4V0z`} fill="#000" opacity={0.22} /><path d={`M-8-${h}l8-4 8 4-8 4z`} fill="#fff" opacity={0.45} /></g>
            </g>
          ))}
          <circle cx={88} cy={-36} r={4} fill={T} /><circle cx={126} cy={-41} r={3.4} fill={T} />
        </g>
      );
    case "transcribe":
      return (
        <g>
          <path d="M24-34h92M34-34V0M108-34V0" stroke={WOOD} strokeWidth={6} strokeLinecap="round" />
          <path d="M36-38h44l4 4H32z" fill="#94a3b8" /><path d="M74-38l12-34h6L80-36z" fill="#cbd5e1" />
          <rect x={90} y={-54} width={18} height={17} rx={3} fill={O} /><path d="M108-50q8 1 0 9" fill="none" stroke={O} strokeWidth={3} />
          <g className="a-wave" stroke={B} strokeWidth={4} strokeLinecap="round">{[-92, -82, -72, -62, -52].map((x, i) => <path key={x} d={`M${x}-${104 + [6, 14, 22, 12, 6][i]}v${[12, 28, 44, 24, 12][i]}`} style={{ animationDelay: `${i * -0.17}s` }} />)}</g>
          <g className="a-bubble"><path d="M78-142h50q8 0 8 8v26q0 8-8 8h-30l-12 11 2-11h-10q-8 0-8-8v-26q0-8 8-8z" fill={PAPER} stroke={INK} strokeWidth={1} /><text x={103} y={-112} textAnchor="middle" fontSize={23} fontWeight={700} fill={T}><tspan fill={B}>அ</tspan>→A</text></g>
        </g>
      );
    case "architect":
      return (
        <g>
          <path d="M62 0l20-52L112 0M70-22h36" fill="none" stroke={WOOD} strokeWidth={5} strokeLinecap="round" />
          <g transform="translate(40 -40) rotate(-27)">
            <rect x={-4} y={-50} width={104} height={74} rx={3} fill={WOOD} /><rect y={-46} width={96} height={66} fill="#1d4ed8" />
            <path d="M0-30h96M0-14h96M0 2h96M19-46v66M38-46v66M57-46v66M76-46v66" stroke="#fff" strokeOpacity={0.16} />
            <path className="a-draw" pathLength={100} d="M10 12V-36H58V-22H86V12H56M44 12H10M10-10H36M36-36V-22M36-10V12M58-22V-4M58 2V12" fill="none" stroke="#fff" strokeWidth={2.6} />
            <path className="a-draw" pathLength={100} d="M44 12a12 12 0 0 1 12-12V12" fill="none" stroke="#fdba74" strokeWidth={2} />
          </g>
          <g transform="translate(-62 0)"><rect x={-12} y={-34} width={24} height={34} rx={3} fill={INK} /><path d="M-6-34l-5-26M1-34v-32M7-34l6-24" stroke={PAPER} strokeWidth={6} strokeLinecap="round" /></g>
        </g>
      );
    case "survey":
      return (
        <g>
          <path d="M52-62L34 0M52-62L72 0M52-62L54 0" stroke="#eab308" strokeWidth={4.5} strokeLinecap="round" />
          <rect x={40} y={-68} width={25} height={6} rx={2} fill="#475569" /><rect x={41} y={-91} width={23} height={24} rx={4} fill={O} /><circle cx={64} cy={-79} r={6} fill="#0f172a" /><circle cx={65} cy={-79} r={2.6} fill="#7dd3fc" />
          <path className="a-beam" d="M70-79H136" stroke="#ef4444" strokeWidth={2.2} strokeDasharray="7 6" />
          <path d="M140 0V-98" stroke="#ef4444" strokeWidth={4.5} /><path d="M140-84v16M140-52v16M140-20v14" stroke="#fff" strokeWidth={4.5} /><circle cx={140} cy={-79} r={8} fill="#0f172a" stroke={T} strokeWidth={3} />
          <path d="M-88 0q10-26 26 0z" fill={T} /><path d="M-70 0q8-16 18 0z" fill={T} opacity={0.6} />
        </g>
      );
    case "drone":
      return (
        <g>
          <g className="a-hover">
            <path className="a-scan" d="M86-134L46-4h80z" fill={T} opacity={0.24} />
            <path d="M58-143h56" stroke="#64748b" strokeWidth={5} strokeLinecap="round" /><rect x={71} y={-151} width={30} height={15} rx={6} fill="#e2e8f0" stroke="#64748b" strokeWidth={1} /><circle cx={86} cy={-134} r={5.5} fill="#0f172a" /><circle cx={87} cy={-133} r={2} fill="#7dd3fc" /><circle className="a-blink" cx={76} cy={-144} r={2.2} fill="#ef4444" />
            <path d="M58-143v-8M114-143v-8" stroke="#64748b" strokeWidth={3} />
            <ellipse className="a-rotor" cx={58} cy={-152} rx={19} ry={2.8} fill={B} /><ellipse className="a-rotor" cx={114} cy={-152} rx={19} ry={2.8} fill={B} />
          </g>
          <g transform="translate(44 -7)">{[T, O, B, T, O, T].map((c, i) => <rect key={i} className="a-tile" x={i * 14} width={12.5} height={7} rx={1.5} fill={c} style={{ animationDelay: `${i * 0.3}s` }} />)}</g>
        </g>
      );
    case "manager":
      return (
        <g>
          <path d="M52 0L62-40M136 0l-10-40" stroke={WOOD} strokeWidth={5} strokeLinecap="round" /><rect x={42} y={-122} width={106} height={84} rx={5} fill={PAPER} stroke={INK} strokeWidth={2.5} />
          {[[0, 34, B], [18, 40, T], [36, 30, O], [50, 20, B]].map(([x, w, c], i) => (
            <g key={i} transform={`translate(54 ${-109 + i * 17})`}>
              <rect width={10} height={10} rx={2} fill="none" stroke={INK} strokeWidth={1.6} /><path className="a-tick" pathLength={10} d="M2 5l3 3 5-7" fill="none" stroke={T} strokeWidth={2.8} style={{ animationDelay: `${i * 0.5}s` }} />
              <g transform={`translate(${16 + (x as number)} 1)`}><rect className="a-bar" width={w as number} height={8} rx={4} fill={c as string} style={{ animationDelay: `${i * 0.5}s` }} /></g>
            </g>
          ))}
          <g transform="translate(-66 0)"><path d="M-15 0L0-38 15 0z" fill={O} /><path d="M-9-15H9M-5-26H5" stroke="#fff" strokeWidth={5} /><rect x={-20} y={-5} width={40} height={5} rx={2} fill="#ea7a1b" /></g>
        </g>
      );
    case "energy":
      return (
        <g>
          <circle className="a-sun" cx={-72} cy={-134} r={14} fill={O} /><g className="a-rays" transform="translate(-72 -134)">{[0, 45, 90, 135].map((a) => <path key={a} d="M-26 0h6M20 0h6" stroke={O} strokeWidth={3.5} strokeLinecap="round" transform={`rotate(${a})`} />)}</g>
          <path d="M127 0l3-112h4l3 112z" fill="#cbd5e1" /><g transform="translate(132 -114)"><g className="a-turbine">{[0, 120, 240].map((a) => <path key={a} d="M-3 0Q-7-22 0-48 5-22 3 0z" fill="#f1f5f9" stroke="#94a3b8" strokeWidth={0.8} transform={`rotate(${a})`} />)}</g><circle r={4.5} fill="#64748b" /></g>
          <path d="M66-20V0M96-20V0" stroke="#64748b" strokeWidth={4} /><path d="M52-10l14-34h50l-14 34z" fill="#1d4ed8" stroke="#cbd5e1" strokeWidth={2} /><path d="M59-27h50M69-10l14-34M86-10l14-34" stroke="#93c5fd" strokeWidth={1.3} /><path className="a-shine" d="M58-14l11-26h9L67-14z" fill="#fff" opacity={0.35} />
        </g>
      );
    case "thesis":
      return (
        <g>
          <path d="M54 0l6-36M142 0l-6-36" stroke="#94a3b8" strokeWidth={5} strokeLinecap="round" /><rect x={40} y={-126} width={116} height={90} rx={5} fill={PAPER} stroke="#94a3b8" strokeWidth={4} />
          {/* a street being shared between modes: the widths change with the service standard */}
          <g transform="translate(50 -58)"><rect width={96} height={8} rx={2} fill={INK} opacity={0.35} /><g className="a-lanes">{[[0, 24, B], [25, 30, O], [56, 18, T], [75, 21, "var(--civic)"]].map(([x, w, c], i) => <rect key={i} x={x as number} width={w as number} height={8} rx={2} fill={c as string} />)}</g></g>
          <g transform="translate(50 -62)"><path d="M3-4q0-7 6-7h7q4 0 6 7z" fill={B} /><rect x={27} y={-21} width={26} height={18} rx={3} fill={O} /><path d="M30-17h20v6H30z" fill="#fff" opacity={0.8} /><g fill="none" stroke={T} strokeWidth={2}><circle cx={60} cy={-5} r={4} /><circle cx={71} cy={-5} r={4} /><path d="M60-5l4-7h5l2 7" /></g><circle cx={86} cy={-17} r={3.6} fill="var(--civic)" /><path d="M86-13v7l-3 5M86-6l3 5" stroke="var(--civic)" strokeWidth={2.6} fill="none" /></g>
          <path className="a-draw" pathLength={100} d="M52-94q16-20 30-9t26-9 36 2" fill="none" stroke={B} strokeWidth={2.8} />
          <g transform="translate(-78 0)"><rect x={-4} y={-10} width={40} height={10} rx={2} fill={B} /><rect y={-19} width={36} height={9} rx={2} fill={O} /><rect x={-2} y={-29} width={36} height={10} rx={2} fill={T} /></g>
        </g>
      );
    case "transport":
      return (
        <g>
          <g transform="translate(0 3)"><g className="a-bus">
            <rect x={50} y={-62} width={112} height={54} rx={9} fill={T} /><rect x={50} y={-24} width={112} height={8} fill="#fff" opacity={0.85} />
            {[58, 82, 106].map((x) => <rect key={x} x={x} y={-55} width={20} height={19} rx={3} fill="#dbeafe" />)}<rect x={131} y={-55} width={25} height={30} rx={4} fill="#dbeafe" />
            {[76, 136].map((x) => <g key={x} transform={`translate(${x} -8)`}><circle r={9.5} fill="#0f172a" /><g className="a-wheel"><circle r={4} fill="#94a3b8" /><path d="M-4 0h8" stroke="#0f172a" strokeWidth={1.6} /></g></g>)}<circle cx={159} cy={-19} r={3} fill="#fde68a" />
          </g></g>
          <path d="M-58 0V-92" stroke="#64748b" strokeWidth={5} /><rect x={-70} y={-136} width={24} height={52} rx={6} fill="#0f172a" stroke="#475569" strokeWidth={1.5} />
          <circle className="a-red" cx={-58} cy={-126} r={5.5} fill="#ef4444" /><circle className="a-amber" cx={-58} cy={-110} r={5.5} fill="#f59e0b" /><circle className="a-green" cx={-58} cy={-94} r={5.5} fill="#22c55e" />
        </g>
      );
    default:
      return <path d="M-76 0q8-26 24 0zM60 0q12-34 30 0zM82 0q8-18 20 0z" fill={T} />;
  }
}
