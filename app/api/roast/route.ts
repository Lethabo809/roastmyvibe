import { NextResponse } from "next/server";
import { parsePlaylistId } from "@/lib/spotifyUrl";
import { fetchPlaylist, SpotifyUnavailable } from "@/lib/spotify";
import { generateRoast } from "@/lib/openai";
import { Intensity, RoastResult, Track } from "@/types/roast";

export const maxDuration = 60;

function parseManual(text: string): Track[] {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const i = line.lastIndexOf(" - ");
      return i > 0
        ? { title: line.slice(0, i).trim(), artist: line.slice(i + 3).trim() }
        : { title: line, artist: "Unknown" };
    });
}

function topArtists(tracks: Track[]) {
  const counts = new Map<string, number>();
  for (const t of tracks) {
    for (const a of t.artist.split(",").map((s) => s.trim())) {
      if (a && a !== "Unknown") counts.set(a, (counts.get(a) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));
}

export async function POST(req: Request) {
  try {
    const { mode, url, tracks: manualText } = await req.json();
    const level: Intensity = "savage";

    let tracks: Track[] = [];
    let playlistName: string | undefined;
    let source: "spotify" | "manual" = "manual";

    if (mode === "link") {
      const id = parsePlaylistId(url ?? "");
      if (!id) return NextResponse.json({ error: "Invalid Spotify playlist link." }, { status: 400 });
      try {
        const p = await fetchPlaylist(id);
        tracks = p.tracks;
        playlistName = p.name;
        source = "spotify";
      } catch (e) {
        if (e instanceof SpotifyUnavailable) {
          return NextResponse.json(
            { error: `${e.message} Paste your tracklist instead.`, code: "SPOTIFY_UNAVAILABLE" },
            { status: 422 }
          );
        }
        throw e;
      }
    } else {
      tracks = parseManual(manualText ?? "");
    }

    if (tracks.length < 3) {
      return NextResponse.json({ error: "Need at least 3 songs to roast." }, { status: 400 });
    }

    const ai = await generateRoast(tracks, level, playlistName);
    const result: RoastResult = {
      ...ai,
      topArtists: topArtists(tracks),
      playlistName,
      trackCount: tracks.length,
      source,
    };
    return NextResponse.json(result);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Roast failed." },
      { status: 500 }
    );
  }
}
