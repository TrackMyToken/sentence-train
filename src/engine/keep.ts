/*
 * Sentences and pictures are kept on the phone: they are there at once, and what he has played works without internet.
 * A player asks for sound in pieces, and a browser does not keep pieces. So every file is also fetched once in one go.
 */
const got = new Set<string>();
let queue: string[] = [], running = 0;

async function whole(url: string) {
  const r = await fetch(url, { priority: 'low' });
  if (!r.ok) throw new Error(`${r.status}`);
  // the service worker keeps what passes through it; on the very first visit it is not there yet
  if (import.meta.env.PROD && 'caches' in window && !navigator.serviceWorker?.controller) await (await caches.open(url.includes('/art/') ? 'lesson-art' : 'lesson-media')).put(url, r);
  else await r.blob();
}

function pump() {
  // every file needs about a quarter of a second, alone or in company: ten at a time, and a new lesson is there in 15 seconds
  while (running < 10 && queue.length) {
    const url = queue.shift()!;
    running++;
    // no internet: it is tried again the next time somebody needs it
    whole(url).catch(() => got.delete(url)).finally(() => { running--; pump(); });
  }
}

/** fetch these files, in this order; the newest wishes come first */
export function keep(urls: string[]) {
  const fresh = [...new Set(urls)].filter((u) => !got.has(u) || queue.includes(u));
  fresh.forEach((u) => got.add(u));
  queue = [...fresh, ...queue.filter((u) => !fresh.includes(u))];
  pump();
}
