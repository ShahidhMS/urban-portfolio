"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import Dialog from "../components/Dialog";
import { albums, type Album } from "../lib/content";
import { media } from "../utils/assetPath";

const N = albums.length, STEP = 360 / N;
const mod = (a: number, n: number) => ((a % n) + n) % n;

/** A turning display ring of map sheets and 3D models. Drag it, use the arrows, or click a sheet. */
export default function Gallery() {
  const ring = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const s = useRef({ rot: 0, goal: 0, drag: false, moved: 0, x: 0, hover: false, play: true });
  const [front, setFront] = useState(0);
  const [play, setPlay] = useState(true);
  const [open, setOpen] = useState<Album | null>(null);
  const [shot, setShot] = useState(0);
  const still = useReducedMotion();
  const shots = open?.mediaGroup?.length ? open.mediaGroup : open ? [open.imageUrl] : [];

  useEffect(() => {
    const el = ring.current!;
    let raf = 0, on = false, last = 0, seen = -1;
    const tick = (t: number) => {
      raf = on ? requestAnimationFrame(tick) : 0;
      const dt = Math.min(0.05, (t - last) / 1000 || 0), v = s.current;
      last = t;
      if (v.play && !still && !v.drag && !v.hover && !document.querySelector("dialog[open]")) v.goal -= dt * 7;
      v.rot += (v.goal - v.rot) * (still ? 1 : 1 - Math.exp(-dt * 8));
      el.style.transform = `translateZ(calc(var(--r) * -1)) rotateY(${v.rot}deg)`;
      cards.current.forEach((c, i) => {
        if (!c) return;
        const a = Math.abs(mod(v.rot + i * STEP + 180, 360) - 180);
        c.style.setProperty("--dim", String(Math.min(0.78, a / 120)));
        c.tabIndex = a < 60 ? 0 : -1;
      });
      const f = mod(Math.round(-v.rot / STEP), N);
      if (f !== seen) { seen = f; setFront(f); }
    };
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting; cancelAnimationFrame(raf);
      if (on) { last = 0; raf = requestAnimationFrame(tick); }
    });
    io.observe(el.parentElement!);
    return () => { on = false; io.disconnect(); cancelAnimationFrame(raf); };
  }, [still]);

  const turn = useCallback((d: number) => { const v = s.current; v.goal = (Math.round(v.goal / STEP) - d) * STEP; }, []);
  const toggle = () => { s.current.play = !s.current.play; setPlay(s.current.play); };

  useEffect(() => {
    const show = (id: number, index = 0) => {
      const a = albums.find((g) => g.id === id);
      if (a) { setOpen(a); setShot(index); }
    };
    const byEvent = (e: Event) => { const d = (e as CustomEvent<{ id: number; index?: number }>).detail; show(d.id, d.index); };
    const byHash = () => { const m = location.hash.match(/^#gallery-item-(\d+)$/); if (m) show(+m[1]); };
    byHash();
    window.addEventListener("open-gallery-item", byEvent);
    window.addEventListener("hashchange", byHash);
    return () => { window.removeEventListener("open-gallery-item", byEvent); window.removeEventListener("hashchange", byHash); };
  }, []);

  const step = useCallback((d: number) => setShot((i) => mod(i + d, shots.length || 1)), [shots.length]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, step]);
  useEffect(() => { document.getElementById(`thumb-${shot}`)?.scrollIntoView({ block: "nearest", inline: "center" }); }, [shot]);

  const close = () => {
    setOpen(null);
    if (location.hash.startsWith("#gallery-item-")) history.replaceState(null, "", location.pathname + location.search);
  };

  return (
    <section id="gallery" className="gallery">
      <h2 className="wrap">Maps and 3D models</h2>
      <div
        className="ring-view"
        onPointerDown={(e) => { const v = s.current; v.drag = true; v.moved = 0; v.x = e.clientX; }}
        onPointerMove={(e) => {
          const v = s.current;
          v.hover = e.pointerType === "mouse";
          if (!v.drag) return;
          const dx = e.clientX - v.x; v.x = e.clientX; v.moved += Math.abs(dx); v.goal += dx * 0.16;
        }}
        onPointerUp={() => { s.current.drag = false; }}
        onPointerCancel={() => { s.current.drag = false; }}
        onPointerLeave={() => { s.current.drag = false; s.current.hover = false; }}
      >
        <div className="ring-disc" aria-hidden="true" />
        <div ref={ring} className="ring">
          {albums.map((a, i) => (
            <button
              key={a.id}
              ref={(el) => { cards.current[i] = el; }}
              className="ring-card"
              style={{ transform: `rotateY(${i * STEP}deg) translateZ(var(--r))` }}
              aria-label={`Open ${a.title}, ${a.mediaGroup?.length ?? 1} images`}
              onClick={() => { if (s.current.moved < 8) { setOpen(a); setShot(0); } }}
            >
              <img src={media(a.imageUrl, "sm")} alt="" draggable={false} />
            </button>
          ))}
        </div>
      </div>
      <div className="ring-foot wrap">
        <div>
          <p className="ring-title">{albums[front].title}</p>
          <p className="ring-sub">{albums[front].category}, {albums[front].mediaGroup?.length ?? 1} images</p>
        </div>
        <div className="ring-ctl">
          <button className="round" onClick={() => turn(-1)} aria-label="Previous album">←</button>
          <button className="round" onClick={() => turn(1)} aria-label="Next album">→</button>
          {!still && <button className="round" onClick={toggle} aria-label={play ? "Stop turning" : "Start turning"}>{play ? <Pause size={15} /> : <Play size={15} />}</button>}
          <button className="btn btn-solid" onClick={() => { setOpen(albums[front]); setShot(0); }}>Open album</button>
        </div>
      </div>

      <Dialog open={!!open} onClose={close} label={open?.title ?? ""} wide className="dlg-shots">
        {open && (
          <>
            <div className="shots">
              <img key={shots[shot]} src={media(shots[shot])} alt={`${open.title}, image ${shot + 1} of ${shots.length}`} />
              {shots.length > 1 && (
                <>
                  <button className="round shots-prev" onClick={() => step(-1)} aria-label="Previous image">←</button>
                  <button className="round shots-next" onClick={() => step(1)} aria-label="Next image">→</button>
                </>
              )}
            </div>
            {shots.length > 1 && (
              <div className="thumbs">
                {shots.map((u, i) => (
                  <button key={u} id={`thumb-${i}`} aria-label={`Image ${i + 1}`} aria-current={i === shot} onClick={() => setShot(i)}>
                    <img src={media(u, "sm")} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
            <div className="dlg-pad">
              <p className="dlg-meta">{open.category}, image {shot + 1} of {shots.length}</p>
              <h3 className="dlg-title">{open.title}</h3>
              <p>{open.description}</p>
            </div>
          </>
        )}
      </Dialog>
    </section>
  );
}
