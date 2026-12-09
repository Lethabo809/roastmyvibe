"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import LoadingAnimation from "./LoadingAnimation";
import { parsePlaylistId } from "@/lib/spotifyUrl";

export default function PlaylistInput() {
  const router = useRouter();
  const pathname = usePathname();
  const [mode, setMode] = useState<"link" | "manual">("link");
  const [url, setUrl] = useState("");
  const [tracks, setTracks] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (pathname === "/") setLoading(false);
  }, [pathname]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (mode === "link" && !parsePlaylistId(url)) {
      return setError("That doesn't look like a Spotify playlist link.");
    }
    if (mode === "manual" && tracks.trim().split("\n").filter(Boolean).length < 3) {
      return setError("Give us at least 3 songs. One per line: Song - Artist");
    }

    setLoading(true);
    try {
      const res = await fetch("/api/roast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, url, tracks }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.code === "SPOTIFY_UNAVAILABLE") setMode("manual");
        throw new Error(data.error || "Something went wrong.");
      }
      sessionStorage.setItem("roast-result", JSON.stringify(data));
      setTracks("");
      setUrl("");
      router.push("/results");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setLoading(false);
    }
  }

  return (
    <>
      {loading && <LoadingAnimation />}
      <form
        onSubmit={submit}
        className="mx-auto w-full max-w-2xl space-y-5 rounded-3xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur sm:p-7"
      >
        <div className="flex gap-2 text-sm">
          {(["link", "manual"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-full px-4 py-1.5 font-medium transition ${
                mode === m ? "bg-white text-black" : "bg-white/5 text-white/60 hover:text-white"
              }`}
            >
              {m === "link" ? "Spotify link" : "Paste tracklist"}
            </button>
          ))}
        </div>

        {mode === "link" ? (
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://open.spotify.com/playlist/..."
            className="w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-4 outline-none placeholder:text-white/30 focus:border-neon"
          />
        ) : (
          <textarea
            value={tracks}
            onChange={(e) => setTracks(e.target.value)}
            rows={7}
            placeholder={"One per line:\nBlinding Lights - The Weeknd\nDrivers License - Olivia Rodrigo"}
            className="w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-4 outline-none placeholder:text-white/30 focus:border-neon"
          />
        )}


        {error && <p className="text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-2xl bg-neon py-4 font-display text-lg font-extrabold tracking-wide text-black transition hover:scale-[1.01] hover:shadow-[0_0_40px_-8px_var(--neon)] active:scale-[0.99] disabled:opacity-50"
        >
          ROAST MY PLAYLIST 🔥
        </button>
      </form>
    </>
  );
}
