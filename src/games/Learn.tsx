import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { say, sfx, stop } from '../engine/audio';
import { useAgain } from '../engine/idle';
import { askMic } from '../engine/mic';
import { firstOf } from '../content/first';
import { L } from '../content/lines';
import type { Card, StoryPage } from '../content/types';
import { Big, Stage, WordCard, Words, useReader, wait } from '../ui/kit';
import { useSession } from './common';
import { ScenePlayer } from './ScenePlayer';

/* ---------- Intro: the sentence of today and its picture; on a review day one from each of the days it brings back ---------- */
export function Intro() {
  const { day, talk, done } = useSession();
  const cards = useMemo(() => firstOf(day), [day]), many = cards.length > 1, n = cards.length || day.recipe.length;
  const [at, setAt] = useState(-1);
  const { lit, read } = useReader();
  const hear = async (i: number) => {
    setAt(i);
    const ok = await (cards.length ? read(cards[i].s) : say(day.recipe[i].t));
    if (ok) setAt(-1);
    return ok;
  };
  const again = (i: number) => { stop(); sfx.tap(); hear(i); };
  useAgain(() => talk(L.tapStart, 'happy'));
  useEffect(() => {
    let on = true;
    (async () => {
      if (day.n === 1) { if (!(await talk(day.intro)) || !on) return; await wait(300); if (on) hear(0); return; }
      if (!(await talk(day.review ? L.known : L.fresh, 'wow')) || !on) return;
      for (let i = 0; i < n; i++) { await wait(250); if (!on || !(await hear(i)) || !on) return; }
      await wait(500);
      if (on) talk(day.intro);
    })();
    return () => { on = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day, talk]);
  return (
    <div className="step">
      {many ? (
        <div className={`first9 n${n}`}>
          {cards.map((c, i) => (
            <motion.button key={i} className={at === i ? 'on' : ''} aria-label={c.s.words.map((w) => w.t).join(' ')} onClick={() => again(i)} initial={{ scale: 0 }} animate={{ scale: at === i ? 1.05 : 1 }} transition={{ delay: at < 0 ? 0.1 + i * 0.12 : 0, type: 'spring', stiffness: 260, damping: 20 }}>
              <Stage scene={c.scene} small />
              <p className="bwords">{c.s.words.map((w, k) => <b key={k} className={`bw r-${w.r} ${at === i && lit === k ? 'lit' : ''}`}>{w.t}{k === c.s.words.length - 1 ? c.s.end : ''}</b>)}</p>
            </motion.button>
          ))}
        </div>
      ) : (
        <>
          <div className="recipe">
            {(cards[0]?.s.words ?? day.recipe).map((w, i, all) => (
              <motion.div key={i} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 + i * 0.12 }}>
                <WordCard w={w} last={i === all.length - 1} end={cards[0]?.s.end ?? ''} lit={cards[0] ? lit === i : at === i} />
              </motion.div>
            ))}
          </div>
          <button className={`look9 ${at >= 0 ? 'on' : ''}`} aria-label="🔊" onClick={() => again(0)}>
            <Stage scene={cards[0]?.scene ?? { bg: day.scene?.bg ?? 'meadow', layers: [{ art: `people/${day.scene?.cast?.host.id ?? 'mum'}-cheer`, x: 50, y: 92, size: 26 }] }} />
          </button>
        </>
      )}
      <div className="actions">
        <Big onClick={async () => { stop(); await askMic(); done(); }}>{L.start} ▶</Big>
      </div>
    </div>
  );
}

/* ---------- Story: a situation story if the day has one, else animated pictures ---------- */
export function Story() {
  const { day } = useSession();
  if (day.scene) return <SceneStep />;
  return <PictureStory />;
}

function SceneStep() {
  const { day, talk, show, done } = useSession();
  const [ready, setReady] = useState(false);
  useEffect(() => { talk(L.story).then(() => setReady(true)); }, [talk]);
  return (
    <div className="step">
      {ready ? <ScenePlayer story={day.scene!} onDone={() => done()} onOver={() => talk(L.storyAgain)} onAgain={() => show(L.story)} /> : <Stage scene={{ bg: day.scene!.bg, layers: [] }} />}
    </div>
  );
}

