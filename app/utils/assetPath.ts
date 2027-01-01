const BASE = "/urban-portfolio";

export const getAssetPath = (path: string | undefined): string => {
  if (!path) return "";
  if (/^(https?:|data:)/.test(path)) return path;
  if (path.startsWith(BASE)) return path;
  return `${BASE}${path}`;
};

/**
 * Light web versions of the project images live in /public/media:
 *   lg = up to 1920px (full view), sm = up to 800px (cards and thumbnails).
 * They were made from the originals in /public/projects, which stay untouched.
 */
export const media = (path: string | undefined, size: "lg" | "sm" = "lg"): string => {
  if (!path) return "";
  const m = path.match(/^\/projects\/(.+)\.(png|jpe?g|mp4)$/i);
  return m ? getAssetPath(`/media/${size}/${m[1]}.webp`) : getAssetPath(path);
};
