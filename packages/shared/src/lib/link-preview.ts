export interface LinkEmbed {
  /** The player's (or map's) address, for an iframe. */
  src: string;
  /** Shorts, TikTok and Instagram videos are taller than wide. */
  portrait: boolean;
}

const VIDEO_ID = /^[\w-]+$/;

/**
 * The player for a YouTube, Vimeo, TikTok or Instagram video link, or the
 * map for a Google Maps link; null for any other link (and for short links
 * like vm.tiktok.com or maps.app.goo.gl, whose target is only known after a
 * redirect).
 */
export function linkEmbed(link: string): LinkEmbed | null {
  let url: URL;
  try {
    url = new URL(link.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.replace(/^(www|m)\./, "");
  const [first, second, third] = url.pathname.split("/").filter(Boolean);

  const youtubeId =
    host === "youtu.be"
      ? first
      : host === "youtube.com" && first === "watch"
        ? url.searchParams.get("v")
        : host === "youtube.com" && ["shorts", "embed", "live"].includes(first)
          ? second
          : null;
  if (youtubeId && VIDEO_ID.test(youtubeId)) {
    return {
      src: `https://www.youtube.com/embed/${youtubeId}`,
      portrait: first === "shorts",
    };
  }
  if (host === "vimeo.com" && /^\d+$/.test(first ?? "")) {
    return { src: `https://player.vimeo.com/video/${first}`, portrait: false };
  }
  // tiktok.com/@shop/video/<id>
  if (host === "tiktok.com" && second === "video" && /^\d+$/.test(third ?? "")) {
    return { src: `https://www.tiktok.com/embed/v2/${third}`, portrait: true };
  }
  if (
    host === "instagram.com" &&
    ["p", "reel", "tv"].includes(first) &&
    VIDEO_ID.test(second ?? "")
  ) {
    return {
      src: `https://www.instagram.com/${first}/${second}/embed`,
      portrait: true,
    };
  }
  if (host === "maps.google.com" || (host === "google.com" && first === "maps")) {
    const map = mapEmbed(url, host === "google.com" ? [second, third] : [first, second]);
    return map ? { src: map, portrait: false } : null;
  }
  return null;
}

/**
 * Google's keyless map embed for a place, a search or a dropped pin (the
 * Map section uses the same); directions and other pages are not embedded.
 */
function mapEmbed(url: URL, [kind, name]: (string | undefined)[]): string | null {
  // A map's own "Embed a map" address.
  if (kind === "embed") return url.href;
  if (kind && kind !== "place" && kind !== "search" && !kind.startsWith("@")) {
    return null;
  }
  // "/@23.81,90.41,15z": the map's centre and zoom.
  const at = /@(-?[\d.]+),(-?[\d.]+)(?:,([\d.]+)z)?/.exec(url.pathname);
  // A path's place name decodes like a query value ("Dhaka+University").
  const placeName =
    (kind === "place" || kind === "search") && name && !name.startsWith("@")
      ? new URLSearchParams(`q=${name}`).get("q")
      : null;
  const query =
    url.searchParams.get("q") ??
    url.searchParams.get("query") ??
    placeName ??
    (at ? `${at[1]},${at[2]}` : null);
  if (!query) return null;
  const params = new URLSearchParams({ q: query, output: "embed" });
  if (at?.[3]) params.set("z", String(Math.round(Number(at[3]))));
  return `https://www.google.com/maps?${params}`;
}

/** "https://www.example.com/a" -> "example.com", for links without a title. */
export function linkHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
