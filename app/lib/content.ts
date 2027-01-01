import raw from "../../data/portfolioData.json";

export interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  tools: string[];
  outcomes: string[];
  githubLink: string;
  reportLink: string;
  panelLink?: string;
  customLink?: string;
  customLinkLabel?: string;
  location: { name: string; lat: number; lng: number };
  stats: { areaMapped?: string; timeRange?: string; datasets?: string };
  imageUrl: string;
  galleryLinks?: { id: number; label: string }[];
}

export interface Album {
  id: number;
  title: string;
  category: string;
  imageUrl: string;
  description: string;
  type: string;
  mediaGroup?: string[];
}

export interface Job {
  role: string;
  organization: string;
  period: string;
  description: string[];
}

export interface Degree {
  degree: string;
  institution: string;
  period: string;
  gpa?: string;
  highlights?: string;
}

// Only the parts of portfolioData.json that the site shows.
export const profile = raw.profile;
export const stats = raw.stats;
export const skills = raw.skills;
export const projects = raw.projects as unknown as Project[];
export const albums = raw.gallery as unknown as Album[];
export const jobs = raw.resume.experience as Job[];
export const degrees = raw.resume.education as Degree[];
export const certifications = raw.resume.certifications;
export const awards = raw.resume.awards;

export const firstSentence = (t: string) => t.split("\n")[0].match(/^.*?[.!?](?=\s|$)/)?.[0] ?? t;

/** Which project a hash such as #pettah-heritage-regeneration points to. */
export const openProject = (id: string) =>
  window.dispatchEvent(new CustomEvent("open-project", { detail: { id } }));
export const openAlbum = (id: number, index = 0) =>
  window.dispatchEvent(new CustomEvent("open-gallery-item", { detail: { id, index } }));
export const openCV = () => window.dispatchEvent(new CustomEvent("open-cv-modal"));

/** One project photo comes from another website; if it cannot load, show a local picture. */
export const onPhotoError = (fallback: string) => (e: { currentTarget: HTMLImageElement }) => {
  if (!e.currentTarget.src.endsWith(fallback)) e.currentTarget.src = fallback;
};
