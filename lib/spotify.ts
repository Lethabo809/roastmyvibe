import { Track } from "@/types/roast";

export class SpotifyUnavailable extends Error {}

async function getToken(): Promise<string> {
  const id = process.env.SPOTIFY_CLIENT_ID;
  const secret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!id || !secret) throw new SpotifyUnavailable("Spotify credentials not set.");

  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: "Basic " + Buffer.from(`${id}:${secret}`).toString("base64"),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });
  if (!res.ok) throw new SpotifyUnavailable("Spotify auth failed.");
  return (await res.json()).access_token;
}

export async function fetchPlaylist(playlistId: string): Promise<{ name: string; tracks: Track[] }> {
  const token = await getToken();
  const headers = { Authorization: `Bearer ${token}` };

  const metaRes = await fetch(`https://api.spotify.com/v1/playlists/${playlistId}?fields=name`, {
    headers,
    cache: "no-store",
  });
  if (!metaRes.ok) throw new SpotifyUnavailable("Couldn't open that playlist (private or restricted).");
  const { name } = await metaRes.json();

  const tracksRes = await fetch(
    `https://api.spotify.com/v1/playlists/${playlistId}/tracks?limit=100`,
    { headers, cache: "no-store" }
  );
  if (!tracksRes.ok) {
    throw new SpotifyUnavailable("Spotify wouldn't hand over the tracks for this playlist.");
  }
  const data = await tracksRes.json();

  const tracks: Track[] = (data.items ?? [])
    .map((it: any) => it.track ?? it.item)
    .filter((t: any) => t && t.name)
    .map((t: any) => ({
      title: t.name,
      artist: (t.artists ?? []).map((a: any) => a.name).join(", ") || "Unknown",
    }));

  if (tracks.length === 0) throw new SpotifyUnavailable("No readable tracks came back.");
  return { name, tracks };
}
