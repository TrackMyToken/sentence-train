import { supportPlayback, visualElementStore } from 'motion/react';

/*
 * A break: somebody tapped the pause button, or the app went off the screen (home button, a phone call, the phone is locked).
 * Everything waits: the voice, the music, the microphone, the camera, every picture that moves, and the clock of the lesson.
 * Afterwards everything goes on from where it stopped, and nothing new starts before that.
 */
const hidden = () => typeof document !== 'undefined' && document.visibilityState === 'hidden';
let held = false, gone = hidden();
let since = gone ? performance.now() : 0, lost = 0;
const subs = new Set<(gone: boolean) => void>();

export const away = () => held || hidden();
function tell() {
  if (away() === gone) return;
  gone = !gone;
  if (gone) since = performance.now(); else lost += performance.now() - since;
  for (const f of [...subs]) if (subs.has(f)) f(gone);
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', tell);

/** the pause button */
export function hold(on: boolean) { held = on; tell(); }

/** calls `f(true)` when a break begins and `f(false)` when it is over; the returned function ends that */
export function onBreak(f: (gone: boolean) => void): () => void {
  subs.add(f);
  return () => { subs.delete(f); };
}
/** resolves at once, or as soon as the break is over */
export const onScreen = (): Promise<void> => new Promise((res) => {
  if (!away()) return res();
  const off = onBreak((g) => { if (!g) { off(); res(); } });
});

/** the clock of the lesson, in milliseconds: it stands still during a break */
export const clock = () => (gone ? since : performance.now()) - lost;

const waits = new Set<() => number>();
/** a little time to wait; a break does not count. `by`: something small that goes on beside the game, while everybody waits for him */
export const wait = (ms: number, by?: 'by'): Promise<void> => new Promise((res) => {
  const t = clock(), left = () => t + ms - clock();
  let timer: ReturnType<typeof setTimeout>;
  const run = () => { timer = setTimeout(() => { off(); waits.delete(left); res(); }, Math.max(0, left())); };
  const off = onBreak((g) => { if (g) clearTimeout(timer); else run(); });
  if (!by) waits.add(left);
  if (!away()) run();
});
/** how soon something goes on by itself (in milliseconds); Infinity: everybody waits for him */
export const soon = () => Math.min(Infinity, ...[...waits].map((left) => left()));

/* ---------- the pictures stand still in the middle of their movement, and go on from there ---------- */
interface Playing { state: string; parent?: Playing; pause: () => void; play: () => void }
let still: (() => void)[] = [], look: ReturnType<typeof setInterval> | undefined;
supportPlayback();

function freeze() {
  document.querySelectorAll('.session *:not(.break9, .break9 *, .explain9, .explain9 *)').forEach((el) => {
    (visualElementStore.get(el)?.values as Map<string, { animation?: Playing }> | undefined)?.forEach((v) => {
      // pictures that move in several ways at once have one common clock
      const a = v.animation?.parent ?? v.animation;
      if (a?.state !== 'running') return;
      a.pause();
      still.push(() => { if (el.isConnected && a.state === 'paused') a.play(); });
    });
  });
  document.getAnimations?.().forEach((a) => {
    const el = (a.effect as KeyframeEffect | null)?.target;
    if (a.playState !== 'running' || !el || el.closest('.break9, .explain9')) return;
    a.pause();
    still.push(() => { if (el.isConnected && a.playState === 'paused') a.play(); });
  });
}
onBreak((g) => {
  clearInterval(look);
  if (g) { freeze(); look = setInterval(freeze, 200); return; }
  still.forEach((go) => go());
  still = [];
});
