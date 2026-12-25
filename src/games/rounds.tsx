import { motion } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { say, sayLast, sfx } from '../engine/audio';
import { useAgain, useStuck } from '../engine/idle';
import { ideasOf } from '../content/build';
import { MUM } from '../content/practice';
import { PRAISE } from '../content/lines';
import type { GameData, Sentence, Turn } from '../content/types';
import { Big, Pic, pick, wait } from '../ui/kit';
import { Mic, type useQuick } from './Talk';

/** What every one-of-a-kind game shares: how it talks to the scene, and rounds with one right answer. */
export type Line = Sentence | string;
/** what a game may do with the scene around it */
export interface GameApi {
  stage: HTMLElement;
  /** the host / the kid character says a line in a bubble, then the bubble goes away (`stay`: it stays, because he has to answer it) */
  host: (l: Line, how?: { stay?: boolean; pose?: 'talk' | 'cheer' }) => Promise<unknown>;
  kid: (l: Line, jump?: boolean) => Promise<unknown>;
  /** the host's question stands there again, without a word */
  keep: (t: string) => void;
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
type Script = (go: Go) => Promise<unknown>;
/** a script of things said and done one after the other; it stops by itself when the game leaves the screen */
export function useScript() {
  const live = useLive();
  const [busy, setBusy] = useState(true);
  const gate = useRef(true);
  const turn = useRef(0);
  /** he tapped "Leo helps" or a picture while somebody still talked */
  const later = useRef<Script | null>(null);
  const [waiting, setWaiting] = useState(false);
  const forget = () => { later.current = null; setWaiting(false); };
  const run = async (fn: Script, then: 'free' | 'busy' = 'free') => {
    // a new script always replaces the one before it
    const my = ++turn.current;
    forget();
    gate.current = true;
    setBusy(true);
    try {
      await fn(async (p) => { const r = await p; if (!live.current || my !== turn.current) throw GONE; return r; });
    } catch (e) { if (e === GONE) return; throw e; }
    // its last line began another script: that one is in charge now
    if (then === 'busy' || my !== turn.current) return;
    if (later.current) { run(later.current); return; }
    gate.current = false;
    setBusy(false);
  };
  /** does it now, or as soon as everybody has finished talking: a tap must never do nothing */
  const soon = (fn: Script) => { if (!gate.current) run(fn); else { later.current = fn; setWaiting(true); } };
  /** Leo shows it: because he tapped him, or because nothing came; a second tap meanwhile changes nothing */
  const helping = useRef(false);
  const [helps, setHelps] = useState(false);
  const help = (fn: Script) => {
    if (helping.current) return;
    soon(async (go) => {
      helping.current = true; setHelps(true);
      try { await fn(go); } finally { helping.current = false; setHelps(false); }
    });
  };
  return { busy, run, free: () => !gate.current, soon, waiting, forget, help, helps };
}
/** "now this one": the button to press swells, for a child who cannot read what stands on it */
export const swell = (on: boolean) => (on ? { 'data-hint': '', animate: { scale: [1, 1.09] }, transition: { duration: 0.45, repeat: Infinity, repeatType: 'mirror' as const } } : { animate: { scale: 1 }, transition: { duration: 0.15 } });
/** the right one shows itself (`data-hint`: so that a test finds it) */
export const wobble = (on: boolean) => (on ? { 'data-hint': '', animate: { rotate: [-5, 5], scale: 1.1 }, transition: { duration: 0.35, repeat: Infinity, repeatType: 'mirror' as const } } : { animate: { rotate: 0, scale: 1 }, transition: { duration: 0.15 } });

/**
 * Rounds with one right answer: the host says the sentence, the child picks,
 * a wrong pick gets "Listen again", and after two the right one wobbles. It also wobbles when he does nothing for a long time.
 */
export function useRounds<R extends { s: Sentence; card: string }>(rounds: R[], api: GameApi, intro: string, opts: { by?: 'host' | 'kid'; say?: (r: R) => Line; end?: () => Promise<unknown> | void } = {}) {
  const live = useLive();
  const [n, setN] = useState(0);
  const [misses, setMisses] = useState(0);
  const stuck = useStuck(misses);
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
  return { n, r: rounds[n], misses, busy, won, hint: stuck && !won, answer, hear: () => { if (!gate.current) ask(n); } };
}

/**
 * What stands under the picture. When he does nothing, he hears `again`, or the same as from the button (`hear`),
 * or the last sentence that was said. `free`: there is no wrong answer, so everything that he can take hops.
 */
export function Panel({ q, children, hear, again, free }: { q: string; children?: ReactNode; hear?: () => void; again?: () => unknown; free?: boolean }) {
  useAgain(again ?? hear ?? (children ? sayLast : null), true);
  const stuck = useStuck();
  return (
    <div className={`ask ${free && stuck ? 'pick9' : ''}`}>
      <div className="askq">{q}</div>
      {children}
      {hear && <div className="actions"><Big kind="soft" onClick={hear}>🔊 Hear it</Big></div>}
    </div>
  );
}

export type Go = <T>(p: Promise<T>) => Promise<T>;

/** Leo's own button: he says it, once, and then it is the child's turn again. While somebody talks, he waits and shows it. */
export function LeoHelps({ s, help }: { s: ReturnType<typeof useScript>; help: Script }) {
  // a tap that waits is for the question that stands there then
  const now = useRef(help), on = s.helps;
  now.current = help;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => s.forget, []);
  const tap = () => { sfx.tap(); s.help((go) => now.current(go)); };
  return (
    <motion.button className={`leo9 ${on ? 'on' : s.waiting ? 'soon' : ''}`} aria-label="Leo helps" whileTap={{ scale: 0.94, y: 3 }} onClick={tap}>
      <span><Pic k={on ? 'people/leo-point' : 'people/leo-stand'} /></span><b>Leo helps</b><i>{on ? '🔊' : s.waiting ? '⏳' : '💡'}</i>
    </motion.button>
  );
}
/** his turn to talk: the phone listens by itself; Leo helps when he taps him, and also when nothing comes */
export function SayIt({ s, help, children, ...mic }: { s: ReturnType<typeof useScript>; help: Script; children?: ReactNode; onSaid: (url: string | null) => void; replay?: boolean; secs?: number }) {
  return <><Mic {...mic} disabled={s.busy} help={() => s.help(help)} /><div className="actions"><LeoHelps s={s} help={help} />{children}</div></>;
}

