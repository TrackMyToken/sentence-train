import { useSyncExternalStore } from 'react';

/* Progress lives on the device only (localStorage). The child's name recording lives in IndexedDB. */

/** the game where he stopped in a lesson that is not finished */
export interface Place {
  /** its name, and which one of that name: "find#1" is the second one */
  game: string;
  /** game number `at` of `of` */
  at: number;
  of: number;
  missed: string[];
  /** the magic words of this lesson */
  magic?: string;
}

export interface Progress {
  done: Record<string, { stars: number; at: string }>; // day id -> result
  stickers: string[];
  streak: number;
  lastDay: string; // local date yyyy-m-d
  name: string;
  muted: boolean;
  /** per sentence id: how often answered right / wrong, for review picking */
  seen: Record<string, { ok: number; miss: number; at: number }>;
  /** magic words he has learned: how often he remembered them by himself, and when he said them last */
  magic: Record<string, { n: number; at: number }>;
  /** lessons he has begun: he can go on later */
  half: Record<string, Place>;
  /** how often he has seen a new thing: the first times it is explained */
  told: Record<string, number>;
}

const KEY = 'sentence-train-v1';
const blank: Progress = { done: {}, stickers: [], streak: 0, lastDay: '', name: '', muted: false, seen: {}, magic: {}, half: {}, told: {} };

function load(): Progress {
  try {
    return { ...blank, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return { ...blank };
  }
}

let state = load();
const subs = new Set<() => void>();

export function getProgress() {
  return state;
}
export function update(fn: (p: Progress) => Progress) {
  state = fn(state);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* private mode: keep in memory */
  }
  subs.forEach((s) => s());
}
export function useProgress() {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => state,
  );
}

export const today = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

export function markPlayedToday() {
  const t = today();
  if (state.lastDay === t) return;
  const y = new Date();
  y.setDate(y.getDate() - 1);
  update((p) => ({ ...p, streak: p.lastDay === today(y) ? p.streak + 1 : 1, lastDay: t }));
}

export function recordAnswer(id: string, ok: boolean) {
  update((p) => {
    const s = p.seen[id] || { ok: 0, miss: 0, at: 0 };
    return { ...p, seen: { ...p.seen, [id]: { ok: s.ok + (ok ? 1 : 0), miss: s.miss + (ok ? 0 : 1), at: Date.now() } } };
  });
}

/** keeps the place where he is in a lesson, or forgets it when the lesson is finished */
export function keepPlace(day: string, place?: Place) {
  update((p) => {
    const half = { ...p.half };
    if (place) half[day] = place; else delete half[day];
    return { ...p, half };
  });
}

/** he has seen (or done) this once more */
export const tell = (what: string) => update((p) => ({ ...p, told: { ...p.told, [what]: (p.told[what] ?? 0) + 1 } }));

/** he said the magic words; `ok` counts only on a later day: did he remember them without help? */
export function recordMagic(id: string, later: boolean, ok: boolean) {
  update((p) => {
    const n = p.magic[id]?.n ?? 0;
    return { ...p, magic: { ...p.magic, [id]: { n: !later ? n : ok ? n + 1 : Math.max(0, n - 1), at: Date.now() } } };
  });
}

/* ---------- name recording (IndexedDB) ---------- */
function db(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open('sentence-train', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('blobs');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
export async function saveBlob(key: string, blob: Blob | null) {
  const d = await db();
  await new Promise<void>((res, rej) => {
    const tx = d.transaction('blobs', 'readwrite');
    if (blob) tx.objectStore('blobs').put(blob, key);
    else tx.objectStore('blobs').delete(key);
    tx.oncomplete = () => res();
    tx.onerror = () => rej(tx.error);
  });
}
export async function loadBlob(key: string): Promise<Blob | null> {
  try {
    const d = await db();
    return await new Promise((res) => {
      const r = d.transaction('blobs').objectStore('blobs').get(key);
      r.onsuccess = () => res((r.result as Blob) || null);
      r.onerror = () => res(null);
    });
  } catch {
    return null;
  }
}
