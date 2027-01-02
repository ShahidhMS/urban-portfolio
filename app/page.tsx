"use client";

import { useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import LoadingScreen from "./components/LoadingScreen";
import CVDownloadModal from "./components/CVDownloadModal";
import Hero from "./scenes/Hero";
import About from "./scenes/About";
import Career from "./scenes/Career";
import Skills from "./scenes/Skills";
import Flight from "./scenes/Flight";
import ProjectIndex from "./scenes/ProjectIndex";
import Gallery from "./scenes/Gallery";
import Recognition from "./scenes/Recognition";
import Contact from "./scenes/Contact";
import ProjectDialog from "./scenes/ProjectDialog";

export default function Home() {
  const [cv, setCv] = useState(false);
  useEffect(() => {
    const open = () => setCv(true);
    window.addEventListener("open-cv-modal", open);
    return () => window.removeEventListener("open-cv-modal", open);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <LoadingScreen />
      <div className="site">
        <Navbar />
        <main>
          <Hero />
          <About />
          <Career />
          <Skills />
          <Flight />
          <ProjectIndex />
          <Gallery />
          <Recognition />
          <Contact />
        </main>
        <Footer />
      </div>
      <ProjectDialog />
      <CVDownloadModal isOpen={cv} onClose={() => setCv(false)} />
    </MotionConfig>
  );
}
