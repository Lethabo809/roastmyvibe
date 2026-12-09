// Safe for client + server (no secrets here)
export function parsePlaylistId(input: string): string | null {
  const match = input
    .trim()
    .match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?playlist\/([A-Za-z0-9]{22})/);
  return match ? match[1] : null;
}