function PictureStory() {
  const { day, talk, done } = useSession();
  const [i, setI] = useState(0);
  const { lit, read } = useReader();
  const page: StoryPage = day.story[i];
  const auto = useRef(true);

  useEffect(() => {
    let live = true;
    (async () => {
      if (i === 0 && !(await talk(L.story))) return;
      await wait(400);
      if (!live) return;
      const ok = await read(page.s);
      if (!ok || !live) return;
      await wait(1300);
      if (live && auto.current) next();
    })();
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);

  const next = () => { stop(); if (i + 1 < day.story.length) setI(i + 1); else done(); };

  return (
    <div className="step">
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ x: 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -60, opacity: 0 }}>
          <Stage scene={page.scene} />
        </motion.div>
      </AnimatePresence>
      <Words s={page.s} lit={lit} />
      <div className="dots">{day.story.map((_, k) => <i key={k} className={k <= i ? 'on' : ''} />)}</div>
      <div className="actions">
        <Big kind="soft" onClick={() => { auto.current = false; read(page.s); }}>🔊 Again</Big>
        <Big onClick={next}>Next ▶</Big>
      </div>
    </div>
  );
}

/* ---------- Echo: Owl says it, he says it back, then together ---------- */
export function Echo({ cards }: { cards: Card[] }) {
  const { talk, done, show } = useSession();
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<'listen' | 'you' | 'together'>('listen');
  const { lit, read } = useReader();
  const c = cards[i];

  useEffect(() => {
    let live = true;
    (async () => {
      if (i === 0 && !(await talk(L.echo))) return;
      setPhase('listen');
      if (!(await read(c.s)) || !live) return;
      setPhase('you');
      if (!(await talk(L.yourTurn, 'think')) || !live) return;
      await wait(3200);
      if (!live) return;
      setPhase('together');
      show(L.together, 'happy');
      await say(L.together);
      if (!live) return;
      await read(c.s, 0.9);
      if (!live) return;
      await wait(700);
      if (live) { if (i + 1 < cards.length) setI(i + 1); else done(); }
    })();
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);

  return (
    <div className="step">
      <Stage scene={c.scene}>
        {phase === 'you' && (
          <motion.div className="mic" initial={{ scale: 0 }} animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 1 }}>
            🎤
          </motion.div>
        )}
      </Stage>
      <Words s={c.s} lit={lit} />
      <div className="phase">{phase === 'listen' ? '👂 Listen' : phase === 'you' ? '🗣️ Your turn' : '🙌 Together'}</div>
      <div className="actions">
        <Big kind="soft" onClick={() => { stop(); if (i + 1 < cards.length) setI(i + 1); else done(); }}>Skip ▶</Big>
      </div>
    </div>
  );
}

/* ---------- Chant: clap-along rhythm for fluency ---------- */
export function Chant() {
  const { day, talk, done } = useSession();
  const [line, setLine] = useState(-1);
  const [round, setRound] = useState(0);
  const { lit, read } = useReader();
  const cards = day.chant.map((s) => day.cards.find((c) => c.s.id === s.id)!).filter(Boolean);
  const [beat, setBeat] = useState(false);

  useEffect(() => {
    let live = true;
    const clap = async (n: number, gap: number) => {
      for (let k = 0; k < n && live; k++) { sfx.clap(); setBeat(true); await wait(120); setBeat(false); await wait(gap - 120); }
    };
    (async () => {
      if (!(await talk(L.chant, 'happy'))) return;
      for (let r = 0; r < 2 && live; r++) {
        setRound(r);
        if (r === 1 && !(await talk(L.chantAgain, 'wow'))) return;
        const gap = r === 0 ? 520 : 420;
        await clap(4, gap);
        for (let k = 0; k < cards.length && live; k++) {
          setLine(k);
          if (!(await read(cards[k].s, r === 0 ? 1 : 1.12))) return;
          await clap(2, gap);
        }
      }
      if (live) done();
    })();
    return () => { live = false; stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const c = cards[Math.max(0, line)];
  return (
    <div className="step">
      <Stage scene={c.scene}>
        <motion.div className="clap" animate={beat ? { scale: 1.4, rotate: -10 } : { scale: 1, rotate: 0 }}>👏</motion.div>
      </Stage>
      <Words s={c.s} lit={line >= 0 ? lit : -1} />
      <div className="dots">{cards.map((_, k) => <i key={k} className={k <= line ? 'on' : ''} />)}<b>{round === 1 ? ' faster!' : ''}</b></div>
      <div className="actions">
        <Big kind="soft" onClick={() => { stop(); done(); }}>Skip ▶</Big>
      </div>
    </div>
  );
}
