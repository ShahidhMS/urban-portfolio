"use client";

import { useEffect, useState } from "react";
import { motion, useScroll } from "framer-motion";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { openCV } from "../lib/content";
import { getAssetPath } from "../utils/assetPath";

const items = [
  { name: "About", id: "about" },
  { name: "Experience", id: "experience" },
  { name: "Skills", id: "skills" },
  { name: "Projects", id: "projects" },
  { name: "Gallery", id: "gallery" },
  { name: "Contact", id: "contact" },
];

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { scrollYProgress } = useScroll();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [here, setHere] = useState("");

  useEffect(() => {
    const on = () => {
      setSolid(scrollY > 20);
      const mid = innerHeight * 0.45;
      let cur = "";
      for (const { id } of items) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < mid) cur = id;
      }
      setHere(cur);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);

  return (
    <header className={`nav ${solid || open ? "solid" : ""}`}>
      <div className="nav-in">
        <a href="#home" className="nav-logo" onClick={() => setOpen(false)}>
          <img src={getAssetPath("/media/logo-mark.webp")} alt="" width={36} height={40} />
          <span>Shahidh Saliheen</span>
        </a>
        <nav id="site-menu" className={open ? "open" : ""} aria-label="Main">
          {items.map((i) => (
            <a key={i.id} href={`#${i.id}`} aria-current={here === i.id ? "true" : undefined} onClick={() => setOpen(false)}>{i.name}</a>
          ))}
          <button className="btn btn-line nav-cv" onClick={() => { setOpen(false); openCV(); }}>Download CV</button>
        </nav>
        <button className="nav-btn" onClick={toggleTheme} aria-label={theme === "dark" ? "Use light colours" : "Use dark colours"}>
          {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
        </button>
        <button className="nav-btn nav-menu" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="site-menu" aria-label="Menu">
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      <motion.i className="nav-progress" style={{ scaleX: scrollYProgress }} />
    </header>
  );
}
