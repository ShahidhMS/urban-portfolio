"use client";

import { useEffect, useRef, useState } from "react";
import { useScroll } from "framer-motion";
import { skills } from "../lib/content";
import { clamp, ramp, usePinned } from "../lib/motion";

const LAYERS = [
  { id: "plan", name: "Urban planning", items: skills.urbanPlanning },
  { id: "gis", name: "GIS and remote sensing", items: skills.gisRemoteSensing },
  { id: "code", name: "Programming and design", items: skills.programmingDesign },
];

const r = (a: number, b: number) => { const s = Math.sin(a * 91.7 + b * 47.3) * 9371.13; return s - Math.floor(s); };
const num = (n: number) => +n.toFixed(1);

/* Each sheet is a small map drawn in code: zoning, terrain, network. */
function Zoning() {
  const xs = [14, 96, 168, 262, 330, 386], ys = [14, 88, 176, 236, 318, 386];
  const fill = ["var(--accent)", "var(--primary)", "var(--secondary)", "var(--civic)"];
  return (
    <>
      {xs.slice(0, -1).flatMap((x, i) => ys.slice(0, -1).map((y, j) => {
        const q = r(i, j);
        return <rect key={`${i}-${j}`} x={x + 4} y={y + 4} width={xs[i + 1] - x - 8} height={ys[j + 1] - y - 8} rx={3} fill={fill[q < 0.42 ? 0 : q < 0.65 ? 1 : q < 0.9 ? 2 : 3]} fillOpacity={0.3 + r(j, i) * 0.45} />;
      }))}
      <path d="M0 300C120 280 150 170 262 176S380 90 400 60" fill="none" stroke="var(--text-base)" strokeWidth={5} strokeOpacity={0.75} />
    </>
  );
}
function Terrain() {
  const ring = (cx: number, cy: number, rad: number, seed: number) => {
    let d = "";
    for (let a = 0; a <= 48; a++) {
      const t = (a / 48) * Math.PI * 2;
      const k = rad * (1 + 0.16 * Math.sin(t * 2 + seed) + 0.09 * Math.sin(t * 3 - seed * 2));
      d += `${a ? "L" : "M"}${num(cx + Math.cos(t) * k * 1.15)} ${num(cy + Math.sin(t) * k)}`;
    }
    return d + "Z";
  };
  return (
    <>
      <g fill="var(--secondary)">
        {Array.from({ length: 16 }, (_, i) => Array.from({ length: 16 }, (_, j) => {
          const d = Math.exp(-((i - 5.5) ** 2 + (j - 6) ** 2) / 16) + 0.8 * Math.exp(-((i - 12) ** 2 + (j - 11.5) ** 2) / 9);
          return <rect key={`${i}-${j}`} x={i * 25} y={j * 25} width={24} height={24} fillOpacity={num(Math.min(0.6, d * 0.5 + r(i, j) * 0.1))} />;
        }))}
      </g>
      <g fill="none" stroke="var(--secondary)" strokeWidth={1.8}>
        {[22, 44, 68, 94, 122].map((q) => <path key={q} d={ring(148, 160, q, 1.2)} />)}
        {[16, 34, 54, 76].map((q) => <path key={q} d={ring(308, 296, q, 3.1)} />)}
      </g>
    </>
  );
}
function Network() {
  const pts = Array.from({ length: 30 }, (_, i) => ({ x: num(28 + (i % 6) * 68 + r(i, 1) * 24), y: num(30 + Math.floor(i / 6) * 82 + r(i, 2) * 26) }));
  return (
    <>
      <g stroke="var(--primary)" strokeWidth={2.2} strokeOpacity={0.8}>
        {pts.flatMap((p, i) => [i + 1, i + 6, i % 3 ? -1 : i + 7]
          .filter((k) => k > 0 && k < 30 && !(k === i + 1 && i % 6 === 5) && !(k === i + 7 && i % 6 === 5))
          .map((k) => <line key={`${i}-${k}`} x1={p.x} y1={p.y} x2={pts[k].x} y2={pts[k].y} />))}
      </g>
      {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={num(4 + r(i, 9) * 6)} fill={i % 5 === 2 ? "var(--accent)" : "var(--primary)"} />)}
    </>
  );
}
const ART = { plan: Zoning, gis: Terrain, code: Network } as const;

function Bars({ items }: { items: { name: string; level: number }[] }) {
  return (
    <ul className="bars">
      {items.map((s) => (
        <li key={s.name}>
          <span>{s.name}</span><span className="bar-n">{s.level}%</span>
          <i><b style={{ transform: `scaleX(${s.level / 100})` }} /></i>
        </li>
      ))}
    </ul>
  );
}

export default function Skills() {
  const pinned = usePinned();
  const wrap = useRef<HTMLElement>(null);
  const sheets = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(-1);
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const cur = pinned ? Math.max(0, active) : active;

  useEffect(() => {
    if (!pinned) return;
    const draw = (p: number) => {
      const spread = ramp(p, 0.02, 0.24);
      const a = clamp(Math.floor((p - 0.1) / 0.29), 0, 2);
      setActive(a);
      // the first layer lies on top, as in a GIS table of contents
      sheets.current.forEach((el, i) => {
        if (!el) return;
        const lift = (1 - i) * (26 + spread * 128);
        el.style.transform = `translateZ(${lift}px)`;
        el.style.opacity = spread < 0.5 || a === i ? "1" : "var(--rest)";
      });
    };
    draw(scrollYProgress.get());
    return scrollYProgress.on("change", draw);
  }, [pinned, scrollYProgress]);

  const goTo = (i: number) => {
    const el = wrap.current!;
    window.scrollTo({ top: el.offsetTop + (el.offsetHeight - innerHeight) * (0.1 + 0.29 * (i + 0.5)), behavior: "smooth" });
  };

  return (
    <section id="skills" ref={wrap} className={pinned ? "skills skills-pinned" : "skills"}>
      <div className="skills-stage wrap">
        {pinned && (
          <div className="stack" aria-hidden="true">
            <div className="stack-tilt">
              {LAYERS.map((l, i) => {
                const Art = ART[l.id as keyof typeof ART];
                return (
                  <div key={l.id} ref={(el) => { sheets.current[i] = el; }} className={`sheet ${i === cur ? "on" : ""}`}>
                    <svg viewBox="0 0 400 400"><Art /></svg>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        <div className="skills-side">
          <h2>Skills, layer by layer</h2>
          {LAYERS.map((l, i) => {
            const on = !pinned || i === cur;
            const Art = ART[l.id as keyof typeof ART];
            return (
              <div key={l.id} className={`layer ${on ? "on" : ""}`}>
                {pinned
                  ? <h3><button onClick={() => goTo(i)} aria-expanded={on}>{l.name}</button></h3>
                  : <><svg className="layer-art" viewBox="0 120 400 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><Art /></svg><h3>{l.name}</h3></>}
                <div className="layer-fold"><div><Bars items={l.items} /></div></div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
