import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { say, sfx, stop } from '../engine/audio';
import { recordAnswer } from '../engine/store';
import { PRAISE } from '../content/lines';
import type { Actor, Beat, SceneStory, Sentence } from '../content/types';
import { Big, Pic, WordCard, Words, pick, shuffle, wait } from '../ui/kit';

interface ActorState extends Actor {
  secs: number; // duration of the current move
  enter?: 'left' | 'right' | 'top' | 'pop';
  cheer?: number; // bumps when the child found it
  shake?: number; // bumps on a wrong tap
}

interface Bubble {
  who: string;
  text?: string;
  s?: Sentence;
  lit: number;
  /** build game: how many words are placed so far */
  placed?: number;
}

type Panel =
  | { k: 'find'; b: Extract<Beat, { do: 'find' }> }
  | { k: 'build'; b: Extract<Beat, { do: 'build' }> }
  | { k: 'judge'; b: Extract<Beat, { do: 'judge' }> }
  | { k: 'echo' }
  | { k: 'ask'; b: Extract<Beat, { do: 'ask' }> };

const sentenceText = (s: Sentence) => s.words.map((w) => w.t).join(' ') + s.end;
const PEOPLE = ['leo', 'mum'];

/**
 * Plays a story scene: characters walk in, things appear, people talk in speech bubbles,
 * and practice happens inside the picture (tap the thing, help Leo say it, is Leo right?).
 */
