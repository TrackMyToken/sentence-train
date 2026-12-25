import { motion, type TargetAndTransition, type Transition } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { text } from '../content/build';
import { PRAISE } from '../content/lines';
import { MV } from '../content/moves';
import type { Act, Sentence } from '../content/types';
import { say, sfx, stop } from '../engine/audio';
import { useAgain } from '../engine/idle';
import { askMic, letGo, type EarCtl } from '../engine/mic';
import { away, onBreak } from '../engine/hold';
import { openCamera, watchMotion } from '../engine/mirror';
import { Big, Confetti, Pic, WordCard, pick, wait } from '../ui/kit';
import type { Props } from './rounds';
import { EarView, hearChild } from './Talk';

/*
 * Moving time. The child stands up and the phone lies on the table: the friend tells him what
 * to do, music plays while he does it, and then the friend asks and the phone listens by itself.
 * With the magic mirror he sees himself, and moving fills the power bar.
 */

type How = NonNullable<Extract<Act, { go: string }>['how']>;
const swing = (duration: number): Transition => ({ duration, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' });
/** how the picture moves */
const DANCE: Record<How, { animate: TargetAndTransition; transition: Transition }> = {
  hop: { animate: { y: ['0%', '-14%'], scaleY: [0.94, 1.04] }, transition: { ...swing(0.27), ease: 'easeOut' } },
  sway: { animate: { rotate: [-9, 9], x: ['-7%', '7%'] }, transition: swing(0.42) },
  spin: { animate: { rotateY: [0, 360] }, transition: { duration: 0.9, repeat: Infinity, ease: 'linear' } },
  stomp: { animate: { y: ['0%', '-7%', '0%'], rotate: [-5, 5, -5] }, transition: { duration: 0.92, repeat: Infinity } },
  march: { animate: { y: ['0%', '-6%'], rotate: [-4, 4] }, transition: swing(0.31) },
  sneak: { animate: { x: ['-16%', '16%'], scaleY: [1, 0.94] }, transition: swing(1.5) },
  slow: { animate: { x: ['-12%', '12%'], rotate: [-4, 4] }, transition: swing(1.9) },
  fast: { animate: { y: ['0%', '-10%'], rotate: [-7, 7] }, transition: swing(0.16) },
  grow: { animate: { scaleY: [0.78, 1.12] }, transition: swing(1.2) },
  still: { animate: { scale: [1, 1.04] }, transition: swing(1.3) },
};
/** milliseconds of one small beat of the music */
const TEMPO: Partial<Record<How, number>> = { fast: 95, stomp: 150, slow: 170, sneak: 170, still: 170, grow: 170 };
const MIRROR = 'st-mirror';
const remembered = () => { try { return localStorage.getItem(MIRROR) === '1'; } catch { return false; } };

type Phase = 'ready' | 'tell' | 'go' | 'hunt' | 'freeze' | 'ask' | 'listen' | 'you' | 'say' | 'leo' | 'end';

export function MoveGame({ d, api }: Props<'move'>) {
  const { host, kid } = d.cast;
  const [phase, setPhase] = useState<Phase>('ready');
  const [bubble, setBubble] = useState('');
  const [pic, setPic] = useState('leo-do/stretch');
  const [how, setHow] = useState<How>('still');
  const [secs, setSecs] = useState(0);
  const [words, setWords] = useState<Sentence | null>(null);
  const [lit, setLit] = useState(-1);
  const [stars, setStars] = useState(0);
  const [level, setLevel] = useState(0);
  const [power, setPower] = useState(0);
  const [party, setParty] = useState(0);
  const [cam, setCam] = useState<MediaStream | null>(null);
  const [mirror, setMirror] = useState(remembered);
  const live = useRef(true);
  const video = useRef<HTMLVideoElement>(null);
  const moved = useRef({ sum: 0, n: 0 });
  const energy = useRef(0);
  /** ends the music, the search or the listening early */
  const skip = useRef<(() => void) | null>(null);
  const all = d.acts.filter((a) => 'say' in a).length;

  useEffect(() => { live.current = true; return () => { live.current = false; skip.current?.(); }; }, []);
  // the mirror shows the front camera; it is switched off as soon as the game is over
  useEffect(() => {
    // during a break it sees nothing
    const see = (gone: boolean) => cam?.getTracks().forEach((t) => { t.enabled = !gone; });
    see(away());
    const off = onBreak(see);
    return () => { off(); cam?.getTracks().forEach((t) => t.stop()); };
  }, [cam]);
  useEffect(() => {
    const v = video.current;
    if (!cam || !v) return;
    v.srcObject = cam;
    v.play().catch(() => {});
    return watchMotion(v, (m) => {
      moved.current.sum += m; moved.current.n++;
      energy.current = Math.min(1, energy.current + m * 0.045);
      setPower(energy.current);
    });
  }, [cam]);

  const HALT = 'halt';
  const go = async <T,>(p: Promise<T>): Promise<T> => { const r = await p; if (!live.current) throw HALT; return r; };
  const friend = async (t: string, look: Phase = 'tell') => { setPhase(look); setBubble(t); await go(say(t, { voice: host.voice })); };
  const pause = (ms: number) => Promise.race([wait(ms), new Promise<void>((res) => { skip.current = res; })]).then(() => { skip.current = null; });

  /** music for `s` seconds, or until somebody taps (then false) */
  const music = async (s: number, style: How) => {
    let on = true;
    skip.current = () => { on = false; };
    const beat = TEMPO[style] ?? 120;
    let left = s * 1000, last = performance.now();
    for (let i = 0; on && live.current && left > 0; i++) {
      sfx.beat(i, style);
      await wait(beat);
      // real time, but not the time when the app was closed
      const now = performance.now();
      left -= Math.min(400, now - last);
      last = now;
    }
    skip.current = null;
    if (!live.current) throw HALT;
    return on;
  };

  const leo = async (s: Sentence) => {
    setPhase('leo');
    setWords(s);
    await go(say(text(s), { voice: kid.voice, words: s.words.map((w) => w.t), onWord: setLit }));
    setLit(-1);
  };

  /** the friend asks, the phone listens, he hears himself, and Leo says it too */
  const talk = async (a: Extract<Act, { say: Sentence }>, think: number) => {
    setWords(null);
    if (a.pic) { setPic(a.pic); setHow('still'); }
    await friend(a.ask, 'ask');
    for (let turn = 0; turn < 2; turn++) {
      setWords(a.say);
      const ctl: EarCtl = {};
      skip.current = () => letGo(ctl);
      const said = await go(hearChild(think, (e) => { if (live.current && e) { setPhase(e); if (e === 'you') skip.current = null; } }, setLevel, ctl));
      skip.current = null;
      // no microphone: simply time to say it
      if (said === 'off') await go(pause(3600));
      if (said !== 'quiet' || turn) break;
      // too quiet: Leo shows how, and he tries once more
      await leo(a.say);
      await friend(MV.loud, 'ask');
    }
    sfx.yay();
    setStars((n) => n + 1);
    setParty((n) => n + 1);
    await go(say(pick(PRAISE)));
    if (a.open) await friend(MV.leo, 'ask');
    await leo(a.say);
    await go(wait(350));
    setWords(null);
  };

  const play = async () => {
    setPic('leo-do/stretch');
    setHow('grow');
    await friend(d.intro);
    let think = 0;
    for (const a of d.acts) {
      if ('tell' in a) {
        if (a.pic) { setPic(a.pic); setHow('still'); }
        else { const next = d.acts[d.acts.indexOf(a) + 1]; if (next && 'go' in next) { setPic(next.go); setHow(next.how ?? 'hop'); } if (next && 'hunt' in next) { setPic(next.hunt); setHow('sway'); } }
        await friend(a.tell);
      } else if ('go' in a) {
        energy.current = 0;
        setPower(0);
        setPic(a.go); setHow(a.how ?? 'hop'); setSecs(a.secs ?? 6); setPhase('go');
        await music(a.secs ?? 6, a.how ?? 'hop');
      } else if ('hunt' in a) {
        setPic(a.hunt); setHow('sway'); setSecs(a.secs ?? 12); setPhase('hunt');
        if (await music(a.secs ?? 12, 'fast')) await friend(MV.back); else sfx.yay();
        // he may still be on his way back
        think = 8500;
      } else if ('freeze' in a) {
        setPic(a.freeze); setHow('still'); setSecs(a.secs ?? 4);
        sfx.ice();
        await friend(MV.freeze, 'freeze');
        moved.current = { sum: 0, n: 0 };
        await go(pause((a.secs ?? 4) * 1000));
        const { sum, n } = moved.current;
        const shook = n > 5 && sum / n > 0.05;
        if (shook) sfx.oops(); else sfx.yay();
        await friend(shook ? MV.moved : MV.statue);
      } else {
        // looking around and choosing takes longer than answering
        await talk(a, think || (a.open ? 7000 : 5000));
        think = 0;
      }
    }
    setPic('leo-do/medal'); setHow('hop'); setParty((n) => n + 1);
    sfx.drum();
    await friend(d.end, 'end');
    sfx.yay();
    await go(wait(1100));
    api.done();
  };

  const begin = async () => {
    if (phase !== 'ready') return;
    setPhase('tell');
    stop();
    await askMic();
    if (!live.current) return;
    if (mirror) {
      const c = await openCamera();
      if (!live.current) { c?.getTracks().forEach((t) => t.stop()); return; }
      setCam(c);
    }
    try { await play(); } catch (e) { if (e !== HALT) throw e; }
  };
  const flip = () => { sfx.tap(); const m = !mirror; setMirror(m); try { localStorage.setItem(MIRROR, m ? '1' : '0'); } catch { /* private mode */ } };

  useEffect(() => {
    // Hoot calls everybody up while the start page waits
    let on = true;
    (async () => { if (await say(d.up) && on) await say(MV.table); })();
    return () => { on = false; stop(); };
  }, [d.up]);

  useAgain(phase === 'ready' && (async () => { if (await say(d.up) && live.current) say(MV.table); }));

  const dance = DANCE[how];
  const timed = phase === 'go' || phase === 'hunt' || phase === 'freeze';
  return createPortal(
    <div className={`mv ${phase} ${cam ? 'mirror' : ''}`}>
      <Pic k={d.bg} className="mvbg" />
      {cam && <video ref={video} className="mvcam" autoPlay playsInline muted />}
      {phase === 'ready' ? (
        <div className="mvstart">
          <motion.div className="mvup" animate={{ y: ['0%', '-7%'] }} transition={swing(0.5)}><Pic k="leo-do/stretch" /></motion.div>
          <div className="mvtable"><i>📱</i><b /></div>
          <h2>{d.up}</h2>
          <Big onClick={begin}>▶️ Go!</Big>
          <div className="mvrow">
            <button className={`mvmirror ${mirror ? 'on' : ''}`} aria-pressed={mirror} onClick={flip}><span>🤳</span>Magic mirror<i /></button>
            <button className="mvskip" onClick={() => api.done()}>Not now ⏭</button>
          </div>
        </div>
      ) : (
        <>
          <div className="mvstars">{Array.from({ length: all }, (_, i) => <motion.span key={`${i}${i < stars}`} className={i < stars ? 'on' : ''} initial={{ scale: i < stars ? 2.4 : 1 }} animate={{ scale: 1 }}>⭐</motion.span>)}</div>
          <div className="mvmid">
            <motion.div key={`${pic}${phase === 'freeze'}`} className="mvpic" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.25 }}>
              {timed && <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" /><motion.circle key={`${phase}${pic}`} cx="50" cy="50" r="47" initial={{ pathLength: 1 }} animate={{ pathLength: 0 }} transition={{ duration: secs, ease: 'linear' }} /></svg>}
              <motion.div key={how} className="mvfig" {...(phase === 'freeze' ? { animate: { x: ['-0.6%', '0.6%'] }, transition: swing(0.08) } : dance)}><Pic k={pic} /></motion.div>
            </motion.div>
          </div>
          {cam && phase === 'go' && <div className="mvpower"><i style={{ height: `${power * 100}%` }} /><b>{power >= 1 ? '🤩' : '⚡'}</b></div>}
          <div className="mvtalk">
            <motion.div className="mvfriend" animate={phase === 'tell' || phase === 'ask' || phase === 'end' ? { rotate: [-3, 3] } : { rotate: 0 }} transition={phase === 'tell' || phase === 'ask' || phase === 'end' ? swing(0.3) : { duration: 0.2 }}>
              <Pic k={phase === 'leo' ? kid.point : phase === 'tell' || phase === 'ask' || phase === 'end' ? host.talk : host.stand} />
            </motion.div>
            {phase === 'listen' || phase === 'you' || phase === 'say' ? (
              <EarView ear={phase} level={level} />
            ) : phase === 'go' ? <div className="mvbub big">Go, go, go!</div>
              : phase === 'hunt' ? <div className="mvhunt"><Big onClick={() => skip.current?.()}>🙌 Ready!</Big></div>
                : bubble ? <div className="mvbub">{phase === 'leo' && words ? text(words) : bubble}</div> : null}
          </div>
          {words && <div className="mvwords words">{words.words.map((w, i) => <WordCard key={i} w={w} size="s" lit={lit === i} last={i === words.words.length - 1} end={words.end} />)}</div>}
          {phase !== 'hunt' && phase !== 'end' && <button className="mvnext" aria-label="Next" onClick={() => { if (skip.current) skip.current(); else stop(); }}>⏭</button>}
        </>
      )}
      {party > 0 && <Confetti key={party} n={24} />}
    </div>,
    document.querySelector('.session') ?? document.body,
  );
}
