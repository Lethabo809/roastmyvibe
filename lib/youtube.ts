import { Track } from "@/types/roast";

export class YoutubeUnavailable extends Error {}

const API = "https://www.googleapis.com/youtube/v3";

function clean(raw: string): string {
  return raw
    .replace(
      /\s*[\(\[][^\)\]]*(official|lyric|audio|video|visuali[sz]er|remaster|hd|hq|4k)[^\)\]]*[\)\]]/gi,
      ""
    )
    .replace(/\s*\|.*$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

function toTrack(title: string, channel: string): Track {
  const t = clean(title);
  const i = t.indexOf(" - ");
  if (i > 0) return { title: t.slice(i + 3).trim(), artist: t.slice(0, i).trim() };
  const artist = channel.replace(/ - Topic$/i, "").replace(/VEVO$/i, "").trim();
  return { title: t, artist: artist || "Unknown" };
}

export async function fetchYoutubePlaylist(
  playlistId: string
): Promise<{ name: string; tracks: Track[] }> {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) throw new YoutubeUnavailable("YouTube key not set.");

  const metaRes = await fetch(
    `${API}/playlists?part=snippet&id=${encodeURIComponent(playlistId)}&key=${key}`,
    { cache: "no-store" }
  );
  if (!metaRes.ok) throw new YoutubeUnavailable("YouTube wouldn't open that playlist.");
  const meta = await metaRes.json();
  const name: string | undefined = meta.items?.[0]?.snippet?.title;
  if (!name) {
    throw new YoutubeUnavailable("Couldn't find that playlist (it may be private or a YouTube mix).");
  }

  const tracks: Track[] = [];
  let pageToken = "";
  while (tracks.length < 100) {
    const url =
      `${API}/playlistItems?part=snippet&maxResults=50&playlistId=${encodeURIComponent(playlistId)}` +
      (pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : "") +
      `&key=${key}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new YoutubeUnavailable("YouTube wouldn't hand over the songs for this playlist.");
    const data = await res.json();
    for (const it of data.items ?? []) {
      const s = it.snippet;
      if (!s?.title || /^(deleted|private) video$/i.test(s.title)) continue;
      tracks.push(toTrack(s.title, s.videoOwnerChannelTitle ?? ""));
    }
    if (!data.nextPageToken) break;
    pageToken = data.nextPageToken;
  }

  if (tracks.length === 0) throw new YoutubeUnavailable("No readable songs came back.");
  return { name, tracks: tracks.slice(0, 100) };
}
