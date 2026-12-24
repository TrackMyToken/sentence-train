import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { playVoice, sfx, stop as hush } from '../engine/audio';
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

/** the card with the magic words; the wand moves with his voice */
export function SpellCard({ text, ear, level }: { text: string; ear: Ear; level: number }) {
  return (
    <div className="spells9">
      <div className="spell9">
        <motion.span animate={{ rotate: ear === 'listen' ? -10 + level * 60 : -10, scale: 1 + level * 0.5 }} transition={{ duration: 0.12 }}>🪄</motion.span>
        <b>{text}</b>
      </div>
      {ear && <EarView ear={ear} level={level} />}
    </div>
  );
}

/**
 * The microphone for free talk. It starts by itself as soon as it is his turn, and ends when he is quiet;
 * a tap starts it again or ends it early. `onSaid` gets the recording, if there is one.
 * `help`: when nothing comes, Leo shows it once, and then the phone listens again.
 */
export function Mic({ onSaid, help, replay = true, secs = 9, disabled }: { onSaid: (url: string | null) => void; help?: () => void; replay?: boolean; secs?: number; disabled?: boolean }) {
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
    const rest = () => { on.current = false; setState('idle'); };
    if (self && !h?.heard) {
      rest();
      if (h && !helped.current) { helped.current = true; help?.(); }
      return;
    }
    helped.current = false;
    if (!h) await Promise.race([wait(5000), new Promise<void>((res) => { timer.current = res; })]);
    if (!mine()) return;
    const url = h?.url ?? null;
    if (url && replay) { setState('play'); await playVoice(url, secs + 2); await wait(150); }
    if (!mine()) return;
    rest();
    onSaid(url);
  };
  useEffect(() => {
    live.current = true;
    if (!disabled) start(true);
    return () => { live.current = false; on.current = false; letGo(ctl.current); setState('idle'); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [disabled]);
  const tap = () => {
    if (disabled || state === 'play') return;
    if (state === 'on') { ctl.current.stop?.(); timer.current?.(); } else start(false);
  };
  return (
    <motion.button className={`mic8 ${state}`} aria-label="Talk" disabled={disabled} onClick={tap} animate={{ scale: 1 }}>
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
  useEffect(() => { live.current = true; return () => { live.current = false; letGo(ctl.current); }; }, []);
  const hear = async (help?: () => Promise<unknown>, think = 5000): Promise<Said> => {
    for (let turn = 0; ; turn++) {
      const said = await hearChild(think, setEar, setLevel, (ctl.current = {}), true);
      if (!live.current || said === 'skip') return 'skip';
      if (said === 'off') await wait(2600);
      setEar(null);
      if (said !== 'quiet' || turn || !live.current) return said;
      await help?.();
      if (!live.current) return 'skip';
    }
  };
  return { ear, level, hear };
}
