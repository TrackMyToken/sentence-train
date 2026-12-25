import { motion } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ESAY } from '../content/explain';
import { PRAISE } from '../content/lines';
import type { GameData, How, Sky, Stop, Thing } from '../content/types';
import { say, sfx } from '../engine/audio';
import { away } from '../engine/hold';
import { useIdle, useStuck } from '../engine/idle';
import { listenBlow, puffs } from '../engine/mic';
import { Big, Confetti, Pic, artUrl, pick, wait } from '../ui/kit';
import { Certificate } from './Certificate';
import { Panel, SayIt, hop, nudge, useBand, useIdeas, useLive, useScript, wobble, type GameApi, type Go, type Props } from './rounds';
import { EarView, Mic, useQuick } from './Talk';

/* The games of Days 51 to 60. Their words and rounds come from src/content/explain.ts. */

const mirror = { repeat: Infinity, repeatType: 'mirror' as const };
/** "he did it": the panel while the phone listens */
const Listening = ({ ear, q }: { ear: ReturnType<typeof useQuick>; q: string }) => <Panel q={q}><EarView ear={ear.ear} level={ear.level} /></Panel>;

/* ---------- work for the hands and the breath ---------- */

/** fills up while he works; `done` comes once */
function useWork(done: () => void) {
  const [level, setLevel] = useState(0);
  const sum = useRef(0), over = useRef(false);
  const add = (by: number) => {
    if (over.current || away()) return;
    const before = Math.floor(sum.current * 6);
    sum.current += by;
    if (Math.floor(sum.current * 6) > before) sfx.tick();
    setLevel(Math.min(1, sum.current));
    if (sum.current >= 1) { over.current = true; done(); }
  };
  // he does nothing: the thing to work with shows itself
  const call = useIdle() > 0 ? 'now9' : '';
  return { level, add, over, call };
}
interface Working { art: string; onDone: () => void; /** 0 to 1 while he works */ onLevel?: (v: number) => void; onTouch?: () => void }

