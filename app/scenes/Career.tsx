"use client";

import { useEffect, useRef, useState } from "react";
import { useScroll } from "framer-motion";
import { degrees, jobs, openCV } from "../lib/content";
import { clamp, usePinned } from "../lib/motion";
import Dialog from "../components/Dialog";
import { Chibi, kindOf, Props, type Kind, type Mode } from "./Chibi";

interface Stop {
  key: string;
  line: "work" | "study";
  title: string;
  place: string;
  period: string;
  points: string[];
  now: boolean;
  kind: Kind;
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
    points: [d.gpa ? `OGPA ${d.gpa}` : "", d.highlights ?? ""].filter(Boolean), now: /present/i.test(d.period), kind: kindOf(d.degree),
  })),
  ...jobs.map((j): Stop => ({
    key: j.role + j.period, line: "work", title: j.role, place: j.organization, period: j.period,
    points: j.description, now: /present/i.test(j.period), kind: kindOf(j.role),
  })),
].sort((a, b) => startOf(a.period) - startOf(b.period));

const GAP = 430; // distance between stations
const LEVEL = [0, -24, 0, 24]; // the track bends like a metro map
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
  const runner = useRef<SVGSVGElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const [mode, setMode] = useState<Mode>("run");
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
    let cur = scrollYProgress.get(), raf = 0, on = false, was = NaN, still = 0, face = 1;
    const draw = () => {
      const goal = scrollYProgress.get();
      cur += (goal - cur) * 0.14;
      if (Math.abs(goal - cur) < 1e-4) cur = goal;
      // he stays a while at each stop, then runs to the next one
      const t = clamp((cur - 0.04) / 0.9) * last, n = Math.floor(t), q = clamp((t - n - 0.3) / 0.4);
      const pos = n + q * q * (3 - 2 * q);
      const l = at(pos * GAP), p = path.getPointAtLength(l);
      path.style.strokeDashoffset = `${len - l}`;
      const step = Number.isNaN(was) ? 0 : (pos - was) * GAP;
      was = pos;
      const near = Math.round(pos), there = Math.abs(pos - near) < 0.06;
      still = Math.abs(step) < 0.35 ? still + 1 : 0;
      // at work once he has arrived; running whenever he is between stops
      const working = there && still > 5;
      if (working) face = 1;
      else if (Math.abs(step) > 0.35) face = step < 0 ? -1 : 1;
      runner.current!.style.transform = `translate3d(${p.x}px,${p.y - 5}px,0) scaleX(${face})`;
      world.current!.style.transform = `translate3d(${-pos * GAP}px,0,0)`;
      setActive(near);
      setMode(working || (there && still > 0 && !on) ? stops[near].kind : there && still > 0 ? (m) => m : still > 20 ? "wave" : "run");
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

  // phones: each small scene plays only while it is on screen
  useEffect(() => {
    if (pinned || !list.current) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("live", e.isIntersecting)), { threshold: 0.4 });
    [...list.current.children].forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, [pinned]);

  const goTo = (i: number) => {
    const el = wrap.current!;
    const room = el.offsetHeight - innerHeight;
    window.scrollTo({ top: el.offsetTop + room * (0.04 + (0.9 * i) / last), behavior: "smooth" });
  };
  const study = stops.flatMap((s, i) => (s.line === "study" ? [i] : []));

  return (
    <section id="experience" ref={wrap} className={pinned ? "career career-pinned" : "career"} style={pinned ? { height: `${stops.length * 54 + 100}vh` } : undefined}>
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
                </svg>
                {stops.map((s, i) => (
                  <svg key={s.key} className="stage" style={{ left: i * GAP, top: yOf(i) - 5 }} aria-hidden="true">
                    <g><g className={`stage-props ${i === active ? (mode === s.kind ? "live" : "") : i < active ? "past" : ""}`}><Props kind={s.kind} /></g></g>
                  </svg>
                ))}
                <svg ref={runner} className="stage runner" style={{ left: 0, top: 0 }} aria-hidden="true"><g><Chibi mode={mode} /></g></svg>
                {stops.map((s, i) => (
                  <div
                    key={s.key}
                    className={`stop ${s.line} below ${i === active ? "is-active" : ""} ${i < active ? "is-past" : ""} ${s.now ? "is-now" : ""}`}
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
          <ol ref={list} className="career-list wrap">
            {[...stops].reverse().map((s) => (
              <li key={s.key} className={`${s.line} ${s.now ? "is-now" : ""}`}>
                <svg className="mini" viewBox="0 0 300 190" aria-hidden="true"><g transform="translate(112 184)"><Props kind={s.kind} /><Chibi mode={s.kind} /></g></svg>
                <Card s={s} onOpen={() => setOpen(s)} />
              </li>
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