/**
 * What he could say: three pictures under a free question. He taps one, Leo says it, and then the phone listens again.
 * When nothing comes, `help` says the picture that he tapped, or the first one. `after`: the question stands there again.
 */
export function useIdeas(s: ReturnType<typeof useScript>, api: GameApi, t: Pick<Turn, 'hint' | 'ideas'>, after?: () => void, /** the game listens by itself */ ear?: ReturnType<typeof useQuick>) {
  const list = ideasOf(t);
  const [on, setOn] = useState(-1);
  /** how many pictures he tapped himself and heard: when he says nothing then, or after the fourth, the last one is his answer */
  const mine = useRef(0), answer = useRef<(() => void) | null>(null);
  /** the friend tells him that he can tap them; `leo`: Leo shows it first */
  const [show, setShow] = useState<'leo' | 'you' | null>(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { setOn(-1); setShow(null); mine.current = 0; if (ear) ear.forget(); else s.forget(); }, [t]);
  const tell = async (go: Go, i: number) => { setOn(i); await go(api.kid(list[i].text)); after?.(); };
  /** the picture lights up at once; Leo says it as soon as the friend has finished */
  const choose = (i: number, his?: boolean) => {
    setOn(i);
    if (ear) { ear.first(() => tell((p) => p, i)); return; }
    s.soon(async (go) => { await tell(go, i); if (his && ++mine.current > 3) { setOn(i); answer.current?.(); } });
  };
  const cards = (
    <>
      <div className="ideas9">
        {list.map((x, i) => (
          <motion.button key={x.text} aria-label={`idea: ${x.text}`} className={on === i ? 'on' : ''} initial={{ scale: 0 }} animate={show === 'you' ? { scale: 1.06, rotate: [-4, 4] } : { scale: 1, rotate: 0 }}
            transition={show === 'you' ? { duration: 0.3, repeat: Infinity, repeatType: 'mirror', delay: i * 0.08 } : { duration: 0.25, delay: on < 0 ? i * 0.12 : 0 }} whileTap={{ scale: 0.9 }} onClick={() => { sfx.tap(); choose(i, true); }}>
            <Pic k={x.art} />
            {show === 'leo' && !i && <motion.i className="hand9" aria-hidden initial={{ y: 30, opacity: 0 }} animate={{ y: [18, 0], opacity: 1 }} transition={{ opacity: { duration: 0.2 }, y: { duration: 0.4, repeat: Infinity, repeatType: 'mirror' } }}>👆</motion.i>}
          </motion.button>
        ))}
      </div>
      <p className="tip9">{on >= 0 ? `“${list[on].text}”` : 'Tap a picture for an answer, or say your own!'}</p>
    </>
  );
  return { cards, tell, setShow, help: () => choose(Math.max(on, 0)), /** the game's own "he answered": the picture that he tapped counts, too */ or: (go: () => void) => { answer.current = go; return () => { if (mine.current && s.free()) go(); }; } };
}
export const nudge = { whileTap: { scale: 0.88 } };
export const hop = { animate: { y: [0, -12] }, transition: { duration: 0.3, repeat: Infinity, repeatType: 'mirror' as const } };
/** a little band plays while they do it */
export function useBand() {
  const live = useLive();
  return async (ms: number) => { for (let i = 0; i * 120 < ms && live.current; i++) { sfx.beat(i); await wait(120); } };
}