/** tap it to pieces, rub it, shake it, stir it */
function Hands({ how, art, onDone, onLevel }: Working & { how: 'tap' | 'rub' | 'stir' }) {
  const w = useWork(onDone);
  const last = useRef<[number, number] | null>(null);
  const add = (by: number) => { w.add(by); onLevel?.(Math.min(1, w.level + by)); };
  const move = (e: React.PointerEvent) => {
    if (how === 'tap' || (e.pointerType === 'mouse' && !e.buttons)) return;
    const p: [number, number] = [e.clientX, e.clientY];
    if (last.current) add(Math.hypot(p[0] - last.current[0], p[1] - last.current[1]) / (how === 'stir' ? 1700 : 1200));
    last.current = p;
  };
  const step = Math.round(w.level * 12);
  return (
    <motion.button className={`work5 ${how} ${w.call}`} aria-label="work" data-new="" whileTap={{ scale: 0.9 }} onPointerDown={() => { last.current = null; }} onPointerMove={move} onClick={() => add(how === 'tap' ? 0.2 : 0.16)}>
      {how === 'stir' && <motion.em animate={{ rotate: w.level * 1260 }}>🥄</motion.em>}
      <motion.span animate={how === 'stir' ? { rotate: step % 2 ? 4 : -4 } : how === 'tap' ? { rotate: step % 2 ? 7 : -7, scale: 1 - w.level * 0.12 } : { x: step % 2 ? 9 : -9 }}><Pic k={art} /></motion.span>
      {[0, 1, 2, 3, 4].map((i) => <b key={i} style={{ opacity: w.level > i / 5 ? 1 : 0, left: `${4 + i * 21}%`, top: `${[6, -8, 74, -4, 60][i]}%` }}>{how === 'tap' ? '✨' : how === 'rub' ? '🫧' : '💫'}</b>)}
      <i><u style={{ width: `${w.level * 100}%` }} /></i>
    </motion.button>
  );
}
/** press and hold, until it is full */
function Hold({ art, onDone }: Working) {
  const w = useWork(onDone);
  const live = useLive();
  const down = useRef(false);
  const start = async () => {
    if (down.current) return;
    down.current = true;
    while (down.current && live.current && !w.over.current) { w.add(0.045); await wait(70); }
  };
  const stop = () => { down.current = false; };
  return (
    <button className={`work5 pour ${w.call}`} aria-label="work" data-new="" onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onClick={() => w.add(0.12)} onContextMenu={(e) => e.preventDefault()}>
      <motion.span animate={{ rotate: w.level > 0 && w.level < 1 ? -28 : 0 }}><Pic k={art} /></motion.span>
      <em><u style={{ height: `${w.level * 100}%` }} /></em>
    </button>
  );
}
/** up, up, and in */
function Push({ art, onDone }: Working) {
  const [gone, setGone] = useState(false);
  const go = () => { if (gone || away()) return; setGone(true); sfx.whoosh(); onDone(); };
  const call = useIdle() > 0 && !gone;
  return (
    <div className="push5"><b>⬆️</b>
      <motion.button className={`work5 ${call ? 'now9' : ''}`} aria-label="work" data-new="" drag="y" dragSnapToOrigin={!gone} dragConstraints={{ top: -130, bottom: 0 }} animate={gone ? { y: -190, opacity: 0, scale: 0.5 } : { y: 0 }} onDragEnd={(_, i) => { if (i.offset.y < -45) go(); }} onClick={go}><Pic k={art} /></motion.button>
    </div>
  );
}
/** a long breath into the phone; a tap is a little puff, too, for a phone that cannot listen */
function Blow({ art, onDone, onLevel }: Working) {
  const w = useWork(onDone);
  const live = useLive();
  const [v, setV] = useState(0);
  const add = (by: number) => { w.add(by); };
  const breath = useRef(add);
  // a phone that cannot hear him: he blows, and it goes on all the same
  const idle = useIdle();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (idle) { sfx.whoosh(); add(0.36); } }, [idle]);
  useEffect(() => { breath.current = add; onLevel?.(w.level); });
  useEffect(() => {
    let off: (() => void) | null = null, gone = false;
    const strong = puffs();
    listenBlow((l) => { if (!live.current || gone) return; setV(l); if (strong(l)) breath.current(0.055); }).then((f) => { if (gone) f?.(); else off = f; });
    return () => { gone = true; off?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <button className={`work5 blow ${w.call}`} aria-label="work" data-new="" onClick={() => { sfx.whoosh(); add(0.2); }}>
      <motion.span animate={{ scale: 1 + v * 0.6, x: v * 14 }} transition={{ duration: 0.09 }}><Pic k={art} /></motion.span>
      <i><u style={{ width: `${w.level * 100}%` }} /></i>
    </button>
  );
}
/** the hardest work of all: do nothing. A touch only stops the clock for a moment, so it always comes to an end. */
function Patience({ art, onDone, onTouch }: Working) {
  const w = useWork(onDone);
  const live = useLive();
  const rest = useRef(0);
  const add = useRef(w.add);
  useEffect(() => { add.current = w.add; });
  useEffect(() => {
    let on = true;
    (async () => { while (on && live.current) { await wait(100); if (rest.current > 0) rest.current -= 1; else if (on) add.current(1 / 42); } })();
    return () => { on = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <button className="work5 still" aria-label="do not touch" onClick={() => { rest.current = 12; sfx.oops(); onTouch?.(); }}>
      <motion.span animate={{ rotate: [-2, 2] }} transition={{ duration: 0.4, ...mirror }}><Pic k={art} /></motion.span>
      <strong>{['3', '2', '1', '⏰'][Math.min(3, Math.floor(w.level * 3))]}</strong>
      <i><u style={{ width: `${w.level * 100}%` }} /></i>
    </button>
  );
}
const WORK: Record<How, string> = { tap: '👇 Tap, tap, tap!', rub: '🫧 Rub, rub, rub!', stir: '🥄 Round and round!', hold: '✋ Hold it!', push: '⬆️ Push it in!', blow: '🌬️ Blow!', wait: '⏱️ Wait! Don’t touch!', say: '🪄 Say the magic word!' };
function Work({ how, ...p }: Working & { how: How }) {
  switch (how) {
    case 'tap': case 'rub': case 'stir': return <Hands how={how} {...p} />;
    case 'hold': return <Hold {...p} />;
    case 'push': return <Push {...p} />;
    case 'blow': return <Blow {...p} />;
    case 'wait': return <Patience {...p} />;
    default: return null;
  }
}

/* ---------- Day 51 ---------- */

/** say what is wrong, then pull the slider until the customer is happy */
function Fitting({ d, api }: Props<'fit'>) {
  const s = useScript();
  const ear = useQuick();
  const live = useLive();
  const [n, setN] = useState(0);
  const [v, setV] = useState(d.rounds[0].at);
  const [phase, setPhase] = useState<'tell' | 'make' | 'right'>('tell');
  const [misses, setMisses] = useState(0);
  const stuck = useStuck(misses - 1);
  const turn = useRef(0);
  const r = d.rounds[n];
  const speak = (t: string) => say(t, { voice: r.voice });
  useEffect(() => {
    s.run(async (go) => {
      await go(api.host(n ? ESAY.fitNext : ESAY.fit));
      await go(wait(400));
      await go(api.host(r.q));
      await go(ear.hear(() => api.kid(r.s)));
      await go(api.host(r.s));
      setPhase('make');
      if (r.kind === 'hot') await go(api.host(ESAY.fitBlow)); else if (n < 2) await go(api.host(ESAY.fitMake));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  const look = (to: number) => s.run(async (go) => {
    if (to < r.from || to > r.to) { setMisses((m) => m + 1); sfx.oops(); await go(speak(to < r.from ? r.low : r.high)); return; }
    setPhase('right');
    sfx.yay();
    api.record(r.card, misses < 4);
    await go(speak(ESAY.right));
    await go(wait(600));
    if (n + 1 === d.rounds.length) { await go(api.host(ESAY.fitEnd)); api.done(); return; }
    setPhase('tell'); setMisses(0); setV(d.rounds[n + 1].at); setN(n + 1);
  });
  // the slider always follows his finger; the customer looks at it as soon as it rests and nobody speaks any more
  const pull = async (to: number) => {
    if (away() || phase !== 'make') return;
    if (Math.floor(to / 12) !== Math.floor(v / 12)) { if (r.kind === 'loud') sfx.beat(Math.floor(to / 12)); else sfx.tick(); }
    setV(to);
    const my = ++turn.current, still = () => live.current && my === turn.current;
    await wait(750);
    while (still() && !s.free()) await wait(120);
    if (still()) look(to);
  };
  const size = v / ((r.from + r.to) / 2), bad = v < r.from || v > r.to;
  const pose = phase === 'right' ? 'cheer' : bad && v > r.to ? 'wow' : 'stand';
  return (
    <>
      {createPortal(
        <motion.div key={n} className={`fit5 ${r.kind}`} initial={{ x: 260 }} animate={phase === 'right' ? { x: 0, y: [0, -10] } : { x: 0, y: 0 }} transition={phase === 'right' ? { y: { duration: 0.3, ...mirror } } : { duration: 0.7 }}>
          <Pic k={`${r.who}-${pose}`} />
          {r.kind === 'hat' && <span className="hat5" style={{ width: `${size < 1 ? 15 + 29 * size : 44 * size ** 0.8}%`, bottom: `${82 - Math.max(0, size - 1) * 10}%` }}><Pic k="sticker/hat" /></span>}
          {r.kind === 'scarf' && <span className="wool5"><i /><u style={{ height: `${3 + v * 0.5}%` }} /></span>}
          {r.kind === 'loud' && <><span className="box5"><motion.span key={Math.round(v / 10)} animate={{ scale: [1, 1 + v / 260] }} transition={{ duration: 0.22, ...mirror }}><Pic k="prop/speaker" /></motion.span></span>{[0, 1, 2, 3].map((i) => <b key={i} style={{ left: `${72 + (i % 2) * 24}%`, top: `${4 + i * 15}%`, fontSize: `${1.5 + v * 0.085}cqw`, opacity: v / 100 + 0.15 }}>🎵</b>)}</>}
          {r.kind === 'hot' && <><span className="bowl5"><Pic k="food/soup" /></span>{[0, 1, 2].map((i) => <motion.b key={i} className="steam5" style={{ left: `${36 + i * 13}%`, opacity: v / 100 }} animate={{ y: [0, -14] }} transition={{ duration: 0.8 + i * 0.2, repeat: Infinity }}>♨️</motion.b>)}</>}
        </motion.div>, api.stage)}
      {ear.ear ? <Listening ear={ear} q="🎤 What is wrong?" /> : <Panel q={phase === 'tell' ? '👀 What is wrong?' : phase === 'right' ? '🌟 Just right!' : r.kind === 'hot' ? '🌬️ Blow! Make it cold!' : '✂️ Make it right!'} again={phase === 'make' ? () => { if (s.free()) s.run((go) => go(api.host(r.kind === 'hot' ? ESAY.fitBlow : ESAY.fitMake))); } : undefined} hear={phase === 'make' ? () => { if (s.free()) s.run((go) => go(speak(v > r.to ? r.high : r.low))); } : undefined}>
        {phase === 'make' && (r.kind === 'hot'
          ? <Blow key={n} art="icon/wind" onLevel={(l) => setV(Math.round(100 - l * 88))} onDone={() => look(5)} />
          : <div className={`slider5 ${stuck ? 'help' : ''}`} style={{ ['--from' as string]: `${r.from}%`, ['--to' as string]: `${r.to}%` }}>
            <span className="less">{r.kind === 'loud' ? '🔈' : <Pic k={r.kind === 'hat' ? 'sticker/hat' : 'icon/scarf'} />}</span>
            <div className="range5">
              <input type="range" min={0} max={100} value={v} aria-label="slider" data-from={r.from} data-to={r.to} data-new="" onChange={(e) => pull(+e.target.value)} />
              {stuck && <span className="slide9" aria-hidden><motion.i initial={{ left: `${v}%` }} animate={{ left: [`${v}%`, `${(r.from + r.to) / 2}%`] }} transition={{ duration: 1.3, repeat: Infinity, repeatDelay: 0.35 }}>👆</motion.i></span>}
            </div>
            <span className="more">{r.kind === 'loud' ? '🔊' : <Pic k={r.kind === 'hat' ? 'sticker/hat' : 'icon/scarf'} />}</span>
          </div>)}
      </Panel>}
    </>
  );
}

/* ---------- Day 52 ---------- */

/** two heads, two tastes; then his own */
function Heads({ d, api }: Props<'heads'>) {
  const s = useScript();
  const ear = useQuick();
  const [n, setN] = useState(0);
  const [i, setI] = useState(0);
  const [misses, setMisses] = useState(0);
  const [fed, setFed] = useState<boolean | null>(null);
  const stuck = useStuck(misses);
  const [phase, setPhase] = useState<'feed' | 'like' | 'dont' | 'own' | 'open'>('feed');
  const [like, setLike] = useState<Thing | null>(null);
  const [dont, setDont] = useState<Thing | null>(null);
  const r = d.rounds[n], food = r.tray[i];
  useEffect(() => {
    s.run(async (go) => { if (!n) await go(api.host(ESAY.heads)); await go(api.host(r.s)); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  const give = (sam: boolean) => {
    if (!s.free() || phase !== 'feed') return;
    s.run(async (go) => {
      const voice = sam ? 'snake2' as const : 'snake' as const;
      if (sam !== food.sam) { setMisses((m) => m + 1); sfx.oops(); await go(say(ESAY.yuck, { voice })); await go(api.host(r.s)); return; }
      setFed(sam);
      sfx.pop();
      await go(wait(450));
      await go(say(ESAY.mmm, { voice }));
      setFed(null);
      if (!i) { setI(1); return; }
      api.record(r.card, !misses);
      // the first one is only to listen, then he says them himself
      if (n) await go(ear.hear(() => api.kid(r.s)));
      await go(api.kid(r.s, true));
      setMisses(0);
      if (n + 1 < d.rounds.length) { setI(0); setN(n + 1); return; }
      setPhase('like');
      await go(api.host(ESAY.headsYou));
    });
  };
  const choose = (x: Thing) => {
    if (!s.free()) return;
    s.run(async (go) => {
      sfx.pop();
      if (phase === 'like') { setLike(x); setPhase('dont'); await go(api.host(ESAY.headsNot)); return; }
      const mine = d.says[`${like!.name}|${x.name}`];
      setDont(x); setPhase('own');
      await go(api.host(ESAY.headsSay));
      await go(ear.hear(() => api.kid(mine), 7000));
      sfx.magic();
      await go(api.kid(mine, true));
      setPhase('open');
      await go(api.host(ESAY.headsEnd));
      api.done();
    });
  };
  const own = phase === 'own' || phase === 'open';
  return (
    <>
      {createPortal(<>
        <motion.div className="snake5" data-who="sid" {...(fed !== null || phase === 'open' ? hop : { animate: { y: 0 } })}><Pic k={`people/sid-${fed !== null || phase === 'open' ? 'cheer' : 'stand'}`} />
          {fed !== null && <motion.span initial={{ left: '40%', top: '86%', scale: 1 }} animate={{ left: fed ? '54%' : '16%', top: '20%', scale: 0.45 }} transition={{ duration: 0.4 }}><Pic k={food.art} /></motion.span>}
        </motion.div>
        {own && like && dont && <motion.div className="think5" initial={{ scale: 0 }} animate={{ scale: 1 }}><Pic k={`but:${like.art}|${dont.art}`} /></motion.div>}
        {phase === 'open' && <Confetti />}
      </>, api.stage)}
      {ear.ear ? <Listening ear={ear} q={own ? '🎤 I like…, but I don’t like…' : '🎤 Now you say it!'} />
        : phase === 'feed' ? <Panel q="🍽️ Who gets it?" again={() => { if (s.free()) s.run(async (go) => { await go(api.host(ESAY.heads)); await go(api.host(r.s)); }); }} hear={() => { if (s.free()) s.run((go) => go(api.host(r.s))); }}>
          <div className="acts feed5">
            <motion.button className="actb" aria-label="Sid" {...nudge} {...wobble(stuck && !food.sam)} onClick={() => give(false)}><b>🧢</b>Sid</motion.button>
            <motion.button key={`${n}${i}`} className="actb toss" aria-label="food" initial={{ scale: 0 }} animate={{ scale: fed === null ? 1 : 0 }} drag dragSnapToOrigin whileDrag={{ scale: 1.15, zIndex: 9 }} onDragEnd={(_, e) => { if (Math.abs(e.offset.x) > 45) give(e.offset.x > 0); }}><Pic k={food.art} /></motion.button>
            <motion.button className="actb" aria-label="Sam" {...nudge} {...wobble(stuck && food.sam)} onClick={() => give(true)}><b>🎀</b>Sam</motion.button>
          </div>
        </Panel>
        : own ? <Panel q="🎤 I like…, but I don’t like…" />
        : <Panel q={phase === 'like' ? '😋 What do you like?' : '🤢 And what don’t you like?'} free>
          <div className="acts n3">{d.foods.filter((f) => f.name !== like?.name).map((f) => <motion.button key={f.name} aria-label={f.name} className="actb" {...nudge} onClick={() => choose(f)}><Pic k={f.art} /></motion.button>)}</div>
        </Panel>}
    </>
  );
}

/* ---------- Day 53 ---------- */

/** every sign is a rule: he whispers it, and Leo tiptoes on; only shouting opens one eye of the giant */
function Whisper({ d, api }: Props<'whisper'>) {
  const s = useScript();
  const ear = useQuick();
  const band = useBand();
  const [n, setN] = useState(0);
  const [phase, setPhase] = useState<'go' | 'shout' | 'up' | 'play'>('go');
  const [eye, setEye] = useState(false);
  const loud = useRef(0), woke = useRef(false);
  const r = d.rounds[Math.min(n, d.rounds.length - 1)];
  useEffect(() => {
    if (ear.ear !== 'listen' || phase !== 'go') { loud.current = 0; return; }
    loud.current = ear.level > 0.92 ? loud.current + 1 : 0;
    if (loud.current > 5 && !woke.current) { woke.current = true; setEye(true); }
  }, [ear.level, ear.ear, phase]);
  useEffect(() => {
    s.run(async (go) => {
      await go(api.kid(ESAY.whisper));
      for (let i = 0; i < d.rounds.length; i++) {
        const x = d.rounds[i];
        woke.current = false;
        // Leo shows how; from the second sign on he reads the picture himself
        if (!i) await go(api.kid(x.s));
        await go(ear.hear(() => api.kid(x.s)));
        api.record(x.card, true);
        if (woke.current) { await go(api.host(ESAY.hmm)); await go(wait(1300)); setEye(false); sfx.snore(); await go(wait(900)); } else if (i) await go(api.kid(x.s));
        setN(i + 1);
        for (let k = 0; k < 4; k++) { sfx.tick(); await go(wait(260)); }
        if (i === 1 || i === 3) { await go(api.host(ESAY.dreams[(i - 1) / 2])); sfx.snore(); await go(wait(700)); }
      }
      setPhase('shout');
      sfx.ding();
      await go(api.kid(ESAY.whisperShout));
      await go(ear.hear(() => api.kid(ESAY.wakeUp)));
      sfx.crack();
      setPhase('up');
      await go(api.host(ESAY.boy));
      await go(api.kid(ESAY.bite));
      await go(api.host(ESAY.whisperEnd));
      setPhase('play');
      sfx.yay();
      await go(band(2400));
      api.done();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const x = 13 + n * 8.4, got = phase !== 'go';
  return (
    <>
      {createPortal(<>
        <motion.div className="sneak5" animate={{ left: `${x}%`, y: phase === 'play' ? [0, -12] : 0 }} transition={{ left: { duration: 1 }, y: phase === 'play' ? { duration: 0.3, ...mirror } : {} }}><Pic k={phase === 'play' ? 'people/leo-jump' : phase === 'shout' ? 'leo-do/shout' : got ? 'people/leo-stand' : 'leo-do/tiptoe'} /></motion.div>
        <motion.span className="ball5" animate={got ? { left: `${x + 9}%`, bottom: '38%' } : { left: '58%', bottom: '5%' }}><Pic k="sticker/ball" /></motion.span>
        <motion.div className={`giant5 ${phase === 'up' || phase === 'play' ? 'up' : ''}`} animate={phase === 'play' ? { y: [0, -10] } : phase === 'up' ? { x: [-3, 3] } : { scaleY: [1, 1.03] }} transition={{ duration: phase === 'go' || phase === 'shout' ? 1.5 : phase === 'up' ? 0.12 : 0.32, ...mirror }}>
          <Pic k={phase === 'play' ? 'people/hugo-cheer' : phase === 'up' ? 'people/hugo-chair' : 'people/hugo-sleep'} />
        </motion.div>
        {(phase === 'go' || phase === 'shout') && <b className={`zzz5 ${eye ? 'eye' : ''}`}>{eye ? '👁️❗' : '💤'}</b>}
      </>, api.stage)}
      {phase === 'go' ? <Panel q="🤫 Whisper it!">
        <motion.div key={n} className="sign5" initial={{ scale: 0, rotate: -8 }} animate={{ scale: 1, rotate: 0 }}><Pic k={r.art} /></motion.div>
        {ear.ear && <EarView ear={ear.ear} level={ear.level} />}
      </Panel> : ear.ear ? <Listening ear={ear} q="📣 Shout: Wake up!" /> : <Panel q={phase === 'shout' ? '📣 Now you can shout!' : phase === 'up' ? '😱 A giant on a chair!' : '⚽ Let’s play!'} />}
    </>
  );
}

/* ---------- Day 54 ---------- */

const SKIES: [Sky, string][] = [['rain', 'icon/rain'], ['snow', 'icon/snow'], ['wind', 'icon/wind'], ['sun', 'icon/sun']];
const FALLS: Record<Sky, string> = { rain: '💧', snow: '❄️', wind: '🍃', sun: '☀️' };
/** rain, snow, leaves in the wind, or the sun; the more he works, the more there is of it */
function SkyView({ sky, level }: { sky: Sky; level: number }) {
  return (
    <div className={`sky5 ${sky}`} style={{ opacity: 0.25 + level * 0.75 }}>
      {sky === 'sun' ? <motion.b className="sun5" animate={{ rotate: 360, scale: 0.5 + level * 0.6 }} transition={{ rotate: { duration: 14, repeat: Infinity, ease: 'linear' } }}>☀️</motion.b>
        : Array.from({ length: Math.round(3 + level * 13) }, (_, i) => (
          <motion.b key={i} style={{ left: `${(i * 37) % 100}%`, top: sky === 'wind' ? `${(i * 23) % 80}%` : 0 }} initial={sky === 'wind' ? { x: '-30cqw' } : { y: '-12cqw' }} animate={sky === 'wind' ? { x: '110cqw', y: [0, -16, 8], rotate: 400 } : { y: '70cqw', rotate: sky === 'snow' ? 200 : 0 }}
            transition={{ duration: (sky === 'rain' ? 0.9 : sky === 'snow' ? 3.2 : 1.9) + (i % 4) * 0.25, delay: (i % 7) * 0.22, repeat: Infinity, ease: 'linear' }}>{FALLS[sky]}</motion.b>
        ))}
    </div>
  );
}
/** three clouds stand before the sun: away with them */
function Clouds({ onDone, onLevel }: { onDone: () => void; onLevel: (v: number) => void }) {
  const [gone, setGone] = useState<number[]>([]);
  const idle = useIdle() > 0;
  const off = (i: number) => {
    if (gone.includes(i) || away()) return;
    const all = [...gone, i];
    sfx.whoosh();
    setGone(all);
    onLevel(all.length / 3);
    if (all.length === 3) onDone();
  };
  return <div className="clouds5">{[0, 1, 2].map((i) => (
    <motion.button key={i} aria-label="cloud" className={idle && !gone.includes(i) ? 'now9' : ''} data-new="" drag="x" dragSnapToOrigin={!gone.includes(i)} initial={{ scale: 0 }} animate={gone.includes(i) ? { scale: 1, x: i === 1 ? 420 : i ? 380 : -380, opacity: 0 } : { scale: 1, x: 0 }} transition={{ duration: 0.45 }} onDragEnd={(_, e) => { if (Math.abs(e.offset.x) > 40) off(i); }} onClick={() => off(i)}>☁️</motion.button>
  ))}</div>;
}
/** which weather does Leo need? Then he makes it himself, and says it */
function Weather({ d, api }: Props<'weather'>) {
  const s = useScript();
  const ear = useQuick();
  const [n, setN] = useState(0);
  const [k, setK] = useState(0);
  const [misses, setMisses] = useState(0);
  const [level, setLevel] = useState(0);
  const [phase, setPhase] = useState<'pick' | 'make' | 'there' | 'ask' | 'end'>('pick');
  const stuck = useStuck(misses);
  const r = d.rounds[n], a = d.asks[Math.min(k, d.asks.length - 1)];
  const ideas = useIdeas(s, api, a);
  useEffect(() => {
    s.run(async (go) => { if (!n) await go(api.host(ESAY.weather)); await go(api.kid(r.wish)); if (n < 2) await go(api.host(ESAY.weatherPick)); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  const choose = (sky: Sky) => {
    if (!s.free()) return;
    s.run(async (go) => {
      if (sky !== r.sky) { setMisses((m) => m + 1); sfx.oops(); await go(api.kid(r.wish)); return; }
      sfx.yay();
      setLevel(0);
      api.record(r.card, !misses);
      setPhase('make');
      await go(api.host(ESAY.sky[sky]));
    });
  };
  const made = () => s.run(async (go) => {
    setLevel(1); setPhase('there');
    sfx.magic();
    await go(wait(1100));
    // the first one is only to listen
    if (n) { await go(api.host(ESAY.weatherSay)); await go(ear.hear(() => api.kid(r.s))); }
    await go(api.kid(r.s, true));
    await go(wait(500));
    setMisses(0);
    if (n + 1 < d.rounds.length) { setPhase('pick'); setN(n + 1); return; }
    setPhase('ask');
    await go(api.host(ESAY.weatherYou));
    await go(api.host(d.asks[0].q));
  });
  const said = () => s.run(async (go) => {
    sfx.yay();
    await go(say(pick(PRAISE)));
    if (k + 1 < d.asks.length) { setK(k + 1); await go(api.host(d.asks[k + 1].q)); return; }
    setPhase('end');
    await go(api.host(ESAY.weatherEnd));
    api.done();
  });
  return (
    <>
      {createPortal(<>
        {phase === 'make' || phase === 'there' ? <SkyView key={n} sky={r.sky} level={level} /> : phase === 'ask' ? <SkyView key={`a${k}`} sky={a.sky} level={0.8} /> : null}
        {phase === 'there' && <motion.div className="dream8" initial={{ scale: 0 }} animate={{ scale: 1, y: [0, -8] }} transition={{ y: { duration: 0.4, ...mirror } }}><Pic k={r.art} /></motion.div>}
        {phase === 'end' && <><motion.div className="dream8" initial={{ scale: 0 }} animate={{ scale: 1 }}><Pic k="people/puffy-rainbow" /></motion.div><Confetti /></>}
      </>, api.stage)}
      {phase === 'pick' && <Panel q="🌦️ What weather do we need?" again={() => { if (s.free()) s.run(async (go) => { await go(api.kid(r.wish)); await go(api.host(ESAY.weatherPick)); }); }} hear={() => { if (s.free()) s.run((go) => go(api.kid(r.wish))); }}>
        <div className="acts n4">{SKIES.map(([sky, art]) => <motion.button key={sky} aria-label={sky} data-ok={sky === r.sky} className="actb yes9" {...nudge} {...wobble(stuck && sky === r.sky)} onClick={() => choose(sky)}><Pic k={art} /></motion.button>)}</div>
      </Panel>}
      {phase === 'make' && (r.sky === 'sun'
        ? <Panel q="☁️ Push the clouds away!"><Clouds onLevel={setLevel} onDone={made} /></Panel>
        : <Panel q={r.sky === 'rain' ? '👇 Tap the cloud!' : r.sky === 'snow' ? '👋 Shake the cloud!' : '🌬️ Blow!'}><Work key={n} how={r.sky === 'rain' ? 'tap' : r.sky === 'snow' ? 'rub' : 'blow'} art={r.sky === 'wind' ? 'icon/wind' : 'people/puffy-cheer'} onLevel={setLevel} onDone={made} /></Panel>)}
      {phase === 'there' && (ear.ear ? <Listening ear={ear} q="🎤 Now you say it!" /> : <Panel q="🌈 You made it!" />)}
      {phase === 'ask' && <Panel q="🎤 And you?">{ideas.cards}<Mic key={k} disabled={s.busy} onSaid={said} help={ideas.help} nothing={ideas.or(said)} />
        <div className="actions"><Big kind="soft" onClick={() => { if (s.free()) s.run((go) => go(api.host(a.q))); }}>🔊 Again</Big><Big kind="yes" onClick={() => { if (s.free()) said(); }}>✅ Said it!</Big></div>
      </Panel>}
    </>
  );
}

/* ---------- Day 55 ---------- */

/** two wheels must show the sentence, then the stone door goes up */
function Lock({ d, api }: Props<'lock'>) {
  const s = useScript();
  const ear = useQuick();
  const start = (k: number) => d.rounds[k].wheels.map((w) => (w.right + 1 + Math.floor(Math.random() * (w.arts.length - 1))) % w.arts.length);
  const [n, setN] = useState(0);
  const [at, setAt] = useState(() => start(0));
  const [misses, setMisses] = useState(0);
  const [open, setOpen] = useState(false);
  const stuck = useStuck(misses);
  const [last, setLast] = useState<'' | 'say' | 'mum'>('');
  const r = d.rounds[n], ok = r.wheels.map((w, i) => at[i] === w.right);
  useEffect(() => {
    s.run(async (go) => { if (!n) await go(api.host(ESAY.lock)); await go(api.host(r.s)); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  const roll = (i: number) => { if (!s.free()) return; sfx.tick(); setAt((l) => l.map((x, j) => (j === i ? (x + 1) % r.wheels[j].arts.length : x))); };
  const push = () => {
    if (!s.free()) return;
    s.run(async (go) => {
      if (!ok[0] || !ok[1]) { setMisses((m) => m + 1); sfx.crack(); await go(api.host(ESAY.lockNo)); await go(api.host(r.s)); return; }
      api.record(r.card, !misses);
      sfx.ding();
      // his voice opens every second door
      if (n % 2) await go(ear.hear(() => api.kid(r.s))); else await go(api.kid(r.s, true));
      await go(api.host(ESAY.lockYes));
      sfx.crack();
      setOpen(true);
      await go(wait(700));
      await go(say(r.behind.says, { voice: r.behind.voice }));
      await go(wait(500));
      setOpen(false);
      sfx.whoosh();
      await go(wait(700));
      setMisses(0);
      if (n + 1 < d.rounds.length) { setAt(start(n + 1)); setN(n + 1); return; }
      setLast('say');
      await go(api.host(ESAY.lockLast));
      await go(api.host(d.last));
      await go(ear.hear(() => api.kid(d.last), 6500));
      sfx.magic();
      setLast('mum');
      setOpen(true);
      await go(wait(700));
      await go(say(ESAY.lockMum, { voice: 'nana' }));
      await go(api.host(ESAY.lockEnd));
      await go(wait(400));
      api.done();
    });
  };
  return (
    <>
      {createPortal(<>
        <div className={`gate5 ${open ? 'open' : ''}`}><span><Pic k={last ? 'people/mummy-mum' : r.behind.art} /></span><i style={{ backgroundImage: `url(${artUrl('bg/pyramid')})` }} /></div>
        {last === 'mum' && <Confetti />}
      </>, api.stage)}
      {ear.ear ? <Listening ear={ear} q="🎤 Say it to the door!" /> : last ? <Panel q={last === 'say' ? '🎤 Say it to the door!' : '💜 Tut has his mummy!'} /> : <Panel q="🗝️ Turn the wheels!" again={() => { if (s.free()) s.run(async (go) => { await go(api.host(ESAY.lock)); await go(api.host(r.s)); }); }} hear={() => { if (s.free()) s.run((go) => go(api.host(r.s))); }}>
        <div className="wheels5">
          {r.wheels.map((w, i) => (
            <motion.button key={i} className="wheel5" aria-label={`wheel ${i + 1}`} data-turn={(w.right - at[i] + w.arts.length) % w.arts.length} {...nudge} {...wobble(stuck && !ok[i])} onClick={() => roll(i)}>
              <motion.span key={`${n}${at[i]}`} initial={{ y: '-90%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.22 }}><Pic k={w.arts[at[i]]} /></motion.span><u>🔄</u>
            </motion.button>
          ))}
          <motion.button className="key5" aria-label="open" {...nudge} {...wobble(stuck && ok[0] && ok[1])} onClick={push}>🗝️<b>Open!</b></motion.button>
        </div>
      </Panel>}
    </>
  );
}

/* ---------- Day 56 ---------- */

/** the glass waits above Leo, where no speech bubble hides it */
const HELD = { left: '13.5%', top: '11%' };
/** ask everybody the same question; then the magnifying glass shows who it was */
function CaseGame({ d, api }: Props<'case'>) {
  const s = useScript();
  const ear = useQuick();
  const [n, setN] = useState(0);
  const [asked, setAsked] = useState<number[]>([]);
  const [now, setNow] = useState(-1);
  const [phase, setPhase] = useState<'ask' | 'look' | 'found'>('ask');
  /** the one he sees through the glass, and the one the glass rests on */
  const [over, setOver] = useState(-1);
  const [at, setAt] = useState(-1);
  const stuck = useStuck();
  const live = useLive();
  const box = useRef<HTMLDivElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const turn = useRef(0);
  const c = d.cases[n], spot = (i: number) => (c.suspects.length === 2 ? 39 + i * 23 : 32 + i * 18.5);
  useEffect(() => {
    s.run(async (go) => { await go(api.host(c.tell)); await go(api.host(n ? ESAY.caseNext : ESAY.case)); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  const ask = (i: number) => {
    if (!s.free() || asked.includes(i)) return;
    s.run(async (go) => {
      sfx.pop();
      setNow(i);
      // Leo asks the very first time, so that he knows how it goes
      if (!n && !asked.length) await go(api.kid(c.q));
      await go(ear.hear(() => api.kid(c.q)));
      await go(say(c.suspects[i].alibi, { voice: c.suspects[i].voice }));
      setNow(-1);
      const all = [...asked, i];
      setAsked(all);
      if (all.length < c.suspects.length) return;
      setPhase('look');
      await go(api.host(ESAY.caseLook));
    });
  };
  const look = async (i: number) => {
    if (away() || phase !== 'look' || i < 0) return;
    setOver(i); setAt(i);
    // the dog may finish his sentence first
    const my = ++turn.current, still = () => live.current && my === turn.current;
    await wait(500);
    while (still() && !s.free()) await wait(120);
    if (!still()) return;
    s.run(async (go) => {
      if (i !== c.guilty) { sfx.oops(); await go(api.host(ESAY.caseNo)); return; }
      setPhase('found');
      sfx.magic();
      api.record(c.card, true);
      await go(api.host(ESAY.caseFound));
      await go(say(ESAY.sorry, { voice: c.suspects[i].voice }));
      sfx.yay();
      await go(wait(600));
      if (n + 1 === d.cases.length) { await go(api.host(ESAY.caseEnd)); api.done(); return; }
      setAsked([]); setOver(-1); setAt(-1); setPhase('ask'); setN(n + 1);
    });
  };
  /** he does nothing: these are the ones to tap */
  const shown = (i: number) => stuck && now < 0 && (phase === 'ask' ? !asked.includes(i) : phase === 'look' && i === c.guilty);
  /** who stands behind the glass? The glass counts, not the finger: he may hold it by its handle */
  const under = () => {
    const w = box.current?.getBoundingClientRect(), g = glass.current?.getBoundingClientRect();
    if (!w || !g) return -1;
    const p = ((g.left + g.width * 0.38 - w.left) / w.width) * 100, l = c.suspects.map((_, i) => Math.abs(spot(i) - p)), i = l.indexOf(Math.min(...l));
    return l[i] < 11 ? i : -1;
  };
  return (
    <>
      {createPortal(<div className="case5" ref={box}>
        {c.suspects.map((x, i) => (
          <motion.button key={n + x.who} className="sus5" aria-label={`suspect ${i + 1}`} data-hint={shown(i) ? '' : undefined} data-ok={phase === 'look' ? i === c.guilty : !asked.includes(i)} data-new="" style={{ left: `${spot(i)}%` }} initial={{ y: 120 }} animate={now === i || shown(i) ? { y: [0, -7] } : { y: 0 }} transition={now === i || shown(i) ? { duration: 0.35, ...mirror } : {}} onClick={() => (phase === 'ask' ? ask(i) : look(i))}>
            <Pic k={`${x.who}-${phase === 'found' && i === c.guilty ? 'wow' : now === i ? 'talk' : 'stand'}`} />
            {phase === 'found' && i === c.guilty && <motion.b initial={{ scale: 0 }} animate={{ scale: 1 }}>{c.stain}</motion.b>}
            {phase === 'ask' && asked.includes(i) && <u>👎</u>}
          </motion.button>
        ))}
        {phase === 'look' && <motion.div key={n} ref={glass} className="lens5" initial={{ ...HELD, scale: 0 }} animate={at >= 0 ? { left: `${spot(at)}%`, top: '38%', scale: 1 } : { ...HELD, scale: 1 }} drag dragSnapToOrigin dragConstraints={box} dragElastic={0.1} dragMomentum={false}
          onDrag={() => { const u = under(); if (u !== over) { if (u >= 0) sfx.tick(); setOver(u); } }} onDragEnd={() => look(under())}>
          <Pic k="prop/lens" />{over === c.guilty && <b>{c.stain}</b>}
        </motion.div>}
      </div>, api.stage)}
      {ear.ear ? <Listening ear={ear} q="🎤 Ask!" /> : <Panel q={phase === 'ask' ? '👇 Tap a friend, and ask!' : phase === 'look' ? '🔍 Move the magnifying glass!' : '😳 Oops!'} again={phase === 'found' ? () => {} : () => { if (s.free()) s.run((go) => go(api.host(phase === 'ask' ? ESAY.case : ESAY.caseLook))); }}>
        <div className="quiz8"><Pic k={c.art} /><b>❓</b></div>
      </Panel>}
    </>
  );
}

/* ---------- Day 57 ---------- */

/** he shouts action, the film runs, stops, and he says what is going to happen */
function Film({ d, api }: Props<'film'>) {
  const s = useScript();
  const ear = useQuick();
  const [n, setN] = useState(0);
  const [misses, setMisses] = useState(0);
  const [phase, setPhase] = useState<'ready' | 'run' | 'cut' | 'end'>('ready');
  const stuck = useStuck(misses);
  const r = d.rounds[n], own = n > d.rounds.length - 3;
  useEffect(() => {
    s.run(async (go) => {
      if (!n) await go(api.host(ESAY.film));
      await go(api.host(ESAY.filmAction));
      await go(ear.hear(() => api.kid(ESAY.action), 4000));
      sfx.clap();
      setPhase('run');
      for (let i = 0; i < 7; i++) { sfx.tick(); await go(wait(270)); }
      sfx.ding();
      setPhase('cut');
      await go(api.host(own ? ESAY.filmYou : ESAY.cut));
      if (!own) return;
      await go(ear.hear(() => api.kid(r.s)));
      api.record(r.card, true);
      await go(on(go));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  /** and the film goes on */
  const on = async (go: Go) => {
    await go(own ? api.host(r.s) : api.kid(r.s, true));
    setPhase('end');
    sfx[r.noise]();
    await go(wait(1700));
    if (n + 1 === d.rounds.length) { sfx.yay(); await go(api.host(ESAY.filmEnd)); api.done(); return; }
    setMisses(0); setPhase('ready'); setN(n + 1);
  };
  const guess = (x: Thing) => {
    if (!s.free() || phase !== 'cut') return;
    s.run(async (go) => {
      if (x.name !== r.answer) { setMisses((m) => m + 1); sfx.oops(); await go(api.host(ESAY.cut)); return; }
      sfx.yay();
      api.record(r.card, !misses);
      await on(go);
    });
  };
  return (
    <>
      {createPortal(<div className={`cinema5 ${phase}`}>
        <motion.span key={`${n}${phase === 'end'}`} animate={phase === 'run' ? { rotate: [-4, 4], x: [-3, 3] } : phase === 'end' ? { scale: [0.8, 1.06, 1] } : { rotate: 0 }} transition={phase === 'run' ? { duration: 0.16, ...mirror } : { duration: 0.4 }}><Pic k={phase === 'end' ? r.after : r.before} /></motion.span>
        {phase === 'ready' && <motion.b className="clap5" animate={{ rotate: [-7, 7] }} transition={{ duration: 0.4, ...mirror }}><Pic k="prop/clapper" /></motion.b>}
        {phase === 'cut' && <em>⏸️</em>}
        {phase === 'run' && <em className="rec">🔴</em>}
      </div>, api.stage)}
      {ear.ear ? <Listening ear={ear} q={phase === 'ready' ? '🎬 Say: Action!' : '🎤 What is going to happen?'} /> : <Panel q={phase === 'cut' ? '⏳ What is going to happen?' : '🎬 Action!'} hear={phase === 'cut' && !own ? () => { if (s.free()) s.run((go) => go(api.host(ESAY.cut))); } : undefined}>
        {phase === 'cut' && !own ? <div className="acts n3">{r.options.map((x) => <motion.button key={n + x.name} aria-label={x.name} data-ok={x.name === r.answer} className="actb" {...nudge} {...wobble(stuck && x.name === r.answer)} onClick={() => guess(x)}><Pic k={x.art} /></motion.button>)}</div>
          : <div className="puff9">{phase === 'ready' ? '🎬' : phase === 'end' ? '🍿' : '🎥'}</div>}
      </Panel>}
    </>
  );
}

/* ---------- Day 58 ---------- */

/** hear the step, take the right thing, do it with the hands; then he explains his own recipe */
function Pot({ d, api }: Props<'pot'>) {
  const s = useScript();
  const ear = useQuick();
  const band = useBand();
  const [c, setC] = useState(0);
  const [n, setN] = useState(0);
  const [misses, setMisses] = useState(0);
  const [phase, setPhase] = useState<'pick' | 'do' | 'ta' | 'own' | 'say' | 'pud'>('pick');
  const stuck = useStuck(misses);
  const [inside, setInside] = useState<string[]>([]);
  const [mine, setMine] = useState<number[]>([]);
  const rec = d.recipes[Math.min(c, d.recipes.length - 1)], r = rec.steps[Math.min(n, rec.steps.length - 1)];
  useEffect(() => {
    s.run(async (go) => { if (!n) await go(api.host(rec.q)); await go(api.host(r.s)); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c, n]);
  const take = (x: Thing) => {
    if (!s.free()) return;
    s.run(async (go) => {
      if (x.name !== r.answer) { setMisses((m) => m + 1); sfx.oops(); await go(api.host(r.s)); return; }
      sfx.pop();
      api.record(r.card, !misses);
      setPhase('do');
      await go(api.host(ESAY.work[r.how]));
      if (r.how !== 'say') return;
      await go(ear.hear(() => api.kid(ESAY.abra)));
      await cooked(go);
    });
  };
  const cooked = async (go: Go) => {
    sfx.yay();
    if (!['stir', 'push', 'wait', 'blow', 'say'].includes(r.how)) setInside((l) => [...l, r.options.find((o) => o.name === r.answer)!.art]);
    await go(wait(500));
    setMisses(0);
    if (n + 1 < rec.steps.length) { setPhase('pick'); setN(n + 1); return; }
    sfx.magic();
    setPhase('ta');
    await go(wait(500));
    await go(api.host(rec.ta));
    await go(band(1300));
    setInside([]);
    if (c + 1 < d.recipes.length) { setPhase('pick'); setN(0); setC(c + 1); return; }
    setPhase('own');
    await go(api.host(ESAY.potOwn));
  };
  const own = (i: number) => {
    if (!s.free() || mine.includes(i)) return;
    s.run(async (go) => {
      const k = mine.length, all = [...mine, i];
      sfx.pop();
      setMine(all);
      setInside((l) => [...l, d.own[i].art]);
      await go(api.kid(d.own[i].says[k]));
      if (all.length < 3) return;
      setPhase('say');
      await go(api.host(ESAY.potSay));
    });
  };
  const help = async (go: Go) => { for (const [k, i] of mine.entries()) await go(api.kid(d.own[i].says[k])); };
  const said = () => s.run(async (go) => {
    sfx.magic();
    mine.forEach((i) => api.record(d.own[i].card, true));
    setPhase('pud');
    await go(wait(500));
    await go(api.host(ESAY.potTa));
    await go(api.host(ESAY.potEnd));
    api.done();
  });
  const done = phase === 'ta' || phase === 'pud';
  return (
    <>
      {createPortal(<>
        <motion.div className="pot5" animate={done ? { rotate: [-3, 3] } : { rotate: 0 }} transition={done ? { duration: 0.15, ...mirror } : {}}><Pic k="prop/pot" /></motion.div>
        {inside.map((a, i) => <motion.span key={i + a} className="in5" initial={{ top: '0%', scale: 1.2 }} animate={{ top: '40%', scale: 0.55 }} transition={{ duration: 0.5 }} style={{ left: `${43 + (i % 3) * 7}%` }}><Pic k={a} /></motion.span>)}
        {done && <><motion.div className="ta5" initial={{ scale: 0, y: 40 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 160, damping: 10 }}><Pic k={phase === 'pud' ? 'food/pudding' : rec.art} /></motion.div><Confetti /></>}
      </>, api.stage)}
      {phase === 'pick' && <Panel q="👂 What do we need?" hear={() => { if (s.free()) s.run((go) => go(api.host(r.s))); }}>
        <div className="acts n3">{r.options.map((x) => <motion.button key={`${c}${n}${x.name}`} aria-label={x.name} data-ok={x.name === r.answer} className="actb emo5" {...nudge} {...wobble(stuck && x.name === r.answer)} onClick={() => take(x)}><Pic k={x.art} /></motion.button>)}</div>
      </Panel>}
      {phase === 'do' && (r.how === 'say' ? (ear.ear ? <Listening ear={ear} q={WORK.say} /> : <Panel q={WORK.say}><div className="puff9">🪄</div></Panel>)
        : <Panel q={WORK[r.how]} again={() => { if (s.free()) s.run((go) => go(api.host(ESAY.work[r.how]))); }}><Work key={`${c}${n}`} how={r.how} art={r.options.find((o) => o.name === r.answer)!.art} onDone={() => s.run(cooked)} onTouch={() => { if (s.free()) s.run((go) => go(api.host(ESAY.potWait))); }} /></Panel>)}
      {phase === 'own' && <Panel q="🥣 Take three things!" again={() => { if (s.free()) s.run((go) => go(api.host(ESAY.potOwn))); }} free>
        <div className="acts n3">{d.own.map((x, i) => <motion.button key={x.name} aria-label={x.name} data-ok={!mine.includes(i)} className={`actb emo5 ${mine.includes(i) ? 'gone' : ''}`} {...nudge} onClick={() => own(i)}><Pic k={x.art} /></motion.button>)}</div>
      </Panel>}
      {phase === 'say' && <Panel q="🎤 How do you make it?">
        <div className="acts n3 three5">{mine.map((i, k) => <span key={i} className="actb"><Pic k={`step:${k + 1}|${d.own[i].art}`} /></span>)}</div>
        <SayIt s={s} secs={16} onSaid={said} help={help} />
      </Panel>}
      {done && <Panel q={phase === 'pud' ? '🍫 Your own recipe!' : '🎉 Ta-da!'} />}
    </>
  );
}

/* ---------- Day 59 ---------- */

/** clue after clue; every riddle he solves lays two planks; then he gives one himself */
function RiddleGame({ d, api }: Props<'riddle'>) {
  const s = useScript();
  const ear = useQuick();
  const [n, setN] = useState(0);
  const [k, setK] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const stuck = useStuck(wrong.length);
  const [planks, setPlanks] = useState(0);
  const [phase, setPhase] = useState<'guess' | 'own' | 'tell' | 'troll' | 'over'>('guess');
  const [mine, setMine] = useState<(Stop & { guess: string }) | null>(null);
  const r = d.rounds[n];
  useEffect(() => {
    s.run(async (go) => { if (!n) await go(api.host(ESAY.riddle)); await go(api.host(r.clues[0])); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  const clue = async (go: Go) => { const j = Math.min(k + 1, r.clues.length - 1); setK(j); await go(api.host(r.clues[j])); };
  const more = () => { if (s.free()) s.run(clue); };
  const guess = (x: Thing) => {
    if (!s.free() || wrong.includes(x.name)) return;
    s.run(async (go) => {
      if (x.name !== r.answer) { setWrong((l) => [...l, x.name]); sfx.oops(); await go(api.host(ESAY.riddleNo)); await clue(go); return; }
      sfx.yay();
      api.record(r.card, wrong.length < 2);
      if (n) await go(ear.hear(() => api.kid(r.guess)));
      await go(api.kid(r.guess, true));
      await go(api.host(ESAY.riddleYes));
      for (let i = 0; i < 2; i++) { sfx.drum(); setPlanks((p) => p + 1); await go(wait(350)); }
      setWrong([]); setK(0);
      if (n + 1 < d.rounds.length) { setN(n + 1); return; }
      setPhase('own');
      await go(api.host(ESAY.riddleOwn));
    });
  };
  const secret = (x: Stop & { guess: string }) => {
    if (!s.free()) return;
    s.run(async (go) => { sfx.pop(); setMine(x); setPhase('tell'); await go(api.host(ESAY.riddleTell)); });
  };
  const told = () => s.run(async (go) => {
    if (!mine) return;
    api.record(mine.card, true);
    setPhase('troll');
    await go(api.host(ESAY.banana));
    await go(ear.hear(() => api.kid(ESAY.no), 4000));
    await go(api.host(mine.guess));
    await go(ear.hear(() => api.kid(ESAY.yes), 4000));
    sfx.yay();
    await go(api.host(ESAY.riddleWon));
    for (let i = 0; i < 2; i++) { sfx.drum(); setPlanks((p) => p + 1); await go(wait(350)); }
    setPhase('over');
    await go(api.host(ESAY.riddleEnd));
    await go(wait(1200));
    api.done();
  });
  return (
    <>
      {createPortal(<>
        <div className="planks5">{Array.from({ length: 8 }, (_, i) => <i key={i} className={i < planks ? 'on' : ''} />)}</div>
        {phase === 'over' && <><motion.div className="walk5" initial={{ left: '16%' }} animate={{ left: '78%' }} transition={{ duration: 2.6 }}><Pic k="people/leo-jump" /></motion.div><Confetti /></>}
      </>, api.stage)}
      {ear.ear ? <Listening ear={ear} q={phase === 'troll' ? '🎤 Yes or no?' : '🎤 I think it is…'} />
        : phase === 'guess' ? <Panel q="🧩 What is it?" hear={() => { if (s.free()) s.run((go) => go(api.host(r.clues[k]))); }}>
          <div className="acts n3">{r.options.map((x) => <motion.button key={n + x.name} aria-label={x.name} data-ok={x.name === r.answer && k > 0} className={`actb ${wrong.includes(x.name) ? 'gone' : ''}`} {...nudge} {...wobble(stuck && x.name === r.answer)} onClick={() => guess(x)}><Pic k={x.art} /></motion.button>)}</div>
          {k < r.clues.length - 1 && <div className="actions"><Big kind="soft" onClick={more}>➕ One more clue</Big></div>}
        </Panel>
        : phase === 'own' ? <Panel q="🤫 Take a secret card!" free>
          <div className="acts n3">{d.own.map((x) => <motion.button key={x.name} aria-label={x.name} data-ok="true" className="actb" {...nudge} onClick={() => secret(x)}><Pic k={x.art} /></motion.button>)}</div>
        </Panel>
        : phase === 'tell' && mine ? <Panel q="🎤 It is a thing that…"><div className="quiz8"><Pic k={mine.art} /><b>🤫</b></div><SayIt s={s} secs={12} onSaid={told} help={(go) => go(api.kid(mine.s))} /></Panel>
        : <Panel q={phase === 'over' ? '🌉 The bridge is ready!' : '🤔 The troll is thinking!'} />}
    </>
  );
}

/* ---------- Day 60 ---------- */

/** the big show: he asks the guests; then they ask him, and his voice makes the fireworks */
function Show({ d, api }: Props<'show'>) {
  const s = useScript();
  const ear = useQuick();
  const [n, setN] = useState(0);
  const [asked, setAsked] = useState<string[]>([]);
  const [now, setNow] = useState<Stop | null>(null);
  const [talk, setTalk] = useState(false);
  const [k, setK] = useState(-1);
  const [boom, setBoom] = useState(0);
  const [paper, setPaper] = useState(false);
  const g = d.guests[n], t = d.turns[Math.max(0, k)];
  // one long script asks all questions, so it always takes the pictures that are on the screen now
  const ideas = useIdeas(s, api, t.turn, undefined, ear);
  const tips = useRef(ideas);
  tips.current = ideas;
  useEffect(() => {
    s.run(async (go) => { await go(api.host(n ? ESAY.showNext : ESAY.show)); await go(api.host(ESAY.showPick)); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  const applause = async (go: Go) => { for (let i = 0; i < 7; i++) { sfx.clap(); await go(wait(110)); } };
  const ask = (x: Stop & { re: string }) => {
    if (!s.free()) return;
    s.run(async (go) => {
      sfx.pop();
      setNow(x);
      if (!n && !asked.length) await go(api.kid(x.s));
      await go(ear.hear(() => api.kid(x.s)));
      api.record(x.card, true);
      setTalk(true);
      await go(say(x.re, { voice: g.voice }));
      await applause(go);
      setTalk(false); setNow(null);
      const all = [...asked, x.name];
      setAsked(all);
      if (all.length < 2) { await go(api.host(ESAY.showPick)); return; }
      setAsked([]);
      if (n + 1 < d.guests.length) { setN(n + 1); return; }
      await go(api.host(ESAY.showYou));
      for (let i = 0; i < d.turns.length; i++) {
        const u = d.turns[i];
        setK(i);
        setTalk(true);
        await go(wait(500));
        await go(say(u.turn.q, { voice: u.voice }));
        setTalk(false);
        await go(ear.hear(() => tips.current.tell(go, 0), 7000));
        setBoom((b) => b + 1);
        sfx.magic();
        await applause(go);
        setTalk(true);
        await go(say(u.turn.re, { voice: u.voice }));
      }
      setPaper(true);
      sfx.yay();
      await go(api.host(ESAY.showEnd));
    });
  };
  const who = k < 0 ? g.who : t.who;
  return (
    <>
      {createPortal(<>
        {!paper && <motion.div key={who} className="star5" initial={{ y: -240, scale: 0.6 }} animate={{ y: talk ? [0, -8] : 0, scale: 1 }} transition={talk ? { y: { duration: 0.3, ...mirror } } : { type: 'spring', stiffness: 120, damping: 13 }}><Pic k={`${who}-${talk ? 'cheer' : 'stand'}`} /></motion.div>}
        <span className="mic5"><Pic k="prop/mic" /></span>
        {ear.ear === 'listen' && k >= 0 && [0, 1, 2].map((i) => <b key={i} className="fire5" style={{ left: `${[24, 48, 68][i]}%`, top: `${[10, 2, 14][i]}%`, scale: `${0.3 + ear.level * (1.2 + i * 0.3)}` }}>{['🎆', '🎇', '✨'][i]}</b>)}
        {(boom > 0 || paper) && <Confetti key={paper ? 'end' : boom} n={paper ? 60 : 30} />}
      </>, api.stage)}
      {paper ? <Panel q="🏆 For you!" again={() => {}}><Certificate days={60} /><div className="actions"><Big disabled={s.busy} onClick={api.done}>🎉 Hooray!</Big></div></Panel>
        : k >= 0 ? <Panel q="💬 Everybody asks you!">{ideas.cards}{ear.ear ? <EarView ear={ear.ear} level={ear.level} /> : null}</Panel>
        : ear.ear ? <Listening ear={ear} q="🎤 Ask your guest!" />
        : <Panel q="❓ What do you want to ask?" free>
          <div className="acts n3">{g.asks.map((x) => <motion.button key={n + x.name} aria-label={x.name} data-ok={!asked.includes(x.name)} className={`actb quest5 ${asked.includes(x.name) ? 'gone' : ''} ${now?.name === x.name ? 'on8' : ''}`} {...nudge} onClick={() => ask(x)}><Pic k={x.art} /><b>❓</b></motion.button>)}</div>
        </Panel>}
    </>
  );
}

export function ExplainGame({ game, api }: { game: GameData; api: GameApi }): ReactNode {
  switch (game.g) {
    case 'fit': return <Fitting d={game} api={api} />;
    case 'heads': return <Heads d={game} api={api} />;
    case 'whisper': return <Whisper d={game} api={api} />;
    case 'weather': return <Weather d={game} api={api} />;
    case 'lock': return <Lock d={game} api={api} />;
    case 'case': return <CaseGame d={game} api={api} />;
    case 'film': return <Film d={game} api={api} />;
    case 'pot': return <Pot d={game} api={api} />;
    case 'riddle': return <RiddleGame d={game} api={api} />;
    case 'show': return <Show d={game} api={api} />;
    default: return null;
  }
}
