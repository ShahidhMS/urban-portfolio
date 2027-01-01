import { profile, openCV } from "../lib/content";

export default function Footer() {
  return (
    <footer className="foot wrap">
      <p>&copy; {new Date().getFullYear()} {profile.name}</p>
      <nav aria-label="Footer">
        <a href={`mailto:${profile.email}`}>Email</a>
        <a href={profile.socialLinks.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href={profile.socialLinks.github} target="_blank" rel="noopener noreferrer">GitHub</a>
        <button onClick={openCV}>CV</button>
        <a href="#home">Back to top</a>
      </nav>
    </footer>
  );
}
