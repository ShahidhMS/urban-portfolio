"use client";

import { useEffect, useRef, useState } from "react";
import { useScroll } from "framer-motion";
import { SL_PATH, SL_VIEWBOX, project } from "../../data/sriLanka";
import { firstSentence, onPhotoError, openProject, projects } from "../lib/content";
import { clamp, usePinned } from "../lib/motion";
import { getAssetPath, media } from "../utils/assetPath";

const fallback = onPhotoError(getAssetPath("/media/city.webp"));

const last = projects.length - 1;
const inMap = (i: number) => {
  const { lat, lng } = projects[i].location;
  return lat > 5.5 && lat < 10.2 && lng > 79 && lng < 82.5;
};
const coord = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(3)}° ${v < 0 ? neg : pos}`;

function Shot({ i, eager }: { i: number; eager?: boolean }) {
  const p = projects[i];
  return p.imageUrl.endsWith(".mp4")
    ? <video src={getAssetPath("/media/yolo_loop.mp4")} poster={media(p.imageUrl, "sm")} muted loop playsInline autoPlay preload="none" />
    : <img src={media(p.imageUrl, eager ? "lg" : "sm")} alt="" onError={fallback} loading={eager ? "eager" : "lazy"} decoding="async" />;
}

export default function Flight() {
  const pinned = usePinned();
  const wrap = useRef<HTMLElement>(null);
  const panels = useRef<(HTMLButtonElement | null)[]>([]);
  const floor = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });

  useEffect(() => {
    if (!pinned) return;
    const cv = floor.current!, ctx = cv.getContext("2d")!;
    let W = 0, H = 0, on = false, raf = 0, cur = scrollYProgress.get(), prev = NaN, seen = -1;
    const size = () => {
      const d = Math.min(devicePixelRatio, 1.5);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * d; cv.height = H * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      prev = NaN;
    };
    const grid = (a: number) => {
      const css = getComputedStyle(document.documentElement);
      const teal = css.getPropertyValue("--secondary"), blue = css.getPropertyValue("--primary"), org = css.getPropertyValue("--accent");
      ctx.clearRect(0, 0, W, H);
      const hy = H * 0.47, f = H * 0.9, off = (a * 7) % 1, cx = W / 2;
      for (const side of [1, -0.62]) {
        const Y = (z: number) => hy + (side * f * 0.62) / z;
        ctx.strokeStyle = blue;
        for (let k = 0; k < 26; k++) {
          const z = 0.5 + (k + 1 - off) * 0.42;
          ctx.globalAlpha = clamp(1 - z / 11) * (side > 0 ? 0.85 : 0.3);
          ctx.beginPath(); ctx.moveTo(0, Y(z)); ctx.lineTo(W, Y(z)); ctx.stroke();
        }
        for (let x = -14; x <= 14; x++) {
          const g = ctx.createLinearGradient(0, Y(0.9), 0, Y(11));
          const route = side > 0 && (x === -1 || x === 1);
          g.addColorStop(0, route ? teal : blue); g.addColorStop(1, "transparent");
          ctx.strokeStyle = g; ctx.globalAlpha = route ? 0.95 : side > 0 ? 0.8 : 0.3; ctx.lineWidth = route ? 2 : 1;
          ctx.beginPath(); ctx.moveTo(cx + (x * f * 0.55) / 0.5, Y(0.5)); ctx.lineTo(cx + (x * f * 0.55) / 11, Y(11)); ctx.stroke();
        }
        ctx.lineWidth = 1;
      }
      // dashed centre line of the route
      ctx.fillStyle = org;
      for (let k = 0; k < 22; k++) {
        const z0 = 0.5 + (k + 1 - off) * 0.42, z1 = z0 + 0.17, y = (z: number) => hy + (f * 0.62) / z, w = (z: number) => 5 / z;
        ctx.globalAlpha = clamp(1 - z0 / 9);
        ctx.beginPath(); ctx.moveTo(cx - w(z0), y(z0)); ctx.lineTo(cx + w(z0), y(z0)); ctx.lineTo(cx + w(z1), y(z1)); ctx.lineTo(cx - w(z1), y(z1)); ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    const draw = () => {
      raf = on ? requestAnimationFrame(draw) : 0;
      const goal = scrollYProgress.get();
      cur += (goal - cur) * 0.13;
      if (Math.abs(goal - cur) < 5e-5) cur = goal;
      if (cur === prev) return;
      prev = cur;
      // hold on each project, then travel to the next
      const t = clamp((cur - 0.02) / 0.95) * last, n = Math.floor(t), q = clamp((t - n - 0.24) / 0.52);
      const a = n + q * q * (3 - 2 * q);
      panels.current.forEach((el, i) => {
        if (!el) return;
        const d = i - a, side = i % 2 ? 1 : -1;
        const show = d > -0.75 && d < 3.4;
        el.style.visibility = show ? "visible" : "hidden";
        if (!show) return;
        const x = d >= 0 ? side * Math.min(d, 1.5) * W * 0.62 : side * -d * W * 0.85;
        const z = d >= 0 ? -d * 1150 : -d * 760;
        el.style.transform = `translate(-50%,-50%) translate3d(${x}px,${-Math.max(0, d) * 26}px,${z}px) rotateY(${clamp(-side * d * 24, -34, 34)}deg)`;
        el.style.opacity = String(d >= 0 ? clamp(1.25 - d * 0.36) : clamp(1 + d * 1.5));
        el.style.zIndex = String(50 - Math.round(d * 10));
        el.tabIndex = Math.abs(d) < 0.5 ? 0 : -1;
      });
      const near = Math.round(a);
      if (near !== seen) { seen = near; setActive(near); }
      grid(a);
    };
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (on) { prev = NaN; raf = requestAnimationFrame(draw); }
    });
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    size();
    io.observe(wrap.current!);
    draw();
    return () => { on = false; io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); };
  }, [pinned, scrollYProgress]);

  const goTo = (i: number) => {
    const el = wrap.current!, n = clamp(i, 0, last);
    window.scrollTo({ top: el.offsetTop + (el.offsetHeight - innerHeight) * (0.02 + (0.95 * n) / last), behavior: "smooth" });
  };

  if (!pinned)
    return (
      <section id="projects" ref={wrap} className="reel">
        <h2 className="wrap">Projects</h2>
        <div className="reel-row" tabIndex={0} role="group" aria-label="Projects, swipe sideways">
          {projects.map((p, i) => (
            <button key={p.id} className="reel-card" onClick={() => openProject(p.id)}>
              <span className="reel-img"><Shot i={i} /></span>
              <span className="reel-cat">{p.category}</span>
              <span className="reel-title">{p.title}</span>
              <span className="reel-place">{p.location.name}</span>
            </button>
          ))}
        </div>
      </section>
    );

  const p = projects[active];
  const pin = inMap(active) ? project(p.location.lat, p.location.lng) : null;

  return (
    <section id="projects" ref={wrap} className="flight" style={{ height: `${projects.length * 64 + 60}vh` }}>
      <div className="flight-stage">
        <canvas ref={floor} className="flight-floor" aria-hidden="true" />
        <div className="flight-space">
          {projects.map((pr, i) => (
            <button key={pr.id} ref={(el) => { panels.current[i] = el; }} className="panel" onClick={() => openProject(pr.id)} aria-label={`Open ${pr.title}`}>
              <Shot i={i} eager={Math.abs(i - active) < 3} />
            </button>
          ))}
        </div>

        <div className="flight-top wrap">
          <h2>Projects</h2>
          <a href="#all-projects" className="flight-skip">Skip to the full list</a>
        </div>

        <div className="flight-info wrap">
          <div className="flight-map">
            <svg viewBox={SL_VIEWBOX} role="img" aria-label={`Project location: ${p.location.name}`}>
              <path d={SL_PATH} className="m-land" />
              {projects.map((q, i) => inMap(i) && <circle key={q.id} {...{ cx: project(q.location.lat, q.location.lng).x, cy: project(q.location.lat, q.location.lng).y }} r={4.5} className="m-dot" />)}
              <g className="m-pin" style={{ transform: pin ? `translate(${pin.x}px,${pin.y}px)` : "translate(232px,300px)", opacity: pin ? 1 : 0 }}>
                <circle r={22} className="m-pulse" /><circle r={9} />
              </g>
            </svg>
            <p><b>{p.location.name}</b><span>{coord(p.location.lat, "N", "S")}, {coord(p.location.lng, "E", "W")}</span></p>
          </div>
          <div className="flight-text" key={p.id}>
            <p className="flight-cat">{p.category}</p>
            <h3>{p.title}</h3>
            <p className="flight-sum">{firstSentence(p.description)}</p>
          </div>
          <div className="flight-nav">
            <p>{active + 1} of {projects.length}</p>
            <div>
              <button className="round" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Previous project">←</button>
              <button className="round" onClick={() => goTo(active + 1)} disabled={active === last} aria-label="Next project">→</button>
            </div>
            <button className="btn btn-solid" onClick={() => openProject(p.id)}>View details</button>
          </div>
        </div>
      </div>
    </section>
  );
}
