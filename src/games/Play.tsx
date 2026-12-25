import { motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { say, sayWord, sfx, stop } from '../engine/audio';
import { useAgain, useIdle, useStuck } from '../engine/idle';
import { recordAnswer } from '../engine/store';
import { L } from '../content/lines';
import type { Card, Sentence } from '../content/types';
import { Big, Confetti, Stage, WordCard, Words, shuffle, useReader, wait } from '../ui/kit';
import { useSession } from './common';

/* ---------- Find the picture ---------- */
export function Find({ card, others }: { card: Card; others: Card[] }) {
  const { talk, praise, done } = useSession();
  const { lit, read } = useReader();
  const opts = useMemo(() => shuffle([card, ...others]), [card, others]);
  const [wrong, setWrong] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  const missed = useRef(false);
  useAgain(!right && (async () => { if (await talk(L.find)) read(card.s); }));
  const stuck = useStuck(wrong.length) && !right;

  useEffect(() => {
    (async () => { if (await talk(L.find)) read(card.s); })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card]);

  const tap = async (c: Card) => {
    if (right || wrong.includes(c.id)) return;
    if (c.id === card.id) {
      setRight(true); sfx.yay(); recordAnswer(card.id, !missed.current);
      await praise(); await read(card.s); await wait(400);
      done({ missed: missed.current ? [card.id] : [] });
    } else {
      missed.current = true; sfx.oops(); setWrong((w) => [...w, c.id]);
      if (await talk(L.notThat, 'think')) read(card.s);
    }
  };

  return (
    <div className="step">
      <Words s={card.s} lit={lit} size="s" nopic={!right} />
      <div className="choices">
        {opts.map((c) => (
          <motion.button key={c.id} className={`choice ${wrong.includes(c.id) ? 'no' : ''} ${right && c.id === card.id ? 'yes' : ''} ${stuck && c.id === card.id ? 'now9' : ''}`}
            whileTap={{ scale: 0.95 }} animate={wrong.includes(c.id) ? { x: [0, -10, 10, -6, 0] } : {}} onClick={() => tap(c)}>
            <Stage scene={c.scene} small />
          </motion.button>
        ))}
      </div>
      <div className="actions"><Big kind="soft" onClick={() => read(card.s)}>🔊 Hear it</Big></div>
      {right && <Confetti n={14} />}
    </div>
  );
}

/* ---------- Word train: put the words in order ---------- */
export function Train({ card }: { card: Card }) {
  const { talk, praise, done, show } = useSession();
  const s = card.s;
  const pool = useMemo(() => {
    let p: number[];
    do p = shuffle(s.words.map((_, i) => i)); while (p.length > 1 && p.every((v, i) => v === i));
    return p;
  }, [s]);
  const [placed, setPlaced] = useState(0);
  const [used, setUsed] = useState<number[]>([]);
  const [hint, setHint] = useState(-1);
  const [shake, setShake] = useState(-1);
  const [leaving, setLeaving] = useState(false);
  const misses = useRef(0);
  const { lit, read } = useReader();

  useEffect(() => {
    (async () => { if (await talk(L.train)) read(s); })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card]);

  const same = (a: number, b: number) => s.words[a].t.toLowerCase() === s.words[b].t.toLowerCase();
  const over = placed >= s.words.length;
  useAgain(!over && (() => read(s)));
  // he does not know how to go on: the next word shows itself
  const idle = useIdle(), show9 = hint >= 0 ? hint : idle && !over ? pool.find((p) => !used.includes(p) && same(p, placed)) ?? -1 : -1;

  const tap = async (idx: number) => {
    if (used.includes(idx) || placed >= s.words.length) return;
    if (same(idx, placed)) {
      sfx.pop(); sayWord(s.words[idx].t);
      setUsed((u) => [...u, idx]); setHint(-1);
      const n = placed + 1; setPlaced(n);
      if (n === s.words.length) {
        recordAnswer(card.id, misses.current === 0);
        await wait(500); sfx.yay(); await praise(); await read(s);
        setLeaving(true); sfx.whoosh(); await wait(1300);
        done({ missed: misses.current > 1 ? [card.id] : [] });
      }
    } else {
      misses.current++; sfx.oops(); setShake(idx); setTimeout(() => setShake(-1), 450);
      const target = s.words[placed].t;
      show(`${L.findWord} "${target}"`, 'think');
      await sayWord(s.words[idx].t);
      await say(`${L.findWord} ${target}`);
      const right = pool.find((p) => !used.includes(p) && same(p, placed));
      if (right !== undefined) setHint(right);
    }
  };

  return (
    <div className="step">
      <Stage scene={card.scene} small />
      <motion.div className="train" animate={leaving ? { x: '-120vw' } : { x: 0 }} transition={{ duration: 1.2, ease: 'easeIn' }}>
        <span className="engine">🚂</span>
        {s.words.map((w, i) => (
          <span key={i} className={`car c-${w.r}`}>
            {i < placed && <WordCard w={w} last={i === s.words.length - 1} end={s.end} lit={lit === i} size="s" onClick={() => sayWord(w.t)} />}
          </span>
        ))}
      </motion.div>
      <div className="pool">
        {pool.map((idx) => (
          <motion.div key={idx} data-hint={show9 === idx ? '' : undefined} animate={shake === idx ? { x: [0, -10, 10, -6, 0] } : show9 === idx ? { scale: [1, 1.12, 1] } : { scale: 1 }} transition={show9 === idx ? { repeat: Infinity, duration: 0.8 } : {}}>
            <WordCard w={s.words[idx]} hidden={used.includes(idx)} onClick={() => tap(idx)} />
          </motion.div>
        ))}
      </div>
      <div className="actions"><Big kind="soft" onClick={() => read(s)}>🔊 Hear it</Big></div>
    </div>
  );
}

/* ---------- True or silly ---------- */
export function Silly({ card, shown }: { card: Card; shown: Sentence }) {
  const { talk, praise, done } = useSession();
  const isTrue = shown.id === card.s.id;
  const [s, setS] = useState(shown);
  const [over, setOver] = useState(false);
  const [shakeBtn, setShakeBtn] = useState<'t' | 's' | ''>('');
  const missed = useRef(false);
  const { lit, read } = useReader();
  useAgain(!over && (async () => { if (await read(shown)) talk(L.silly); }));
  const stuck = useStuck() && !over;

  useEffect(() => {
    (async () => { if (await talk(L.silly)) read(shown); })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card]);

  const answer = async (saysTrue: boolean) => {
    if (over) return;
    if (saysTrue === isTrue) {
      setOver(true); sfx.yay(); recordAnswer(card.id, !missed.current);
      await praise();
      if (isTrue) await talk(L.isTrue, 'happy');
      else { await talk(L.sillyFix, 'happy'); setS(card.s); await wait(300); await read(card.s); }
      await wait(500);
      done({ missed: missed.current ? [card.id] : [] });
    } else {
      missed.current = true; sfx.oops(); setShakeBtn(saysTrue ? 't' : 's'); setTimeout(() => setShakeBtn(''), 450);
      if (await talk(L.tryAgain, 'think')) read(shown);
    }
  };

  return (
    <div className="step">
      <Stage scene={card.scene} />
      <Words s={s} lit={lit} nopic={!over} />
      <div className="tf">
        <motion.button className={`tfb t ${stuck && isTrue ? 'now9' : ''}`} whileTap={{ scale: 0.94 }} animate={shakeBtn === 't' ? { x: [0, -10, 10, 0] } : {}} onClick={() => answer(true)}><span>👍</span>True</motion.button>
        <motion.button className={`tfb s ${stuck && !isTrue ? 'now9' : ''}`} whileTap={{ scale: 0.94 }} animate={shakeBtn === 's' ? { x: [0, -10, 10, 0] } : {}} onClick={() => answer(false)}><span>🤪</span>Silly</motion.button>
      </div>
    </div>
  );
}

/* ---------- Your turn: he says it, the grown-up taps the tick ---------- */
export function Talk({ cards, name }: { cards: Card[]; name: string }) {
  const { talk, praise, done } = useSession();
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(0);
  const [ok, setOk] = useState(false);
  const { lit, read } = useReader();
  const c = cards[i];

  useEffect(() => {
    setShown(0); setOk(false);
    (async () => { if (i === 0) { if (!(await talk(L.talk))) return; } talk(c.ask, 'think'); })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);

  const help = () => {
    const n = Math.min(c.s.words.length, shown + 1);
    setShown(n);
    say(c.s.words.slice(0, n).map((w) => w.t).join(' ') + (n === c.s.words.length ? c.s.end : ''));
  };
  const hear = async () => { setShown(c.s.words.length); if (await talk(L.talkHelp, 'happy')) read(c.s); };
  useAgain(!ok && hear);
  const said = async () => {
    stop(); setOk(true); setShown(c.s.words.length); sfx.yay(); recordAnswer(c.id, true);
    await praise(); await read(c.s); await wait(500);
    if (i + 1 < cards.length) setI(i + 1); else done();
  };

  return (
    <div className="step">
      <Stage scene={c.scene} />
      <div className="words">
        {c.s.words.map((w, k) => k < shown
          ? <WordCard key={k} w={w} last={k === c.s.words.length - 1} end={c.s.end} lit={lit === k} />
          : <span key={k} className={`blank r-${w.r}`} />)}
      </div>
      <div className="actions three">
        <Big kind="soft" onClick={help}>💡 Help</Big>
        <Big kind="soft" onClick={hear}>🔊 Hear</Big>
        <Big kind="yes" onClick={said}>✅ {name ? `${name} said it` : 'Said it'}</Big>
      </div>
      {ok && <Confetti n={14} />}
    </div>
  );
}
