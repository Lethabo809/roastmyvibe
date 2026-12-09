import PlaylistInput from "@/components/PlaylistInput";

const STEPS = [
  { n: "01", t: "Drop your playlist", d: "Paste a Spotify link, or just type your tracklist." },
  { n: "02", t: "We investigate", d: "AI studies your artists, themes and questionable choices." },
  { n: "03", t: "Face the verdict", d: "Get roasted, scored, and download a card to share." },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-5 pb-24 pt-14 sm:pt-20">
      <header className="rise text-center">
        <span className="inline-block rounded-full border border-neon/40 bg-neon/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-neon">
          🎧 Case file open
        </span>
        <h1 className="mt-6 font-display text-6xl font-extrabold leading-[0.9] tracking-tight sm:text-8xl">
          ROAST MY
          <br />
          <span className="bg-gradient-to-r from-neon to-grape bg-clip-text text-transparent">VIBE</span>
        </h1>
        <p className="mt-5 font-display text-lg font-bold uppercase tracking-wide text-white/90 sm:text-2xl">
          Your music taste is under investigation.
        </p>
        <p className="mx-auto mt-4 max-w-xl text-white/60">
          Drop your Spotify playlist. We&apos;ll analyse your music taste and tell you what your
          playlist says about you. No feelings will be spared.
        </p>
      </header>

      <section className="rise mt-10" style={{ animationDelay: "0.15s" }}>
        <PlaylistInput />
      </section>

      <section className="mt-24">
        <h2 className="text-center font-display text-3xl font-extrabold">How it works</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.n} className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
              <div className="font-display text-4xl font-extrabold text-grape">{s.n}</div>
              <div className="mt-3 font-semibold">{s.t}</div>
              <p className="mt-1 text-sm text-white/55">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="mt-20 text-center text-xs text-white/30">
        Entertainment only. Not a real psychological assessment. Not affiliated with Spotify.
      </footer>
    </main>
  );
}
