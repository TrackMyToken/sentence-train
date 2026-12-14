// Shared by the app and scripts/voice.ts: every spoken line is stored as public/audio/<key>.m4a
export function normalize(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}

// FNV-1a, 32 bit, as 8 hex chars: stable across Node and browsers
export function audioKey(text: string): string {
  const s = normalize(text);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}
