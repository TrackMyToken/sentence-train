import { useEffect, useRef, useState, type ReactNode } from 'react';
import { say, sfx } from '../engine/audio';
import { MUM } from '../content/practice';
import { PRAISE } from '../content/lines';
import type { GameData, Sentence } from '../content/types';
import { Big, pick, wait } from '../ui/kit';

/** What every one-of-a-kind game shares: how it talks to the scene, and rounds with one right answer. */
export type Line = Sentence | string;
/** what a game may do with the scene around it */
export interface GameApi {
  stage: HTMLElement;
  /** the host / the kid character says a line in a bubble, then the bubble goes away */
  host: (l: Line) => Promise<unknown>;
  kid: (l: Line, jump?: boolean) => Promise<unknown>;
  record: (card: string, ok: boolean) => void;
  done: () => void;
}
export type Of<G extends GameData['g']> = Extract<GameData, { g: G }>;
export interface Props<G extends GameData['g']> { d: Of<G>; api: GameApi }

/** false once the game has left the screen */
export function useLive() {
  const live = useRef(true);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  return live;
}
const GONE = Symbol('gone');
/** a script of things said and done one after the other; it stops by itself when the game leaves the screen */
export function useScript() {
  const live = useLive();
  const [busy, setBusy] = useState(true);
  const gate = useRef(true);
  const turn = useRef(0);
  const run = async (fn: (go: <T>(p: Promise<T>) => Promise<T>) => Promise<unknown>, then: 'free' | 'busy' = 'free') => {
    // a new script always replaces the one before it
    const my = ++turn.current;
    gate.current = true;
    setBusy(true);
    try {
      await fn(async (p) => { const r = await p; if (!live.current || my !== turn.current) throw GONE; return r; });
    } catch (e) { if (e === GONE) return; throw e; }
    if (then === 'free') { gate.current = false; setBusy(false); }
  };
  return { busy, run, free: () => !gate.current };
}
export const wobble = (on: boolean) => (on ? { animate: { rotate: [-5, 5], scale: 1.1 }, transition: { duration: 0.35, repeat: Infinity, repeatType: 'mirror' as const } } : { animate: { rotate: 0, scale: 1 }, transition: { duration: 0.15 } });

/**
 * Rounds with one right answer: the host says the sentence, the child picks,
 * a wrong pick gets "Listen again", and after two the right one wobbles.
 */
export function useRounds<R extends { s: Sentence; card: string }>(rounds: R[], api: GameApi, intro: string, opts: { by?: 'host' | 'kid'; say?: (r: R) => Line; end?: () => Promise<unknown> | void } = {}) {
  const live = useLive();
  const [n, setN] = useState(0);
  const [misses, setMisses] = useState(0);
  const [busy, setBusy] = useState(true);
  const [won, setWon] = useState(false);
  const gate = useRef(true);
  const lock = (b: boolean) => { gate.current = b; setBusy(b); };
  // a game that asks in its own way passes an empty line
  const ask = async (k: number) => { const l = opts.say ? opts.say(rounds[k]) : rounds[k].s; if (l) await api[opts.by ?? 'host'](l); };
  useEffect(() => {
    (async () => { if (intro) await api.host(intro); if (!live.current) return; lock(false); await ask(0); })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const answer = async (ok: boolean) => {
    if (gate.current) return;
    lock(true);
    if (!ok) {
      setMisses((m) => m + 1);
      sfx.oops();
      await api.host(MUM.oops);
      if (!live.current) return;
      lock(false);
      await ask(n);
      return;
    }
    sfx.yay();
    setWon(true);
    api.record(rounds[n].card, !misses);
    await say(pick(PRAISE));
    if (!live.current) return;
    await api.kid(rounds[n].s, true);
    await wait(500);
    if (!live.current) return;
    if (n + 1 === rounds.length) { if (opts.end) await opts.end(); else api.done(); return; }
    setWon(false); setMisses(0); setN(n + 1);
    await wait(350);
    if (!live.current) return;
    lock(false);
    ask(n + 1);
  };
  return { n, r: rounds[n], misses, busy, won, hint: misses > 1 && !won, answer, hear: () => { if (!gate.current) ask(n); } };
}

export const Panel = ({ q, children, hear }: { q: string; children?: ReactNode; hear?: () => void }) => (
  <div className="ask">
    <div className="askq">{q}</div>
    {children}
    {hear && <div className="actions"><Big kind="soft" onClick={hear}>🔊 Hear it</Big></div>}
  </div>
);

export type Go = <T>(p: Promise<T>) => Promise<T>;
export const nudge = { whileTap: { scale: 0.88 } };
export const hop = { animate: { y: [0, -12] }, transition: { duration: 0.3, repeat: Infinity, repeatType: 'mirror' as const } };
/** a little band plays while they do it */
export function useBand() {
  const live = useLive();
  return async (ms: number) => { for (let i = 0; i * 120 < ms && live.current; i++) { sfx.beat(i); await wait(120); } };
}
