import { away, onBreak } from './hold';

/*
 * The magic mirror: the front camera shows the child, and we notice how much moves in the picture.
 * Only two tiny pictures are compared inside the phone; nothing is saved or sent anywhere.
 */
export async function openCamera(): Promise<MediaStream | null> {
  try { return (await navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'user', width: { ideal: 480 } }, audio: false })) ?? null; } catch { return null; }
}

/** tells about eight times a second how much moved, 0 (nothing) to 1 (jumping); returns a stop function */
export function watchMotion(video: HTMLVideoElement, onMove: (amount: number) => void): () => void {
  const W = 32, H = 24, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true });
  let last: Uint8ClampedArray | null = null, from = 0;
  const t = setInterval(() => {
    // after a break the camera needs a moment, and that is not him moving
    if (away()) { last = null; from = performance.now() + 900; return; }
    if (!g || video.readyState < 2 || performance.now() < from) return;
    g.drawImage(video, 0, 0, W, H);
    const px = g.getImageData(0, 0, W, H).data;
    if (last) {
      let n = 0;
      for (let i = 0; i < px.length; i += 4) if (Math.abs(px[i + 1] - last[i + 1]) > 14) n++;
      onMove(Math.min(1, (n / (W * H)) * 3));
    }
    last = px;
  }, 120);
  return () => clearInterval(t);
}

/**
 * Keeps the screen on while a lesson runs: he listens, talks and moves, and nobody touches the phone for minutes.
 * An iPhone allows it only right after a tap, and takes it back when the app was closed for a moment,
 * so every tap asks again if the screen is not kept on already. During a break the phone may go to sleep.
 */
export function stayAwake(): () => void {
  interface Lock { released: boolean; release: () => Promise<void> }
  const api = (navigator as unknown as { wakeLock?: { request: (k: 'screen') => Promise<Lock> } }).wakeLock;
  let lock: Lock | null = null, off = false, asking = false;
  const get = async () => {
    if (off || asking || !api || (lock && !lock.released) || away()) return;
    asking = true;
    try {
      const l = await api.request('screen');
      if (off) l.release().catch(() => {}); else lock = l;
    } catch { /* not allowed right now: the next tap asks again */ }
    asking = false;
  };
  get();
  const unbreak = onBreak((gone) => { if (gone) lock?.release().catch(() => {}); else get(); });
  window.addEventListener('click', get, true);
  return () => {
    off = true;
    unbreak();
    window.removeEventListener('click', get, true);
    lock?.release().catch(() => {});
  };
}
