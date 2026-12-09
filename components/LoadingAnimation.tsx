"use client";
import { useEffect, useState } from "react";

const LINES = [
  "Opening the case file...",
  "Interrogating your artists...",
  "Counting the heartbreak songs...",
  "Consulting a therapist (unavailable)...",
  "Preparing the verdict...",
];

export default function LoadingAnimation() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % LINES.length), 1800);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-bg/95 backdrop-blur">
      <div className="flex h-20 items-end gap-1.5">
        {[0, 1, 2, 3, 4, 5, 6].map((n) => (
          <div
            key={n}
            className="eq-bar h-full w-3 rounded-full bg-gradient-to-t from-neon to-grape"
            style={{ animationDelay: `${n * 0.12}s` }}
          />
        ))}
      </div>
      <p className="mt-8 font-display text-xl font-bold">{LINES[i]}</p>
      <p className="mt-2 text-sm text-white/40">This might sting.</p>
    </div>
  );
}
