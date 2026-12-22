// Swap in your own Spotify playlist, album, or track URL here:
export const SPOTIFY_PLAYLIST_URL =
  "https://open.spotify.com/embed/playlist/0IgBOUfVrGt5a5uFLRje6e?utm_source=generator&si=8d04d636283a4ff9&theme=0";

export function toSpotifyEmbedUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (trimmed.includes("open.spotify.com/embed/")) {
    if (trimmed.includes("theme=")) return trimmed;
    return `${trimmed}${trimmed.includes("?") ? "&" : "?"}theme=0`;
  }

  const match = trimmed.match(
    /open\.spotify\.com\/(playlist|album|track|episode|show)\/([a-zA-Z0-9]+)/,
  );
  if (match) {
    const [, kind, id] = match;
    return `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator&theme=0`;
  }

  return "https://open.spotify.com/embed/playlist/0IgBOUfVrGt5a5uFLRje6e?utm_source=generator&si=8d04d636283a4ff9&theme=0";
}