export function ScenePlayer({ story, onDone, practice, onMiss }: { story: SceneStory; onDone: () => void; practice?: boolean; onMiss?: (card: string) => void }) {
  const init = () => Object.fromEntries(story.actors.map((a) => [a.id, { ...a, secs: 0 }])) as Record<string, ActorState>;
  const [actors, setActors] = useState<Record<string, ActorState>>(init);
  const [bubble, setBubble] = useState<Bubble | null>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [run, setRun] = useState(0);
  const [clapping, setClapping] = useState(false);
  const resolver = useRef<(v?: unknown) => void>(() => {});
  const tapRef = useRef<(id: string) => void>(() => {});
  const ref = useRef(actors);
  ref.current = actors;

  const patch = (id: string, p: Partial<ActorState>) => setActors((as) => (as[id] ? { ...as, [id]: { ...as[id], ...p } } : as));
  const until = () => new Promise((res) => { resolver.current = res; });

  useEffect(() => {
    let live = true;
    /** say a line in someone's bubble; sentences light up word by word */
    const speak = async (who: string, voice: string, line: { s?: Sentence; text?: string }) => {
      setBubble({ who, s: line.s, text: line.text, lit: -1 });
      const ok = await say(line.s ? sentenceText(line.s) : line.text || '', {
        voice,
        words: line.s ? line.s.words.map((w) => w.t) : undefined,
        onWord: line.s ? (i) => setBubble((bb) => (bb ? { ...bb, lit: i } : bb)) : undefined,
      });
      return ok && live;
    };
    (async () => {
      for (const b of story.beats) {
        if (!live) return;
        switch (b.do) {
          case 'move': {
            const a = ref.current[b.who];
            const secs = b.secs ?? Math.max(0.6, Math.abs(b.to - a.x) / 22);
            patch(b.who, { x: b.to, secs, hidden: false });
            const walking = (async () => {
              if (b.walk) {
                let k = 0;
                const t0 = Date.now();
                while (live && Date.now() - t0 < secs * 1000) { patch(b.who, { art: b.walk[k++ % 2] }); await wait(230); }
                if (b.end) patch(b.who, { art: b.end });
              } else await wait(secs * 1000);
            })();
            if (!b.together) await walking;
            break;
          }
          case 'pose':
            patch(b.who, { art: b.art, ...(b.flip !== undefined ? { flip: b.flip } : {}) });
            await wait(150);
            break;
          case 'show':
            sfx.pop();
            patch(b.who, { hidden: false, enter: b.from || 'pop', ...(b.motion ? { motion: b.motion } : {}) });
            await wait(650);
            break;
          case 'hide':
            patch(b.who, { hidden: true });
            await wait(300);
            break;
          case 'add':
            sfx.pop();
            setActors((as) => ({ ...as, [b.actor.id]: { ...b.actor, secs: 0, enter: b.from || 'pop', hidden: false } }));
            await wait(450);
            break;
          case 'clear':
            setActors((as) => Object.fromEntries(Object.entries(as).filter(([id]) => [...PEOPLE, ...(b.keep || [])].includes(id))));
            await wait(250);
            break;
          case 'wait':
            await wait(b.ms);
            break;
          case 'clap': {
            setClapping(true);
            for (let k = 0; k < b.n && live; k++) { sfx.clap(); await wait(b.gap); }
            setClapping(false);
            break;
          }
          case 'say':
            if (!(await speak(b.who, b.voice, { s: b.s, text: b.text }))) return;
            await wait(450);
            setBubble(null);
            break;

          case 'ask': {
            setBubble({ who: b.look, text: b.text, lit: -1 });
            await say(b.text, { voice: b.voice });
            if (!live) return;
            setPanel({ k: 'ask', b });
            await until();
            setPanel(null);
            setBubble(null);
            if (b.card) recordAnswer(b.card, true);
            break;
          }

          case 'find': {
            patch(b.who, { art: 'people/mum-talk' });
            if (!(await speak(b.who, b.voice, { text: b.prompt }))) return;
            let missed = false;
            tapRef.current = async (id) => {
              if (PEOPLE.includes(id)) return;
              if (id === b.target) {
                tapRef.current = () => {};
                sfx.yay();
                patch(id, { cheer: Date.now() });
                setPanel(null);
                await say(pick(PRAISE));
                patch('leo', { art: 'people/leo-point' });
                await speak('leo', 'kid', { s: b.s });
                await wait(300);
                patch('leo', { art: 'people/leo-stand' });
                resolver.current();
              } else {
                missed = true;
                sfx.oops();
                patch(id, { shake: Date.now() });
                await say(ref.current[id]?.id || '');
                if (live) await speak(b.who, b.voice, { text: b.prompt });
              }
            };
            setPanel({ k: 'find', b });
            await until();
            patch(b.who, { art: 'people/mum-stand' });
            setBubble(null);
            recordAnswer(b.card, !missed);
            if (missed) onMiss?.(b.card);
            break;
          }

          case 'build': {
            setBubble({ who: b.who, s: b.s, lit: -1, placed: 0 });
            setPanel({ k: 'build', b });
            const missed = (await until()) as boolean;
            setPanel(null);
            patch('leo', { art: 'people/leo-point' });
            if (!(await speak(b.who, b.voice, { s: b.s }))) return;
            patch('leo', { art: 'people/leo-stand' });
            setBubble(null);
            recordAnswer(b.card, !missed);
            if (missed) onMiss?.(b.card);
            break;
          }

          case 'judge': {
            patch('leo', { art: 'people/leo-point' });
            if (!(await speak(b.who, b.voice, { s: b.said }))) return;
            await speak('mum', 'mum', { text: b.judge });
            setBubble({ who: b.who, s: b.said, lit: -1 });
            setPanel({ k: 'judge', b });
            const missed = (await until()) as boolean;
            setPanel(null);
            const isTrue = b.said.id === b.truth.id;
            patch('mum', { art: 'people/mum-talk' });
            await speak('mum', 'mum', { text: isTrue ? b.right : b.fix });
            patch('mum', { art: 'people/mum-stand' });
            if (!isTrue) { patch('leo', { art: 'people/leo-jump' }); await speak(b.who, b.voice, { s: b.truth }); }
            patch('leo', { art: 'people/leo-stand' });
            setBubble(null);
            recordAnswer(b.card, !missed);
            if (missed) onMiss?.(b.card);
            break;
          }

          case 'echo': {
            patch('leo', { art: 'people/leo-point' });
            if (!(await speak(b.who, b.voice, { s: b.s }))) return;
            setBubble(null);
            setPanel({ k: 'echo' });
            await wait(3300);
            setPanel(null);
            if (!live) return;
            patch('leo', { art: 'people/leo-jump' });
            if (!(await speak(b.who, b.voice, { s: b.s }))) return;
            patch('leo', { art: 'people/leo-stand' });
            setBubble(null);
            break;
          }
        }
      }
      if (live) { await wait(500); onDone(); }
    })();
    return () => { live = false; stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  return (
    <>
      <div className={`stage scene ${panel?.k === 'find' ? 'finding' : ''}`}>
        <Pic k={story.bg} className="bgpic" />
        {Object.values(actors).map((a) => (
          <ActorView key={a.id} a={a} bounce={clapping} tappable={panel?.k === 'find' && !PEOPLE.includes(a.id)} onTap={() => tapRef.current(a.id)} />
        ))}
        <AnimatePresence>
          {bubble && (
            <SpeechBubble key={bubble.who + (bubble.text || bubble.s?.id) + (panel?.k || '')} a={actors[bubble.who]}>
              {bubble.s ? (
                <span className="bwords">
                  {bubble.s.words.map((w, i) =>
                    bubble.placed !== undefined && i >= bubble.placed ? (
                      <b key={i} className={`bw slot r-${w.r}`}>&nbsp;</b>
                    ) : (
                      <b key={i} className={`bw r-${w.r} ${i === bubble.lit ? 'lit' : ''}`}>{w.t}{i === bubble.s!.words.length - 1 ? bubble.s!.end : ''}</b>
                    ),
                  )}
                </span>
              ) : (
                bubble.text
              )}
            </SpeechBubble>
          )}
        </AnimatePresence>
        {panel?.k === 'echo' && (
          <motion.div className="mic" initial={{ scale: 0 }} animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 1 }}>🎤</motion.div>
        )}
      </div>

      {panel?.k === 'build' ? (
        <BuildPanel b={panel.b} onPlaced={(n) => setBubble((bb) => (bb ? { ...bb, placed: n } : bb))} onDone={(missed) => resolver.current(missed)} />
      ) : panel?.k === 'judge' ? (
        <JudgePanel b={panel.b} onDone={(missed) => resolver.current(missed)} />
      ) : panel?.k === 'ask' ? (
        <AskPanel beat={panel.b} onAnswered={() => resolver.current()} />
      ) : (
        <>
          <div className="sceneline">
            {panel?.k === 'find' ? <span className="hint big">👆 Tap it in the picture!</span>
              : panel?.k === 'echo' ? <span className="hint big">🗣️ Your turn! Say it!</span>
              : bubble?.s ? <Words s={bubble.s} lit={bubble.lit} /> : <span className="hint">👀 Watch and listen</span>}
          </div>
          {!practice && (
            <div className="actions">
              <Big kind="soft" onClick={() => { stop(); setBubble(null); setPanel(null); setActors(init()); setRun((r) => r + 1); }}>↺ Watch again</Big>
              <Big onClick={() => { stop(); onDone(); }}>Next ▶</Big>
            </div>
          )}
        </>
      )}
      {practice && <button className="skip" onClick={() => { stop(); onDone(); }}>Skip ▶</button>}
    </>
  );
}

function ActorView({ a, tappable, onTap, bounce }: { a: ActorState; tappable?: boolean; onTap: () => void; bounce?: boolean }) {
  const from = a.enter;
  const initial = from === 'left' ? { x: '-60vw', opacity: 1 } : from === 'right' ? { x: '60vw', opacity: 1 } : from === 'top' ? { y: '-40vh', opacity: 1 } : { scale: 0, opacity: 0 };
  if (a.hidden) return null;
  const idle = bounce ? { y: ['0%', '-10%'] } : a.motion === 'bob' ? { y: ['0%', '-5%'] } : a.motion === 'wiggle' ? { rotate: [-5, 5] } : a.motion === 'float' ? { y: ['4%', '-8%'] } : a.motion === 'bounce' ? { y: ['0%', '-35%'] } : {};
  return (
    <motion.div
      className={`actor ${tappable ? 'tap' : ''}`}
      style={{ bottom: `${100 - a.y}%`, width: `${a.size}%`, zIndex: a.z ?? 3 }}
      initial={{ left: `${a.x}%` }}
      animate={{ left: `${a.x}%` }}
      transition={{ left: { duration: a.secs, ease: 'linear' } }}
      onClick={tappable ? onTap : undefined}
    >
      <motion.div initial={from ? initial : false} animate={{ x: 0, y: 0, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 140, damping: 14 }}>
        <motion.div key={`${a.cheer}-${a.shake}`} animate={a.cheer && Date.now() - a.cheer < 1500 ? { scale: [1, 1.35, 1], rotate: [0, -8, 8, 0] } : a.shake && Date.now() - a.shake < 1500 ? { x: ['0%', '-12%', '12%', '-6%', '0%'] } : {}} transition={{ duration: 0.6 }}>
          <motion.div animate={idle} transition={{ duration: bounce ? 0.25 : a.motion === 'bounce' ? 0.45 : 0.9, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}>
            <Pic k={a.art} className={a.flip ? 'flip' : ''} />
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

function SpeechBubble({ a, children }: { a?: ActorState; children: React.ReactNode }) {
  if (!a) {
    return (
      <div className="banchor" style={{ left: '50%', top: '4%' }}>
        <motion.div className="sbubble narr" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}>
          <span className="narrowl"><Pic k="owl/talk" /></span>{children}
        </motion.div>
      </div>
    );
  }
  // stage is 16:10, so an actor's height in % of stage height is about size * 1.6
  const top = Math.max(3, 100 - (100 - a.y) - a.size * 1.6 - 4);
  const left = Math.min(78, Math.max(22, a.x));
  return (
    // the anchor does the centring; the inner bubble animates (motion would override a transform here)
    <div className="banchor" style={{ left: `${left}%`, bottom: `${100 - top}%` }}>
      <motion.div className="sbubble" initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}>
        {children}
        <i className="tail" style={{ left: `${50 + (a.x - left) * 1.2}%` }} />
      </motion.div>
    </div>
  );
}

/** "Help Leo say it!": tap the words in order; they fill Leo's speech bubble */
function BuildPanel({ b, onPlaced, onDone }: { b: Extract<Beat, { do: 'build' }>; onPlaced: (n: number) => void; onDone: (missed: boolean) => void }) {
  const s = b.s;
  const pool = useMemo(() => {
    let p: number[];
    do p = shuffle(s.words.map((_, i) => i)); while (p.length > 1 && p.every((v, i) => v === i));
    return p;
  }, [s]);
  const [placed, setPlaced] = useState(0);
  const [used, setUsed] = useState<number[]>([]);
  const [hint, setHint] = useState(-1);
  const [shake, setShake] = useState(-1);
  const misses = useRef(0);
  const same = (a: number, c: number) => s.words[a].t.toLowerCase() === s.words[c].t.toLowerCase();

  const tap = async (idx: number) => {
    if (used.includes(idx) || placed >= s.words.length) return;
    if (same(idx, placed)) {
      sfx.pop(); say(s.words[idx].t);
      setUsed((u) => [...u, idx]); setHint(-1);
      const n = placed + 1; setPlaced(n); onPlaced(n);
      if (n === s.words.length) { await wait(400); sfx.yay(); onDone(misses.current > 1); }
    } else {
      misses.current++; sfx.oops(); setShake(idx); setTimeout(() => setShake(-1), 450);
      await say(s.words[idx].t);
      const right = pool.find((p) => !used.includes(p) && same(p, placed));
      if (right !== undefined) setHint(right);
    }
  };
  return (
    <div className="ask">
      <div className="askq">🧩 Help Leo say it!</div>
      <div className="pool">
        {pool.map((idx) => (
          <motion.div key={idx} animate={shake === idx ? { x: [0, -10, 10, -6, 0] } : hint === idx ? { scale: [1, 1.12, 1] } : {}} transition={hint === idx ? { repeat: Infinity, duration: 0.8 } : {}}>
            <WordCard w={s.words[idx]} hidden={used.includes(idx)} onClick={() => tap(idx)} />
          </motion.div>
        ))}
      </div>
      <div className="actions"><Big kind="soft" onClick={() => say(sentenceText(s), { voice: 'kid' })}>🔊 Hear Leo</Big></div>
    </div>
  );
}

/** "Is Leo right?" */
function JudgePanel({ b, onDone }: { b: Extract<Beat, { do: 'judge' }>; onDone: (missed: boolean) => void }) {
  const isTrue = b.said.id === b.truth.id;
  const [shakeBtn, setShakeBtn] = useState('');
  const missed = useRef(false);
  const answer = async (saysTrue: boolean) => {
    if (saysTrue === isTrue) { sfx.yay(); await say(pick(PRAISE)); onDone(missed.current); }
    else {
      missed.current = true; sfx.oops(); setShakeBtn(saysTrue ? 't' : 's'); setTimeout(() => setShakeBtn(''), 450);
      await say(b.again, { voice: 'mum' });
      await say(sentenceText(b.said), { voice: 'kid' });
    }
  };
  return (
    <div className="ask">
      <div className="askq">🤔 Is Leo right?</div>
      <div className="tf">
        <motion.button className="tfb t" whileTap={{ scale: 0.94 }} animate={shakeBtn === 't' ? { x: [0, -10, 10, 0] } : {}} onClick={() => answer(true)}><span>👍</span>Right</motion.button>
        <motion.button className="tfb s" whileTap={{ scale: 0.94 }} animate={shakeBtn === 's' ? { x: [0, -10, 10, 0] } : {}} onClick={() => answer(false)}><span>🤪</span>Silly</motion.button>
      </div>
    </div>
  );
}

/** the story's question to the child: they say it, a grown-up taps the tick (or asks for help) */
function AskPanel({ beat, onAnswered }: { beat: Extract<Beat, { do: 'ask' }>; onAnswered: () => void }) {
  const [show, setShow] = useState(false);
  const [lit, setLit] = useState(-1);
  const hear = async () => {
    setShow(true);
    await say(sentenceText(beat.s), { words: beat.s.words.map((w) => w.t), onWord: setLit });
  };
  return (
    <div className="ask">
      <div className="askq">🗣️ Your turn!</div>
      {show ? <Words s={beat.s} lit={lit} size="s" /> : (
        <div className="words">{beat.s.words.map((w, i) => <span key={i} className={`blank s r-${w.r}`} />)}</div>
      )}
      <div className="actions">
        <Big kind="soft" onClick={hear}>🔊 Help</Big>
        <Big kind="yes" onClick={async () => { sfx.yay(); setShow(true); await say(sentenceText(beat.s), { words: beat.s.words.map((w) => w.t), onWord: setLit }); onAnswered(); }}>✅ Said it!</Big>
      </div>
    </div>
  );
}
