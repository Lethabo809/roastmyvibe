"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RoastResult } from "@/types/roast";
import RoastCard from "@/components/RoastCard";
import ShareButton from "@/components/ShareButton";

type Slide = { id: string; duration: number; bg: string; node: ReactNode };

const BGS = [
  "linear-gradient(160deg,#0b1f14 0%,#0a0a0f 60%,#1a0f2e 100%)",
  "linear-gradient(160deg,#1a0f2e 0%,#0a0a0f 70%)",
  "linear-gradient(160deg,#052e16 0%,#0a0a0f 75%)",
  "linear-gradient(160deg,#1e1033 0%,#0a0a0f 65%,#0b1f14 100%)",
  "linear-gradient(160deg,#2a0a0a 0%,#0a0a0f 70%)",
];

const base = "rise flex h-full flex-col items-center justify-center px-8 text-center";

export default function Results() {
  const router = useRouter();
  const [r, setR] = useState<RoastResult | null>(null);
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const downAt = useRef(0);

  useEffect(() => {
    const raw = sessionStorage.getItem("roast-result");
    if (!raw) return router.replace("/");
    setR(JSON.parse(raw));
  }, [router]);

  const slides = useMemo<Slide[]>(() => {
    if (!r) return [];
    const list: Slide[] = [];
    const add = (id: string, duration: number, node: ReactNode) =>
      list.push({ id, duration, bg: BGS[list.length % BGS.length], node });

    add(
      "headline",
      6000,
      <div className={base}>
        <span className="rounded-full bg-grape/20 px-4 py-1 text-xs font-bold uppercase tracking-widest text-grape">
          The verdict is in
        </span>
        <h1 className="mt-6 font-display text-4xl font-extrabold leading-[0.95] sm:text-5xl">{r.headline}</h1>
      </div>
    );

    add(
      "taste",
      8000,
      <div className="rise flex h-full flex-col justify-center gap-4 px-5">
        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
          <div className="text-xs uppercase tracking-widest text-white/50">You are</div>
          <div className="mt-2 bg-gradient-to-r from-neon to-grape bg-clip-text font-display text-3xl font-extrabold text-transparent">
            {r.personality}
          </div>
        </div>
        <div className="rounded-3xl border border-neon/30 bg-neon/10 p-6">
          <div className="text-xs uppercase tracking-widest text-white/50">Music taste score</div>
          <div className="font-display text-6xl font-extrabold text-neon">
            {r.score}
            <span className="text-2xl text-white/40">/10</span>
          </div>
          <p className="mt-1 text-sm text-white/70">{r.scoreExplanation}</p>
        </div>
      </div>
    );

    r.roast
      .split("\n\n")
      .filter(Boolean)
      .forEach((p, i) =>
        add(
          `roast-${i}`,
          Math.min(14000, Math.max(6000, p.length * 55)),
          <div className={base}>
            <div className="mb-5 text-xs font-bold uppercase tracking-widest text-neon">The roast</div>
            <p className="text-xl leading-relaxed text-white/90">{p}</p>
          </div>
        )
      );

    r.metrics.forEach((m, i) =>
      add(
        `metric-${i}`,
        5000,
        <div className={base}>
          <div className="font-display text-7xl font-extrabold leading-none text-grape">{m.value}</div>
          <div className="mt-4 text-lg text-white/70">{m.label}</div>
        </div>
      )
    );

    add(
      "redflag",
      6000,
      <div className={base}>
        <div className="w-full rounded-3xl border border-red-500/30 bg-red-500/10 p-7">
          <div className="text-xs font-bold uppercase tracking-widest text-red-400">🚩 Biggest red flag</div>
          <p className="mt-3 text-xl text-white/90">{r.redFlag}</p>
        </div>
      </div>
    );

    add(
      "habit",
      6000,
      <div className={base}>
        <div className="w-full rounded-3xl border border-yellow-400/30 bg-yellow-400/10 p-7">
          <div className="text-xs font-bold uppercase tracking-widest text-yellow-300">🤨 Questionable habit</div>
          <p className="mt-3 text-xl text-white/90">{r.questionableHabit}</p>
        </div>
      </div>
    );

    if (r.topArtists.length > 0) {
      const max = r.topArtists[0]?.count ?? 1;
      add(
        "artists",
        7000,
        <div className={base}>
          <div className="mb-6 text-xs uppercase tracking-widest text-white/50">Prime suspects</div>
          <div className="w-full space-y-4 text-left">
            {r.topArtists.map((a) => (
              <div key={a.name}>
                <div className="flex justify-between text-base">
                  <span>{a.name}</span>
                  <span className="text-white/50">
                    {a.count} {a.count === 1 ? "song" : "songs"}
                  </span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-white/10">
                  <div
                    className="h-2 rounded-full bg-gradient-to-r from-neon to-grape"
                    style={{ width: `${(a.count / max) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    add(
      "verdict",
      7000,
      <div className={base}>
        <div className="text-xs uppercase tracking-widest text-white/50">Final verdict</div>
        <p className="mt-4 font-display text-3xl font-bold leading-snug">{r.verdict}</p>
      </div>
    );

    add(
      "final",
      0,
      <div className="rise flex h-full flex-col items-center gap-4 overflow-y-auto px-5 pb-10 pt-6">
        <h2 className="font-display text-2xl font-extrabold">Your roast card</h2>
        <RoastCard ref={cardRef} r={r} />
        <div className="w-full">
          <ShareButton target={cardRef} />
        </div>
        <Link
          href="/"
          className="block w-full rounded-2xl border border-white/20 py-4 text-center font-display font-bold transition hover:bg-white/10"
        >
          Roast another playlist 🔁
        </Link>
      </div>
    );

    return list;
  }, [r]);

  const last = slides.length - 1;
  const duration = slides[index]?.duration ?? 6000;

  const go = useCallback((i: number) => {
    setIndex(i);
    setProgress(0);
  }, []);

  useEffect(() => {
    if (paused || last < 0 || index >= last) return;
    const id = setInterval(() => setProgress((p) => p + 50 / duration), 50);
    return () => clearInterval(id);
  }, [paused, index, last, duration]);

  useEffect(() => {
    if (progress >= 1 && index < last) go(index + 1);
  }, [progress, index, last, go]);

  if (!r || slides.length === 0) return null;

  const slide = slides[index];

  const onDown = () => {
    downAt.current = Date.now();
    setPaused(true);
  };

  const onUp = (e: React.PointerEvent) => {
    setPaused(false);
    if (Date.now() - downAt.current > 250) return;
    if ((e.target as HTMLElement).closest("a,button")) return;
    const rect = boxRef.current!.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    if (index === last) {
      if (x < 0.2) go(index - 1);
      return;
    }
    if (x < 0.3) go(Math.max(0, index - 1));
    else go(index + 1);
  };

  return (
    <main className="fixed inset-0 z-50 flex justify-center bg-black">
      <div
        ref={boxRef}
        className="relative h-full w-full max-w-md select-none overflow-hidden"
        style={{ background: slide.bg }}
        onPointerDown={onDown}
        onPointerUp={onUp}
        onPointerLeave={() => setPaused(false)}
        onPointerCancel={() => setPaused(false)}
      >
        <div className="absolute inset-x-0 top-0 z-20 flex gap-1 px-3 pt-3">
          {slides.map((s, i) => (
            <div key={s.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full bg-white"
                style={{
                  width: `${i < index || index === last ? 100 : i === index ? Math.min(progress, 1) * 100 : 0}%`,
                }}
              />
            </div>
          ))}
        </div>
        {index > 0 && (
          <button
            type="button"
            onClick={() => go(index - 1)}
            className="absolute left-3 top-6 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-sm text-white/80"
          >
            ←
          </button>
        )}
        <Link
          href="/"
          className="absolute right-3 top-6 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-sm text-white/80"
        >
          ✕
        </Link>
        <div key={slide.id} className="h-full pt-12">
          {slide.node}
        </div>
      </div>
    </main>
  );
}
