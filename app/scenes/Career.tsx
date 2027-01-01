"use client";

import { useEffect, useRef, useState } from "react";
import { useScroll } from "framer-motion";
import { degrees, jobs, openCV } from "../lib/content";
import { clamp, usePinned } from "../lib/motion";
import Dialog from "../components/Dialog";

interface Stop {
  key: string;
  line: "work" | "study";
  title: string;
  place: string;
  period: string;
  points: string[];
  now: boolean;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "Mar - Jun 2026" or "2026 - Present" as a sortable start date; a bare year sorts to its end. */
const startOf = (period: string) => {
  const year = Number(period.match(/\d{4}/)?.[0] ?? 0);
  const m = MONTHS.findIndex((x) => period.startsWith(x));
  return year + (m < 0 ? 0.99 : m / 12);
};

const stops: Stop[] = [
  ...degrees.map((d): Stop => ({
    key: d.degree, line: "study", title: d.degree, place: d.institution, period: d.period,
    points: [d.gpa ? `OGPA ${d.gpa}` : "", d.highlights ?? ""].filter(Boolean), now: /present/i.test(d.period),
  })),
  ...jobs.map((j): Stop => ({
    key: j.role + j.period, line: "work", title: j.role, place: j.organization, period: j.period,
    points: j.description, now: /present/i.test(j.period),
  })),
].sort((a, b) => startOf(a.period) - startOf(b.period));

const GAP = 430; // distance between stations
const LEVEL = [0, -46, 0, 46]; // the track bends like a metro map
const yOf = (i: number) => LEVEL[i % 4];

const track = (from: number, to: number) => {
  let d = `M${from * GAP} ${yOf(from)}`;
  for (let i = from; i < to; i++) {
    const a = yOf(i), b = yOf(i + 1), x = i * GAP + GAP / 2, h = Math.abs(b - a) / 2;
    d += `L${x - h} ${a}L${x + h} ${b}L${(i + 1) * GAP} ${b}`;
  }
  return d;
};

function Card({ s, onOpen }: { s: Stop; onOpen: () => void }) {
  return (
    <button className="stop-card" onClick={onOpen} aria-label={`${s.title}, ${s.period}. Read more`}>
      <span className="stop-period">{s.period}</span>
      <span className="stop-title">{s.title}</span>
      <span className="stop-place">{s.place}</span>
      {s.points[0] && <span className="stop-point">{s.points[0]}</span>}
    </button>
  );
}

export default function Career() {
  const pinned = usePinned();
  const wrap = useRef<HTMLElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const done = useRef<SVGPathElement>(null);
  const train = useRef<SVGGElement>(null);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<Stop | null>(null);
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const last = stops.length - 1;

  useEffect(() => {
    if (!pinned) return;
    const path = done.current!, len = path.getTotalLength();
    path.style.strokeDasharray = `${len}`;
    // distance along the track for a given x
    const at = (x: number) => {
      let lo = 0, hi = len;
      for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (path.getPointAtLength(m).x < x) lo = m; else hi = m; }
      return lo;
    };
    let cur = scrollYProgress.get(), raf = 0, on = false;
    const draw = () => {
      const goal = scrollYProgress.get();
      cur += (goal - cur) * 0.14;
      if (Math.abs(goal - cur) < 1e-4) cur = goal;
      const pos = clamp((cur - 0.04) / 0.9) * last;
      const l = at(pos * GAP), p = path.getPointAtLength(l), q = path.getPointAtLength(Math.min(len, l + 6));
      path.style.strokeDashoffset = `${len - l}`;
      const ang = l > len - 6 ? 0 : (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
      train.current!.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${ang})`);
      world.current!.style.transform = `translate3d(${-pos * GAP}px,0,0)`;
      setActive(Math.round(pos));
      raf = on ? requestAnimationFrame(draw) : 0;
    };
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (on) raf = requestAnimationFrame(draw);
    });
    io.observe(wrap.current!);
    draw();
    return () => { on = false; io.disconnect(); cancelAnimationFrame(raf); };
  }, [pinned, scrollYProgress, last]);

  const goTo = (i: number) => {
    const el = wrap.current!;
    const room = el.offsetHeight - innerHeight;
    window.scrollTo({ top: el.offsetTop + room * (0.04 + (0.9 * i) / last), behavior: "smooth" });
  };
  const study = stops.flatMap((s, i) => (s.line === "study" ? [i] : []));

  return (
    <section id="experience" ref={wrap} className={pinned ? "career career-pinned" : "career"} style={pinned ? { height: `${stops.length * 42 + 100}vh` } : undefined}>
      <div className="career-stage">
        <header className="career-head wrap">
          <h2>Experience, stop by stop</h2>
          <p className="career-key">
            <span><i className="k-work" />Work</span>
            <span><i className="k-study" />Study</span>
          </p>
        </header>

        {pinned ? (
          <>
            <div className="career-view">
              <div ref={world} className="career-world">
                <svg className="career-track" aria-hidden="true">
                  <path d={track(0, last)} className="t-base" />
                  {study.length > 1 && <path d={track(study[0], study[study.length - 1])} className="t-study" transform="translate(0 15)" />}
                  <path ref={done} d={track(0, last)} className="t-done" />
                  {stops.map((s, i) => (
                    <circle key={s.key} cx={i * GAP} cy={yOf(i)} r={s.now ? 14 : 10} className={`t-stop ${s.line} ${i <= active ? "on" : ""}`} />
                  ))}
                  <g ref={train} className="t-train">
                    <rect x={-74} y={-10} width={46} height={20} rx={5} />
                    <rect x={-25} y={-10} width={50} height={20} rx={5} />
                    <path d="M28-10h22q14 0 16 10v6q0 4-4 4H28z" />
                    <path className="t-win" d="M-68-4h34v6h-34zM-19-4h38v6h-38zM34-4h14q8 0 9 6H34z" />
                  </g>
                </svg>
                {stops.map((s, i) => (
                  <div
                    key={s.key}
                    className={`stop ${s.line} ${i % 2 ? "below" : "above"} ${i === active ? "is-active" : ""} ${i < active ? "is-past" : ""} ${s.now ? "is-now" : ""}`}
                    style={{ left: i * GAP, top: yOf(i) }}
                  >
                    <Card s={s} onOpen={() => (i === active ? setOpen(s) : goTo(i))} />
                  </div>
                ))}
              </div>
            </div>
            <div className="career-foot wrap">
              <p aria-live="polite">{stops[active].period}</p>
              <div className="career-ticks">
                {stops.map((s, i) => <button key={s.key} aria-label={`Go to ${s.title}`} aria-current={i === active} onClick={() => goTo(i)} />)}
              </div>
              <button className="btn btn-line" onClick={openCV}>Download CV</button>
            </div>
          </>
        ) : (
          <ol className="career-list wrap">
            {[...stops].reverse().map((s) => (
              <li key={s.key} className={`${s.line} ${s.now ? "is-now" : ""}`}><Card s={s} onOpen={() => setOpen(s)} /></li>
            ))}
          </ol>
        )}
      </div>

      <Dialog open={!!open} onClose={() => setOpen(null)} label={open?.title ?? ""}>
        {open && (
          <div className="dlg-pad">
            <p className="dlg-meta">{open.period}</p>
            <h3 className="dlg-title">{open.title}</h3>
            <p className="dlg-place">{open.place}</p>
            <ul className="dlg-list">{open.points.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        )}
      </Dialog>
    </section>
  );
}
