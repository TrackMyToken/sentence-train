import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { playVoice, sfx, stop as hush } from '../engine/audio';
import { fresh, useAgain, useIdle } from '../engine/idle';
import { deaf, letGo, listen, type EarCtl } from '../engine/mic';
import { wait } from '../ui/kit';

/*
 * How the child talks with the app. The phone listens by itself: a little "ding", a big ear,
 * and when he stops talking he hears his own voice. Nobody has to tap.
 */
export type Ear = /** the phone listens */ 'listen' | /** he hears himself */ 'you' | /** no microphone: it is simply his turn */ 'say' | null;
/** heard: he said something; quiet: nothing came; off: there is no microphone; skip: somebody went on */
export type Said = 'heard' | 'quiet' | 'off' | 'skip';

/** `magic`: one or two words, and something happens at once, so he does not hear himself first */
export async function hearChild(think: number, show: (e: Ear) => void, level: (v: number) => void, ctl: EarCtl, magic = false): Promise<Said> {
  sfx.ding();
  if (deaf()) { show('say'); return 'off'; }
  show('listen');
  await wait(320);
  const h = await listen({ think, onLevel: level, ...(magic ? { quiet: 700, least: 130 } : {}) }, ctl);
  if (ctl.gone) return 'skip';
  level(0);
  if (!h) { show('say'); return 'off'; }
  if (!h.heard) return 'quiet';
  fresh();
  if (h.url && !magic) { show('you'); await playVoice(h.url); }
  if (h.url) URL.revokeObjectURL(h.url);
  return 'heard';
}

/** the big ear: it grows with his voice */
export function EarView({ ear, level }: { ear: Ear; level: number }) {
  const you = ear === 'you', self = ear !== 'listen';
  return (
    <div className={`ear9 ${you ? 'you' : ''}`}>
      <motion.span key={String(self)} animate={{ scale: self ? [1, 1.15] : 1 + level * 0.55 }} transition={self ? { duration: 0.3, repeat: Infinity, repeatType: 'mirror' } : { duration: 0.09 }}>{you ? '🔊' : self ? '🗣️' : '👂'}</motion.span>
      <b>{you ? <>That<br />is you!</> : <>Now you!<br />Say it!</>}</b>
    </div>
  );
}

/** where a magic words scene is: he watches, he hears the words, he says them, and they work */
export type Deed = 'watch' | 'hear' | 'say' | 'magic';
const WAY: [string, string][] = [['👂', 'Listen'], ['🗣️', 'Say it'], ['✨', 'Magic!']];

/**
 * Under a magic words scene. Three pictures show the way: listen, say it, and it works. The card with the words says them
 * when he taps it, the wand moves with his voice, and when he has said them, the card flies up into the picture.
 */
export function SpellPanel({ deed, card, when, ear, level, onCard }: { deed: Deed; card: string; when?: string; ear: Ear; level: number; onCard: () => void }) {
  const at = deed === 'say' ? 1 : deed === 'magic' ? 2 : 0;
  return (
    <div className="spells9">
      <div className="way9" aria-hidden>
        {WAY.map(([icon, name], i) => <span key={name} className={i === at ? 'on' : i < at ? 'was' : ''}><i>{icon}</i>{name}</span>)}
      </div>
      <AnimatePresence>
        {card && (
          <motion.button key={card} className="spell9" aria-label={`Hear: ${card}`} onClick={onCard} whileTap={{ scale: 0.95 }}
            initial={{ scale: 0.3, opacity: 0, y: 30 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ y: '-52vw', scale: 0.35, rotate: 14, opacity: [1, 1, 0] }} transition={{ duration: 0.45, ease: 'easeOut' }}>
            {when && <small>When {when}:</small>}
            <motion.span animate={{ rotate: ear === 'listen' ? -10 + level * 60 : -10, scale: 1 + level * 0.5 }} transition={{ duration: 0.12 }}>🪄</motion.span>
            <b>{card}</b>
            <i>🔊</i>
          </motion.button>
        )}
      </AnimatePresence>
      {ear ? <EarView ear={ear} level={level} /> : <span className="hint">{deed === 'watch' ? '👀 Watch and listen' : deed === 'magic' ? 'Your words did it!' : ''}</span>}
    </div>
  );
}

/**
 * The microphone for free talk. It starts by itself as soon as it is his turn, and ends when he is quiet;
 * a tap starts it again or ends it early. `onSaid` gets the recording, if there is one.
 * `help`: when nothing comes, Leo shows it once, and then the phone listens again; `nothing`: and again nothing came.
 * `rest`: what stands there while somebody else talks.
 */
