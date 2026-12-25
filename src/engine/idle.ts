import { useEffect, useRef, useSyncExternalStore } from 'react';
import { busy } from './audio';
import { away, clock, soon } from './hold';

/*
 * He does nothing: he did not understand what to do, or he looked away. A game must not stay silent for ever.
 * After some quiet seconds it asks once more (`useAgain`), and when that does not help, the right answer shows itself (`useStuck`).
 * Every tap, everything he says and everything new that happens begins the quiet time anew. During a break the clock stands still.
 */
const QUIET = 8000, MOST = 4;
/** how often it asked again since something happened */
let n = 0;
/** when it became quiet, and: the voice that speaks now only asks again */
let since = 0, asking = false;
let timer: ReturnType<typeof setInterval> | undefined;
interface Game { again: () => void; weak: boolean }
const games: Game[] = [];
const subs = new Set<() => void>();
const set = (v: number) => { if (v !== n) { n = v; [...subs].forEach((f) => f()); } };

function look() {
  if (away()) return;
  // somebody talks, the phone listens, or the game goes on by itself
  if (busy() || soon() < Infinity) { since = clock(); if (!asking) set(0); return; }
  const quiet = clock() - since;
  // the microphone needs a moment to open after the question
  if (quiet > 1500) asking = false;
  if (quiet < QUIET || n >= MOST) return;
  since = clock();
  asking = true;
  set(n + 1);
  ([...games].reverse().find((g) => !g.weak) ?? games[games.length - 1]).again();
}
/** he did something: he tapped, or he said something. The help that he got already is not taken away completely. */
export function fresh() { since = clock(); asking = false; set(n > 1 ? 1 : 0); }
if (typeof document !== 'undefined') document.addEventListener('pointerdown', fresh, true);

const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
/** how often he was asked again without doing anything */
export const useIdle = () => useSyncExternalStore(subscribe, () => n);
/** show him the right one: after two mistakes, or when he heard the question again and still does nothing */
export const useStuck = (misses = 0) => useIdle() > 1 || misses > 1;

/** the game waits for him now; `again` says once more what he can do (nothing: it does not wait for him). `weak`: only if the game knows nothing better */
export function useAgain(again?: (() => unknown) | false | null, weak = false) {
  const now = useRef(again), waits = !!again;
  now.current = again;
  useEffect(() => {
    if (!waits) return;
    const g: Game = { weak, again: () => { if (now.current) now.current(); } };
    games.push(g);
    since = clock();
    timer ??= setInterval(look, 300);
    return () => {
      games.splice(games.indexOf(g), 1);
      if (games.length) return;
      clearInterval(timer);
      timer = undefined;
      set(0);
    };
  }, [waits, weak]);
}
