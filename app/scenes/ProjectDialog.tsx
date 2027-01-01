"use client";

import { useEffect, useState, type ReactNode } from "react";
import Dialog from "../components/Dialog";
import { onPhotoError, openAlbum, projects, type Project } from "../lib/content";
import { getAssetPath, media } from "../utils/assetPath";

const fallback = onPhotoError(getAssetPath("/media/city.webp"));

/** Turns **bold** in the project text into real bold. */
const rich = (t: string): ReactNode[] => t.split("**").map((s, i) => (i % 2 ? <strong key={i}>{s}</strong> : s));

export default function ProjectDialog() {
  const [p, setP] = useState<Project | null>(null);

  useEffect(() => {
    const open = (id: string) => setP(projects.find((x) => x.id === id) ?? null);
    const byEvent = (e: Event) => open((e as CustomEvent<{ id: string }>).detail.id);
    // links such as #pettah-heritage-regeneration open that project
    const byHash = () => {
      const id = location.hash.slice(1);
      if (projects.some((x) => x.id === id)) open(id);
    };
    byHash();
    window.addEventListener("open-project", byEvent);
    window.addEventListener("hashchange", byHash);
    return () => { window.removeEventListener("open-project", byEvent); window.removeEventListener("hashchange", byHash); };
  }, []);

  const close = () => {
    setP(null);
    if (projects.some((x) => `#${x.id}` === location.hash)) history.replaceState(null, "", location.pathname + location.search);
  };
  const isVideo = (u: string) => /\.(mp4|webm)$/.test(u);
  const has = (u?: string) => !!u && u !== "#";

  return (
    <Dialog open={!!p} onClose={close} label={p?.title ?? ""} wide>
      {p && (
        <article>
          <div className="pd-hero">
            {isVideo(p.imageUrl)
              ? <video src={getAssetPath("/media/yolo_loop.mp4")} poster={media(p.imageUrl)} autoPlay muted loop playsInline controls />
              : <img src={media(p.imageUrl)} alt={p.title} onError={fallback} />}
          </div>
          <div className="dlg-pad">
            <p className="dlg-meta">{p.category}</p>
            <h3 className="dlg-title">{p.title}</h3>
            <dl className="pd-facts">
              <div><dt>Place</dt><dd>{p.location.name}</dd></div>
              <div><dt>Period</dt><dd>{p.stats.timeRange ?? "Not listed"}</dd></div>
              <div><dt>Scope</dt><dd>{p.stats.areaMapped ?? "Not listed"}</dd></div>
            </dl>
            <div className="pd-cols">
              <div className="pd-text">{p.description.split("\n\n").map((t, i) => <p key={i}>{rich(t)}</p>)}</div>
              <div>
                <h4>What came out of it</h4>
                <ul className="dlg-list">{p.outcomes.map((o) => <li key={o}>{o}</li>)}</ul>
              </div>
            </div>
            <h4>Tools</h4>
            <p className="pd-tools">{p.tools.map((t) => <span key={t}>{t}</span>)}</p>
            {p.stats.datasets && <><h4>Data</h4><p className="pd-data">{p.stats.datasets}</p></>}
            <div className="pd-links">
              {p.galleryLinks?.map((g) => <button key={g.id} className="btn btn-solid" onClick={() => { close(); openAlbum(g.id); }}>{g.label}</button>)}
              {has(p.reportLink) && <a className="btn btn-line" href={getAssetPath(p.reportLink)} target="_blank" rel="noopener noreferrer">{isVideo(p.reportLink) ? "Watch sample video" : "Read the report"}</a>}
              {has(p.panelLink) && <a className="btn btn-line" href={getAssetPath(p.panelLink)} target="_blank" rel="noopener noreferrer">View final panel</a>}
              {has(p.customLink) && <a className="btn btn-line" href={getAssetPath(p.customLink)} target="_blank" rel="noopener noreferrer">{p.customLinkLabel ?? "Open link"}</a>}
              {has(p.githubLink) && <a className="btn btn-line" href={p.githubLink} target="_blank" rel="noopener noreferrer">View code</a>}
            </div>
          </div>
        </article>
      )}
    </Dialog>
  );
}
