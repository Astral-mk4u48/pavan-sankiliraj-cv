// Swap in your own Spotify playlist, album, or track URL here:
export const SPOTIFY_PLAYLIST_URL =
  "https://open.spotify.com/playlist/37i9dQZF1DXdLEN7aqioXM";

export function toSpotifyEmbedUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (trimmed.includes("open.spotify.com/embed/")) {
    return trimmed.includes("theme=")
      ? trimmed
      : `${trimmed}${trimmed.includes("?") ? "&" : "?"}theme=0`;
  }

  const match = trimmed.match(
    /open\.spotify\.com\/(playlist|album|track|episode|show)\/([a-zA-Z0-9]+)/,
  );
  if (match) {
    const [, kind, id] = match;
    return `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator&theme=0`;
  }

  return "https://open.spotify.com/embed/playlist/37i9dQZF1DXdLEN7aqioXM?utm_source=generator&theme=0";
}
