"use client";

import { useEffect, useRef } from "react";
import { animate, useScroll } from "framer-motion";
import { profile, stats, openCV } from "../lib/content";
import { clamp, ramp, useStill } from "../lib/motion";
import { getAssetPath } from "../utils/assetPath";
import { useTheme } from "../context/ThemeContext";
import { markCityReady, onOpen } from "../lib/ready";
import type { City } from "./city";

const [FIRST, LAST] = profile.name.toUpperCase().split(" ");
const LAND_USE = [
  { label: "Residential", color: "var(--accent)" },
  { label: "Commercial", color: "var(--primary)" },
  { label: "Green space", color: "var(--secondary)" },
  { label: "Civic", color: "var(--civic)" },
];
const FACTS = [
  { value: stats.projectsCount, label: "spatial projects" },
  { value: stats.mappedArea, label: "mapped" },
  { value: stats.codingHours, label: "hours of spatial coding" },
  { value: stats.accuracyScore, label: "accuracy, Random Forest models" },
];

export default function Hero() {
  const wrap = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const name = useRef<HTMLHeadingElement>(null);
  const person = useRef<HTMLDivElement>(null);
  const role = useRef<HTMLDivElement>(null);
  const plan = useRef<HTMLDivElement>(null);
  const city = useRef<City | null>(null);
  const still = useStill();
  const { theme } = useTheme();
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });

  // 3D city: loaded after the text, paused when off screen
  useEffect(() => {
    let gone = false, io: IntersectionObserver | undefined, off = () => {};
    const c = canvas.current!;
    import("./city").then(({ createCity }) => {
      if (gone) return;
      try {
        city.current = createCity(c, {
          dark: document.documentElement.classList.contains("dark"),
          still: !!still,
          small: window.innerWidth < 800,
        });
      } catch {
        markCityReady();
        return; // no WebGL: the CSS sky stays
      }
      city.current.setProgress(scrollYProgress.get());
      io = new IntersectionObserver(([e]) => city.current?.setActive(e.isIntersecting));
      io.observe(c);
      off = onOpen(() => city.current?.launch());
      markCityReady();
    }).catch(markCityReady);
    const move = (e: PointerEvent) =>
      city.current?.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      gone = true;
      off();
      io?.disconnect();
      window.removeEventListener("pointermove", move);
      city.current?.dispose();
      city.current = null;
    };
  }, [still, scrollYProgress]);

  useEffect(() => city.current?.setTheme(theme === "dark"), [theme]);

  // The name slides out from behind the head, and back in with the scroll
  useEffect(() => {
    const letters = [...name.current!.querySelectorAll<HTMLElement>("[data-l]")];
    let dist: number[] = [], order: number[] = [], intro = still ? 1 : 0;
    const measure = () => {
      letters.forEach((l) => (l.style.transform = ""));
      const mid = innerWidth / 2;
      dist = letters.map((l) => {
        const r = l.getBoundingClientRect();
        return mid - (r.left + r.width / 2);
      });
      const max = Math.max(...dist.map(Math.abs));
      order = dist.map((d) => 1 - Math.abs(d) / max); // the outer letters leave first
      draw();
    };
    const draw = () => {
      const p = scrollYProgress.get();
      const k = intro * (1 - ramp(p, 0.03, 0.3));
      letters.forEach((l, i) => {
        const t = clamp(k * 1.5 - order[i] * 0.5);
        const e = 1 - Math.pow(1 - t, 3);
        l.style.transform = `translate3d(${dist[i] * (1 - e)}px,0,0)`;
        l.style.opacity = String(ramp(e, 0.02, 0.4));
      });
      const out = ramp(p, 0.26, 0.5);
      person.current!.style.transform = `translate3d(0,${out * 70}%,0) scale(${1 - out * 0.12})`;
      person.current!.style.opacity = String(1 - ramp(out, 0.55, 1));
      role.current!.style.opacity = String(1 - ramp(p, 0.1, 0.26));
      role.current!.style.visibility = p > 0.27 ? "hidden" : "";
      const show = ramp(p, 0.66, 0.82);
      plan.current!.style.opacity = String(show);
      plan.current!.style.transform = `translate3d(0,${(1 - show) * 40}px,0)`;
      plan.current!.style.visibility = show < 0.01 ? "hidden" : "";
      city.current?.setProgress(p);
    };
    measure();
    document.fonts?.ready.then(measure);
    let a: ReturnType<typeof animate> | null = null;
    const cancel = still ? () => {} : onOpen(() => {
      a = animate(0, 1, { duration: 1.9, delay: 0.3, ease: "linear", onUpdate: (v) => { intro = v; draw(); } });
    });
    const off = scrollYProgress.on("change", draw);
    let w = innerWidth;
    const onResize = () => { if (innerWidth !== w) { w = innerWidth; measure(); } };
    window.addEventListener("resize", onResize);
    return () => { cancel(); a?.stop(); off(); window.removeEventListener("resize", onResize); };
  }, [scrollYProgress, still]);

  return (
    <section id="home" ref={wrap} className="hero">
      <div className="hero-stage">
        <canvas ref={canvas} className="hero-city" aria-hidden="true" />
        <h1 ref={name} className="hero-name" aria-label={profile.name}>
          {[FIRST, LAST].map((word) => (
            <span key={word} className="hero-word" aria-hidden="true">
              {[...word].map((ch, i) => <span key={i} data-l>{ch}</span>)}
            </span>
          ))}
        </h1>
        <div ref={person} className="hero-person">
          <img src={getAssetPath("/media/portrait.webp")} alt="Shahidh Saliheen in a dark suit" width={1050} height={1104} fetchPriority="high" />
        </div>
        <div ref={role} className="hero-role">
          <p className="hero-title">{profile.title.replace(" | ", ", ")}</p>
          <div className="hero-actions">
            <a className="btn btn-solid" href="#projects">See my projects</a>
            <button className="btn btn-line" onClick={openCV}>Download CV</button>
            <a className="btn btn-line" href="#contact">Contact me</a>
          </div>
        </div>
        <div ref={plan} className="hero-plan">
          <p className="hero-statement">{profile.introduction}</p>
          <dl className="hero-facts">
            {FACTS.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
          </dl>
          <ul className="hero-legend" aria-label="Land-use colours on the plan">
            {LAND_USE.map((z) => <li key={z.label}><i style={{ background: z.color }} />{z.label}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}
