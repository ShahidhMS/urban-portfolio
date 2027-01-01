"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { SL_PATH, SL_VIEWBOX, project } from "../../data/sriLanka";
import { Github, Linkedin } from "../components/Icons";
import { openCV, profile } from "../lib/content";
import { getAssetPath } from "../utils/assetPath";

const NEEDS = ["GIS analysis", "Remote sensing", "Urban design", "3D visualisation", "Transport planning", "Research", "Something else"];
const home = project(6.7967, 79.9007); // University of Moratuwa

export default function Contact() {
  const [needs, setNeeds] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [time, setTime] = useState("");

  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Colombo", hour: "2-digit", minute: "2-digit" }));
    tick();
    const t = setInterval(tick, 20000);
    return () => clearInterval(t);
  }, []);

  const fail = (m: string) => { setStatus("error"); setError(m); };
  const edit = (set: (v: string) => void) => (e: { target: { value: string } }) => { set(e.target.value); if (status !== "sending") setStatus("idle"); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return fail("Please add your name, email and a short message.");
    if (!/\S+@\S+\.\S+/.test(email)) return fail("That email address looks incomplete. Please check it.");
    setStatus("sending");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY || "20182cff-c06c-4818-9094-ec5e796c45f2",
          name, email,
          message: needs.length ? `Looking for: ${needs.join(", ")}\n\n${message}` : message,
          subject: `New Portfolio Message from ${name}`,
          from_name: "Shahidh Saliheen Portfolio",
        }),
      });
      const out = await res.json();
      if (!out.success) return fail(out.message || `The message did not go through. Please email ${profile.email}.`);
      setStatus("sent"); setName(""); setEmail(""); setMessage(""); setNeeds([]);
    } catch {
      fail(`The message did not go through. Check your connection, or email ${profile.email}.`);
    }
  };

  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* the address is on screen */ }
  };

  return (
    <section id="contact" className="contact wrap">
      <h2>Let&apos;s plan something</h2>
      <div className="contact-panel">
        <div className="contact-me">
          <svg viewBox={SL_VIEWBOX} className="contact-map" aria-hidden="true">
            <path d={SL_PATH} className="m-land" />
            <g className="m-pin" style={{ transform: `translate(${home.x}px,${home.y}px)` }}><circle r={22} className="m-pulse" /><circle r={9} /></g>
          </svg>
          <div className="contact-who">
            <img src={getAssetPath("/media/avatar.webp")} alt="" width={64} height={64} />
            <p><b>{profile.name}</b><span>University of Moratuwa, Sri Lanka{time && `, ${time} now`}</span></p>
          </div>
          <div className="contact-ways">
            <p><a href={`mailto:${profile.email}`}>{profile.email}</a>
              <button onClick={copy} aria-label="Copy email address">{copied ? <Check size={16} /> : <Copy size={16} />}</button></p>
            {profile.phone && <p><a href={`tel:${profile.phone.replace(/\s/g, "")}`}>{profile.phone}</a></p>}
          </div>
          <div className="contact-links">
            <a className="btn btn-line" href={profile.socialLinks.linkedin} target="_blank" rel="noopener noreferrer"><Linkedin size={16} />LinkedIn</a>
            <a className="btn btn-line" href={profile.socialLinks.github} target="_blank" rel="noopener noreferrer"><Github size={16} />GitHub</a>
            <button className="btn btn-line" onClick={openCV}>CV</button>
          </div>
        </div>

        <form onSubmit={submit} noValidate>
          <fieldset>
            <legend>What do you need?</legend>
            <div className="chips">
              {NEEDS.map((n) => (
                <button type="button" key={n} className="chip" aria-pressed={needs.includes(n)} onClick={() => setNeeds((v) => (v.includes(n) ? v.filter((x) => x !== n) : [...v, n]))}>{n}</button>
              ))}
            </div>
          </fieldset>
          <div className="two">
            <label>Your name<input id="name" autoComplete="name" value={name} onChange={edit(setName)} /></label>
            <label>Email<input id="email" type="email" autoComplete="email" value={email} onChange={edit(setEmail)} /></label>
          </div>
          <label>About the project<textarea id="message" rows={5} placeholder="The place, the question you want answered, and any deadline" value={message} onChange={edit(setMessage)} /></label>
          <button className="btn btn-solid btn-big" disabled={status === "sending"}>{status === "sending" ? "Sending" : "Send message"}</button>
          <p className={`form-note ${status}`} role="status">
            {status === "error" ? error : status === "sent" ? "Message sent. I will reply by email." : ""}
          </p>
        </form>
      </div>
    </section>
  );
}
