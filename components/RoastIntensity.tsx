"use client";
import { Intensity } from "@/types/roast";

const OPTIONS: { id: Intensity; label: string; emoji: string; sub: string }[] = [
  { id: "gentle", label: "Gentle", emoji: "🙂", sub: "Playful teasing" },
  { id: "savage", label: "Savage", emoji: "😈", sub: "Brutally honest" },
  { id: "disrespectful", label: "Absolutely Disrespectful", emoji: "💀", sub: "No mercy" },
];

export default function RoastIntensity({
  value,
  onChange,
}: {
  value: Intensity;
  onChange: (v: Intensity) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
      {OPTIONS.map((o) => {
        const active = value === o.id;
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => onChange(o.id)}
            className={`rounded-2xl border px-4 py-3 text-left transition ${
              active
                ? "border-neon bg-neon/10 shadow-[0_0_24px_-6px_var(--neon)]"
                : "border-white/10 bg-white/5 hover:border-white/30"
            }`}
          >
            <div className="text-xl">{o.emoji}</div>
            <div className="mt-1 text-sm font-semibold leading-tight">{o.label}</div>
            <div className="text-xs text-white/50">{o.sub}</div>
          </button>
        );
      })}
    </div>
  );
}
