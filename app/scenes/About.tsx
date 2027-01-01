"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { profile } from "../lib/content";

function Word({ text, at, p }: { text: string; at: [number, number]; p: MotionValue<number> }) {
  const opacity = useTransform(p, at, [0.16, 1]);
  return <motion.span style={{ opacity }}>{text} </motion.span>;
}

/** The planning philosophy lights up word by word as you read down. */
export default function About() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = profile.philosophy.split(" ");
  const [lead, more] = profile.bio.split("\n\n");

  return (
    <section id="about" className="about wrap">
      <p ref={ref} className="about-quote">
        {words.map((w, i) => (
          <Word key={i} text={w} p={scrollYProgress} at={[i / words.length, Math.min(1, (i + 3) / words.length)]} />
        ))}
      </p>
      <div className="about-body">
        <h2>About me</h2>
        <div className="about-text">
          <p>{lead}</p>
          <p>{more}</p>
        </div>
        <div className="about-side">
          <h3>Training</h3>
          <p>{profile.academicBackground}</p>
          <h3>Where I am heading</h3>
          <p>{profile.careerGoals}</p>
        </div>
      </div>
    </section>
  );
}
