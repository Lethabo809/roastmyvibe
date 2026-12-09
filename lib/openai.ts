import { Intensity, Track } from "@/types/roast";
import { systemPrompt, userPrompt, PERSONALITIES } from "./roastPrompts";

export async function generateRoast(tracks: Track[], intensity: Intensity, playlistName?: string) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set.");
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt(intensity) }] },
        contents: [{ role: "user", parts: [{ text: userPrompt(tracks.slice(0, 100), playlistName) }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 1 },
      }),
      cache: "no-store",
    }
  );

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Gemini error ${res.status}: ${body.slice(0, 200)}`);
  }

  const data = await res.json();
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!raw) throw new Error("The AI went silent. Try again.");
  const r = JSON.parse(raw);

  return {
    headline: String(r.headline ?? "YOUR TASTE IS A CRY FOR HELP."),
    roast: String(r.roast ?? ""),
    personality: PERSONALITIES.includes(r.personality) ? r.personality : "The Unpredictable Playlist Menace",
    redFlag: String(r.redFlag ?? ""),
    questionableHabit: String(r.questionableHabit ?? ""),
    verdict: String(r.verdict ?? ""),
    score: Math.min(10, Math.max(1, Math.round(Number(r.score) || 3))),
    scoreExplanation: String(r.scoreExplanation ?? ""),
    metrics: Array.isArray(r.metrics) ? r.metrics.slice(0, 4) : [],
  };
}