export function Mic({ onSaid, help, nothing, replay = true, secs = 9, disabled, rest }: { onSaid: (url: string | null) => void; help?: () => void; nothing?: () => void; replay?: boolean; secs?: number; disabled?: boolean; rest?: ReactNode }) {
  const [state, setState] = useState<'idle' | 'on' | 'play'>('idle');
  const [level, setLevel] = useState(0);
  const ctl = useRef<EarCtl>({});
  const live = useRef(true);
  const on = useRef(false);
  const helped = useRef(false);
  /** ends the thinking time when there is no microphone */
  const timer = useRef<(() => void) | null>(null);

  const start = async (self: boolean) => {
    if (on.current || (self && deaf())) return;
    on.current = true;
    const c: EarCtl = (ctl.current = {});
    const mine = () => live.current && ctl.current === c;
    hush();
    setState('on');
    sfx.ding();
    await wait(300);
    // free talk has longer pauses than one sentence
    const h = await listen({ think: 7000, quiet: secs > 10 ? 3000 : 2000, max: secs * 1000, onLevel: setLevel }, c);
    if (!mine()) return;
    setLevel(0);
    const idle = () => { on.current = false; setState('idle'); };
    if (self && !h?.heard) {
      idle();
      if (h && !helped.current) { helped.current = true; help?.(); } else if (h) nothing?.();
      return;
    }
    helped.current = false;
    fresh();
    if (!h) await Promise.race([wait(5000), new Promise<void>((res) => { timer.current = res; })]);
    if (!mine()) return;
    const url = h?.url ?? null;
    if (url && replay) { setState('play'); await playVoice(url, secs + 2); await wait(150); }
    if (!mine()) return;
    idle();
    onSaid(url);
  };
  useEffect(() => {
    live.current = true;
    if (!disabled) start(true);
    // somebody else talks now (Leo helps, the friend asks again): what was heard until then does not count any more
    return () => { live.current = false; on.current = false; letGo(ctl.current); ctl.current = {}; setState('idle'); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [disabled]);
  // he is quiet for a long time: he hears once more what he can say, and the phone listens again
  useAgain(help && (() => { if (!on.current && !disabled) help(); }));
  const now = useIdle() > 0 && state === 'idle' && !disabled;
  const tap = () => {
    if (disabled || state === 'play') return;
    if (state === 'on') { ctl.current.stop?.(); timer.current?.(); } else start(false);
  };
  if (disabled && rest && state === 'idle') return <div className="mic8 rest">{rest}</div>;
  return (
    <motion.button className={`mic8 ${state} ${now ? 'now9' : ''}`} aria-label="Talk" disabled={disabled} onClick={tap} animate={{ scale: 1 }}>
      <motion.span animate={{ scale: state === 'on' ? 1 + level * 0.6 : 1 }} transition={{ duration: 0.09 }}>{state === 'on' ? '👂' : state === 'play' ? '🔊' : '🎤'}</motion.span>
      <b>{state === 'on' ? 'I am listening! Talk!' : state === 'play' ? 'That is you!' : 'Tap and talk'}</b>
    </motion.button>
  );
}

/**
 * One short sentence, and something happens at once: a door opens, a friend answers.
 * When nothing comes, `help` shows it and he tries once more; then the game goes on in any case.
 */
export function useQuick() {
  const [ear, setEar] = useState<Ear>(null);
  const [level, setLevel] = useState(0);
  const ctl = useRef<EarCtl>({});
  const live = useRef(true);
  /** he tapped a picture while the phone listened: this comes first, then it listens again */
  const before = useRef<(() => Promise<unknown>) | null>(null);
  useEffect(() => { live.current = true; return () => { live.current = false; letGo(ctl.current); }; }, []);
  const first = (say: () => Promise<unknown>) => { before.current = say; if (ear) letGo(ctl.current); };
  const forget = () => { before.current = null; };
  const hear = async (help?: () => Promise<unknown>, think = 5000): Promise<Said> => {
    for (let turn = 0, taps = 0; ; turn++) {
      // tapped already while the question was asked
      const said = before.current ? 'skip' : await hearChild(think, setEar, setLevel, (ctl.current = {}), true);
      if (said === 'off') await wait(2600);
      if (!live.current) return 'skip';
      if (before.current) {
        const say = before.current;
        before.current = null; turn = -1;
        setEar(null);
        await say();
        if (!live.current) return 'skip';
        // he only taps pictures: that is an answer, too
        if (++taps > 3) return 'quiet';
        continue;
      }
      if (said === 'skip') return 'skip';
      setEar(null);
      if (said !== 'quiet' || turn || !live.current) return said;
      await help?.();
      if (!live.current) return 'skip';
    }
  };
  return { ear, level, hear, first, forget };
}
