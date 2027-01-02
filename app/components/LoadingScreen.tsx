"use client";

import { useEffect, useRef, useState } from "react";
import { Compass, Database, Globe, Layers, MapPin } from "lucide-react";
import { cityReady, openSite } from "../lib/ready";
import { getAssetPath } from "../utils/assetPath";

const logs = [
  "Initializing geospatial environment...",
  "Setting coordinate system to EPSG:4326 (WGS 84)...",
  "Loading Sentinel-2 and Landsat raster tiles...",
  "Querying PostGIS spatial databases...",
  "Parsing GeoJSON vectors and network layers...",
  "Raising the city model...",
  "Systems ready. Opening the spatial portal...",
];
const icons = [Globe, Layers, Database, Compass, MapPin];
const MIN = 2400; // shortest time on screen, ms
const MAX = 7000; // open anyway after this, even on a slow connection
const OPEN = 1250; // length of the opening, ms

/**
 * Shown while the page loads. layout.tsx adds "is-loading" before first paint; without that class
 * (no JavaScript, reduced motion, or a direct link to a project) the site shows straight away.
 * It ends with the radar circle opening onto the hero.
 */
export default function LoadingScreen() {
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const [pct, setPct] = useState(0);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("is-loading")) return;
    let raf = 0, real = false, p = 0, last = performance.now(), opening = 0;
    const start = last;
    const photo = new Image();
    photo.src = getAssetPath("/media/portrait.webp");
    Promise.all([cityReady, photo.decode().catch(() => {}), document.fonts?.ready]).then(() => { real = true; });

    const tick = (now: number) => {
      const dt = Math.min(60, now - last), age = now - start;
      last = now;
      if (!opening) {
        const ok = real || age > MAX;
        // runs at its own pace, but holds near the end until everything is really ready
        p = Math.min(ok ? 1 : 0.92, p + dt / MIN);
        bar.current!.style.transform = `scaleX(${p})`;
        setPct(Math.floor(p * 100));
        if (p >= 1) opening = now + 260;
      } else if (now >= opening) {
        const t = Math.min(1, (now - opening) / OPEN);
        if (body.current!.style.pointerEvents !== "none") {
          body.current!.style.pointerEvents = "none";
          openSite();
        }
        const full = Math.hypot(innerWidth, innerHeight) / 2 + 40;
        const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const r = full * e;
        root.current!.style.setProperty("--hole", `${r}px`);
        ring.current!.style.transform = `translate(-50%,-50%) scale(${r / 150})`;
        ring.current!.style.opacity = String(Math.min(1, t * 8) * (1 - t * 0.6));
        body.current!.style.opacity = String(Math.max(0, 1 - t * 4));
        body.current!.style.transform = `scale(${1 + t * 0.5})`;
        if (t >= 1) {
          html.classList.remove("is-loading");
          setGone(true);
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (gone) return null;
  const step = Math.min(logs.length - 1, Math.floor((pct / 100) * logs.length));
  const Icon = icons[step % icons.length];

  return (
    <div className="loader" role="status" aria-label="Loading the portfolio">
      <div ref={root} className="loader-cover">
        <div className="loader-radar" aria-hidden="true"><i /><i /><i /><b /></div>
        <div ref={body} className="loader-body" aria-hidden="true">
          <span className="loader-icon" key={step}><Icon size={32} /></span>
          <p className="loader-name">Shahidh MS</p>
          <p className="loader-portal">Spatial Portal</p>
          <p className="loader-sub">Geographic Information Systems • Urban Analytics</p>
          <span className="loader-bar"><i ref={bar} /></span>
          <div className="loader-log">
            <p><i />$ cat /sys/gis/boot.log</p>
            <p key={step} className="loader-line">&gt; {logs[step]}</p>
            <p>Progress: {pct}% | EPSG:4326 | LatLng: 6.927, 79.861</p>
          </div>
        </div>
      </div>
      <div ref={ring} className="loader-ring" aria-hidden="true" />
    </div>
  );
}
