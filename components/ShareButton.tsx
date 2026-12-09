"use client";
import { useState } from "react";
import { toPng } from "html-to-image";

export default function ShareButton({ target }: { target: React.RefObject<HTMLDivElement | null> }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function go() {
    if (!target.current) return;
    setBusy(true);
    setErr("");
    try {
      const dataUrl = await toPng(target.current, { pixelRatio: 3, cacheBust: true });
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], "roastmyvibe.png", { type: "image/png" });

      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "My RoastMyVibe results" });
      } else {
        const a = document.createElement("a");
        a.href = dataUrl;
        a.download = "roastmyvibe.png";
        a.click();
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") setErr("Couldn't make the card. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button
        onClick={go}
        disabled={busy}
        className="w-full rounded-2xl bg-neon py-4 font-display text-lg font-extrabold text-black transition hover:scale-[1.01] hover:shadow-[0_0_40px_-8px_var(--neon)] disabled:opacity-50"
      >
        {busy ? "Making your card..." : "DOWNLOAD / SHARE CARD 📲"}
      </button>
      {err && <p className="mt-2 text-sm text-red-400">{err}</p>}
    </div>
  );
}
