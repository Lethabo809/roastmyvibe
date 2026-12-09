// Safe for client + server (no secrets here)
export function parseYoutubePlaylistId(input: string): string | null {
  const text = input.trim();
  if (!/(youtube\.com|youtu\.be)/i.test(text)) return null;
  const match = text.match(/[?&]list=([A-Za-z0-9_-]{10,60})/);
  return match ? match[1] : null;
}
