"use client";
import { forwardRef } from "react";
import { RoastResult } from "@/types/roast";

// Fixed 360x640 (9:16). Exported at 3x = 1080x1920 for Instagram Stories.
const RoastCard = forwardRef<HTMLDivElement, { r: RoastResult }>(function RoastCard({ r }, ref) {
  return (
    <div
      ref={ref}
      style={{
        width: 360,
        height: 640,
        background:
          "radial-gradient(300px 260px at 90% 0%, rgba(168,85,247,0.45), transparent 70%), radial-gradient(280px 240px at 0% 40%, rgba(30,215,96,0.28), transparent 70%), #07070b",
      }}
      className="relative flex flex-col overflow-hidden rounded-3xl border border-white/10 p-6 text-white"
    >
      <div className="font-display text-sm font-extrabold tracking-widest text-[#1ed760]">
        ROASTMYVIBE 🎧
      </div>

      <div className="mt-5 inline-block self-start rounded-full bg-white px-3 py-1 text-xs font-bold text-black">
        {r.personality}
      </div>

      <h2 className="mt-4 font-display text-[26px] font-extrabold leading-[1.05]">{r.headline}</h2>

      <div className="mt-5 flex items-end gap-2">
        <span className="font-display text-7xl font-extrabold leading-none text-[#1ed760]">{r.score}</span>
        <span className="pb-2 font-display text-2xl font-bold text-white/50">/10</span>
        <span className="pb-2 pl-1 text-[11px] uppercase tracking-widest text-white/50">music taste</span>
      </div>

      <div className="mt-5 space-y-2">
        {r.metrics.map((m) => (
          <div key={m.label} className="flex items-center justify-between rounded-xl bg-white/[0.06] px-3 py-2 text-xs">
            <span className="text-white/70">{m.label}</span>
            <span className="font-bold text-[#a855f7]">{m.value}</span>
          </div>
        ))}
      </div>

      <p className="mt-5 text-[13px] italic leading-snug text-white/80">&ldquo;{r.verdict}&rdquo;</p>

      <div className="mt-auto text-[11px] text-white/40">
        {r.playlistName ? `Playlist: ${r.playlistName} · ` : ""}
        {r.trackCount} tracks investigated
      </div>
    </div>
  );
});

export default RoastCard;
