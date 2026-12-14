import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { say, sfx, stop } from '../engine/audio';
import type { Actor, Beat, SceneStory, Sentence } from '../content/types';
import { Big, Pic, Words, wait } from '../ui/kit';

interface ActorState extends Actor {
  secs: number; // duration of the current move
  enter?: 'left' | 'right' | 'top' | 'pop';
}

interface Bubble {
  who: string;
  text?: string;
  s?: Sentence;
  lit: number;
}

const sentenceText = (s: Sentence) => s.words.map((w) => w.t).join(' ') + s.end;

/**
 * Plays a situation story: characters walk in, things appear, people talk in speech bubbles.
 * The beats run one after another; "ask" pauses and hands the turn to the child.
 */
export function ScenePlayer({ story, onDone, onLine }: { story: SceneStory; onDone: () => void; onLine?: (s: Sentence | null) => void }) {
  const [actors, setActors] = useState<Record<string, ActorState>>(() =>
    Object.fromEntries(story.actors.map((a) => [a.id, { ...a, secs: 0 }])),
  );
  const [bubble, setBubble] = useState<Bubble | null>(null);
  const [asking, setAsking] = useState<Extract<Beat, { do: 'ask' }> | null>(null);
  const [run, setRun] = useState(0);
  const answered = useRef<() => void>(() => {});
  const ref = useRef(actors);
  ref.current = actors;

  const patch = (id: string, p: Partial<ActorState>) => setActors((as) => ({ ...as, [id]: { ...as[id], ...p } }));

  useEffect(() => {
    let live = true;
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
                while (live && Date.now() - t0 < secs * 1000) {
                  patch(b.who, { art: b.walk[k++ % 2] });
                  await wait(230);
                }
                if (b.end) patch(b.who, { art: b.end });
              } else await wait(secs * 1000);
            })();
            // "together": start the next beat at once (two people walking side by side)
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
          case 'wait':
            await wait(b.ms);
            break;
          case 'say': {
            const text = b.s ? sentenceText(b.s) : b.text || '';
            setBubble({ who: b.who, text: b.text, s: b.s, lit: -1 });
            onLine?.(b.s || null);
            const ok = await say(text, {
              voice: b.voice,
              words: b.s ? b.s.words.map((w) => w.t) : undefined,
              onWord: b.s ? (i) => setBubble((bb) => (bb ? { ...bb, lit: i } : bb)) : undefined,
            });
            if (!ok || !live) return;
            await wait(450);
            setBubble(null);
            break;
          }
          case 'ask': {
            setBubble({ who: b.look, text: b.text, lit: -1 });
            await say(b.text, { voice: b.voice });
            if (!live) return;
            setAsking(b);
            await new Promise<void>((res) => { answered.current = res; });
            setAsking(null);
            setBubble(null);
            break;
          }
        }
      }
      if (live) { await wait(600); onDone(); }
    })();
    return () => { live = false; stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  return (
    <>
      <div className="stage scene">
        <Pic k={story.bg} className="bgpic" />
        {Object.values(actors).map((a) => (
          <ActorView key={a.id} a={a} />
        ))}
        <AnimatePresence>
          {bubble && (
            <SpeechBubble key={bubble.who + (bubble.text || bubble.s?.id)} a={actors[bubble.who]}>
              {bubble.s ? (
                <span className="bwords">
                  {bubble.s.words.map((w, i) => (
                    <b key={i} className={`bw r-${w.r} ${i === bubble.lit ? 'lit' : ''}`}>{w.t}{i === bubble.s!.words.length - 1 ? bubble.s!.end : ''}</b>
                  ))}
                </span>
              ) : (
                bubble.text
              )}
            </SpeechBubble>
          )}
        </AnimatePresence>
      </div>
      <div className="sceneline">
        {bubble?.s ? <Words s={bubble.s} lit={bubble.lit} /> : asking ? null : <span className="hint">👀 Watch and listen</span>}
      </div>
      {asking ? (
        <AskPanel beat={asking} onAnswered={() => answered.current()} />
      ) : (
        <div className="actions">
          <Big kind="soft" onClick={() => { stop(); setBubble(null); setActors(Object.fromEntries(story.actors.map((a) => [a.id, { ...a, secs: 0 }]))); setRun((r) => r + 1); }}>↺ Watch again</Big>
          <Big onClick={() => { stop(); onDone(); }}>Next ▶</Big>
        </div>
      )}
    </>
  );
}

function ActorView({ a }: { a: ActorState }) {
  const from = a.enter;
  const initial = from === 'left' ? { x: '-60vw', opacity: 1 } : from === 'right' ? { x: '60vw', opacity: 1 } : from === 'top' ? { y: '-40vh', opacity: 1 } : { scale: 0, opacity: 0 };
  if (a.hidden) return null;
  return (
    <motion.div
      className="actor"
      style={{ bottom: `${100 - a.y}%`, width: `${a.size}%`, zIndex: a.z ?? 3 }}
      initial={{ left: `${a.x}%` }}
      animate={{ left: `${a.x}%` }}
      transition={{ left: { duration: a.secs, ease: 'linear' } }}
    >
      <motion.div initial={from ? initial : false} animate={{ x: 0, y: 0, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 140, damping: 14 }}>
        <motion.div
          animate={a.motion === 'bob' ? { y: ['0%', '-5%'] } : a.motion === 'wiggle' ? { rotate: [-5, 5] } : a.motion === 'float' ? { y: ['4%', '-8%'] } : a.motion === 'bounce' ? { y: ['0%', '-35%'] } : {}}
          transition={{ duration: a.motion === 'bounce' ? 0.45 : 0.9, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
        >
          <Pic k={a.art} className={a.flip ? 'flip' : ''} />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

function SpeechBubble({ a, children }: { a?: ActorState; children: React.ReactNode }) {
  // no actor (Hoot narrating): a caption at the top of the picture
  if (!a) {
    return (
      <motion.div className="sbubble narr" style={{ left: '50%', top: '4%' }} initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}>
        <span className="narrowl"><Pic k="owl/talk" /></span>{children}
      </motion.div>
    );
  }
  // stage is 16:10, so an actor's height in % of stage height is about size * 1.6
  const top = Math.max(3, 100 - (100 - a.y) - a.size * 1.6 - 4);
  const left = Math.min(78, Math.max(22, a.x));
  return (
    <motion.div className="sbubble" style={{ left: `${left}%`, bottom: `${100 - top}%` }} initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}>
      {children}
      <i className="tail" style={{ left: `${50 + (a.x - left) * 1.2}%` }} />
    </motion.div>
  );
}

/** the story's question to the child: they say it, a grown-up taps the tick (or Hoot helps) */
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
