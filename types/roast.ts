export type Intensity = "gentle" | "savage" | "disrespectful";

export interface Track {
  title: string;
  artist: string;
}

export interface RoastResult {
  headline: string;
  roast: string;
  personality: string;
  redFlag: string;
  questionableHabit: string;
  verdict: string;
  score: number;
  scoreExplanation: string;
  metrics: { label: string; value: string }[];
  topArtists: { name: string; count: number }[];
  playlistName?: string;
  trackCount: number;
  source: "spotify" | "manual";
}
