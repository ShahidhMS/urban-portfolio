"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Search } from "lucide-react";
import { onPhotoError, openProject, projects } from "../lib/content";
import { getAssetPath, media } from "../utils/assetPath";

const WorldMap = dynamic(() => import("../components/WorldMap"), { ssr: false, loading: () => <div className="map-box" /> });
const fallback = onPhotoError(getAssetPath("/media/city.webp"));
const categories = ["All", ...new Set(projects.map((p) => p.category))];

export default function ProjectIndex() {
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [hover, setHover] = useState<string | null>(null);
  const peek = useRef<HTMLDivElement>(null);
  const needle = q.trim().toLowerCase();
  const list = projects.filter((p) =>
    (cat === "All" || p.category === cat) &&
    (!needle || [p.title, p.description, p.location.name, ...p.tools].some((t) => t.toLowerCase().includes(needle))));

  return (
    <section id="all-projects" className="index wrap">
      <div className="index-head">
        <h2>All projects</h2>
        <label className="index-search">
          <Search size={16} aria-hidden="true" />
          <input id="project-search" type="search" placeholder="Search by tool, place or topic" aria-label="Search projects" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>
      <div className="chips" role="group" aria-label="Filter by category">
        {categories.map((c) => <button key={c} className="chip" aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>)}
      </div>

      <ul
        className="rows"
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse" || !peek.current) return;
          peek.current.style.transform = `translate3d(${Math.min(e.clientX + 28, innerWidth - 340)}px,${Math.min(e.clientY - 100, innerHeight - 230)}px,0)`;
        }}
        onPointerLeave={() => setHover(null)}
      >
        {list.map((p) => (
          <li key={p.id}>
            <button onClick={() => openProject(p.id)} onPointerEnter={(e) => e.pointerType === "mouse" && setHover(p.id)}>
              <img src={media(p.imageUrl, "sm")} alt="" loading="lazy" onError={fallback} />
              <span className="row-title">{p.title}</span>
              <span className="row-cat">{p.category}</span>
              <span className="row-time">{p.stats.timeRange}</span>
            </button>
          </li>
        ))}
        {!list.length && <li className="rows-none">No project matches that. Try another word, or choose All.</li>}
      </ul>
      <div ref={peek} className={`peek ${hover ? "on" : ""}`} aria-hidden="true">
        {hover && <img key={hover} src={media(projects.find((p) => p.id === hover)?.imageUrl, "sm")} alt="" onError={fallback} />}
      </div>

      <h3 className="map-title">Where the work is</h3>
      <WorldMap />
    </section>
  );
}
