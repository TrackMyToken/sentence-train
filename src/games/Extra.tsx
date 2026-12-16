import { motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { say, sfx } from '../engine/audio';
import { MUM } from '../content/practice';
import { SAY } from '../content/games';
import { PRAISE } from '../content/lines';
import type { Furniture, GameData, Sentence } from '../content/types';
import { layout, PREP_ART, type Prep } from '../content/places';
import { Big, Pic, WordCard, pick, shuffle, spotStyle, wait } from '../ui/kit';

type Line = Sentence | string;
/** what a game may do with the scene around it */
export interface GameApi {
  stage: HTMLElement;
  /** the host / the kid character says a line in a bubble, then the bubble goes away */
  host: (l: Line) => Promise<unknown>;
  kid: (l: Line, jump?: boolean) => Promise<unknown>;
  record: (card: string, ok: boolean) => void;
  done: () => void;
}
type Of<G extends GameData['g']> = Extract<GameData, { g: G }>;
interface Props<G extends GameData['g']> { d: Of<G>; api: GameApi }

/** false once the game has left the screen */
function useLive() {
  const live = useRef(true);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  return live;
}
const wobble = (on: boolean) => (on ? { animate: { rotate: [-5, 5], scale: 1.1 }, transition: { duration: 0.35, repeat: Infinity, repeatType: 'mirror' as const } } : { animate: { rotate: 0, scale: 1 }, transition: { duration: 0.15 } });

/**
 * Rounds with one right answer: the host says the sentence, the child picks,
 * a wrong pick gets "Listen again", and after two the right one wobbles.
 */
function useRounds<R extends { s: Sentence; card: string }>(rounds: R[], api: GameApi, intro: string, opts: { say?: (r: R) => Line; end?: () => Promise<unknown> | void } = {}) {
  const live = useLive();
  const [n, setN] = useState(0);
  const [misses, setMisses] = useState(0);
  const [busy, setBusy] = useState(true);
  const [won, setWon] = useState(false);
  const gate = useRef(true);
  const lock = (b: boolean) => { gate.current = b; setBusy(b); };
  const ask = (k: number) => api.host(opts.say ? opts.say(rounds[k]) : rounds[k].s);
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

const Panel = ({ q, children, hear }: { q: string; children?: ReactNode; hear?: () => void }) => (
  <div className="ask">
    <div className="askq">{q}</div>
    {children}
    {hear && <div className="actions"><Big kind="soft" onClick={hear}>🔊 Hear it</Big></div>}
  </div>
);

/** two stages in the disco: one dancer, or many? */
function Spot({ d, api }: Props<'spot'>) {
  const g = useRounds(d.rounds, api, SAY.spot);
  return (
    <>
      {createPortal(g.r.options.map((o, i) => (
        <motion.button key={g.n + o.id} aria-label={o.id} className={`disco ${g.won ? (o.id === g.r.answer ? 'lit' : 'dim') : ''}`} style={{ left: `${21 + i * 29}%` }} {...wobble(g.hint && o.id === g.r.answer)} onClick={() => g.answer(o.id === g.r.answer)}>
          <i className="beam" /><Pic k={o.art} />
        </motion.button>
      )), api.stage)}
      <Panel q="🪩 Tap the right stage!" hear={g.hear} />
    </>
  );
}

/** pick the food, then who gets it */
function Serve({ d, api }: Props<'serve'>) {
  const [food, setFood] = useState('');
  const g = useRounds(d.rounds, api, SAY.serve);
  useEffect(() => setFood(''), [g.n]);
  const tray = g.r.foods.find((f) => f.name === food);
  const takeFood = (name: string) => {
    if (g.busy || food) return;
    if (name !== g.r.food) { g.answer(false); return; }
    sfx.pop();
    setFood(name);
    api.host(SAY.serveWho);
  };
  return (
    <>
      {createPortal(<>
        {d.kids.map((k, i) => {
          const fed = g.won && k.name === g.r.who;
          return (
            <motion.button key={k.name} aria-label={k.name} className="diner" style={{ left: `${22 + i * 28}%` }} {...wobble((!!food && !g.won && !g.misses) || (g.hint && !!food && k.name === g.r.who))} onClick={() => food && g.answer(k.name === g.r.who)}>
              <Pic k={fed ? g.r.art : k.art} />
            </motion.button>
          );
        })}
        {tray && !g.won && <motion.div className="tray" initial={{ y: 60, scale: 0.4 }} animate={{ y: 0, scale: 1 }}><Pic k={tray.art} /></motion.div>}
      </>, api.stage)}
      <Panel q={food ? '🧒 Who wants it?' : '🍽️ Pick the food!'} hear={g.hear}>
        <div className="acts n3">
          {g.r.foods.map((f) => <motion.button key={g.n + f.name} className={`actb ${food === f.name ? 'gone' : ''}`} aria-label={f.name} whileTap={{ scale: 0.88 }} {...wobble(g.hint && !food && f.name === g.r.food)} onClick={() => takeFood(f.name)}><Pic k={f.art} /></motion.button>)}
        </div>
      </Panel>
    </>
  );
}

/** the ship sails from island to island to the treasure */
function TreasureMap({ d, api }: Props<'map'>) {
  const [taps, setTaps] = useState(-1);
  const live = useLive();
  const g = useRounds(d.rounds, api, SAY.map, { end: async () => { setTaps(0); await api.host(SAY.chest); } });
  const at = taps >= 0 ? d.rounds.length : g.n + (g.won ? 1 : 0);
  const step = 46 / d.rounds.length;
  const knock = async () => {
    if (taps < 0 || taps > 2) return;
    setTaps(taps + 1);
    if (taps < 2) { sfx.clap(); return; }
    sfx.yay();
    await say(pick(PRAISE));
    await wait(1500);
    if (live.current) api.done();
  };
  return (
    <>
      {createPortal(<>
        {d.rounds.map((_, i) => <span key={i} className={`stop8 ${i < at ? 'done' : ''}`} style={{ left: `${26 + (i + 1) * step}%` }}>{i < at ? '⭐' : ''}</span>)}
        {taps < 0 && <motion.div className="ship" animate={{ left: `${24 + at * step}%`, rotate: [-3, 3] }} transition={{ left: { duration: 1.2 }, rotate: { duration: 1, repeat: Infinity, repeatType: 'mirror' } }}><Pic k="prop/ship" /></motion.div>}
        <motion.button key={taps} aria-label="treasure" className={`chest ${taps >= 0 ? 'big' : ''}`} initial={false} animate={taps >= 0 ? { rotate: [-8, 8, -4, 0], scale: [1.15, 1] } : {}} onClick={knock}><Pic k={taps > 2 ? 'prop/chest-open' : 'prop/chest'} /></motion.button>
      </>, api.stage)}
      {taps >= 0 ? <Panel q={taps > 2 ? '🎉 Gold!' : '👆 Tap the treasure box!'} /> : (
        <Panel q="🗺️ Which picture?" hear={g.hear}>
          <div className="acts n3">
            {g.r.options.map((o) => <motion.button key={g.n + o.id} className="actb" aria-label={o.id} whileTap={{ scale: 0.88 }} {...wobble(g.hint && o.id === g.r.answer)} onClick={() => g.answer(o.id === g.r.answer)}><Pic k={o.art} /></motion.button>)}
          </div>
        </Panel>
      )}
    </>
  );
}

/** his own taste: yummy or yucky, there is no wrong answer */
function Taste({ d, api }: Props<'taste'>) {
  const live = useLive();
  const [n, setN] = useState(0);
  const [pickd, setPickd] = useState<'' | 'like' | 'dont'>('');
  const [liked, setLiked] = useState<string[]>([]);
  const [end, setEnd] = useState(false);
  const gate = useRef(true);
  const r = d.rounds[n];
  useEffect(() => {
    (async () => {
      if (!n) await api.host(SAY.taste);
      if (!live.current) return;
      gate.current = false;
      await api.host(d.rounds[n].ask);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  const choose = async (v: 'like' | 'dont') => {
    if (gate.current) return;
    gate.current = true;
    setPickd(v);
    if (v === 'like') { sfx.yay(); setLiked((l) => [...l, r.art]); } else sfx.whoosh();
    await api.kid(v === 'like' ? r.like : r.dont, v === 'like');
    await wait(1800); // time to say it too
    if (!live.current) return;
    if (n + 1 < d.rounds.length) { setPickd(''); setN(n + 1); return; }
    setEnd(true);
    await api.host(SAY.tasteEnd);
    await wait(1200);
    if (live.current) api.done();
  };
  return (
    <>
      {createPortal(end ? (
        <div className="plate">{(liked.length ? liked : ['food/water']).map((a, i) => liked.length ? <motion.span key={a} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.2 }}><Pic k={a} /></motion.span> : <b key={a}>🍽️</b>)}</div>
      ) : (
        <motion.div key={n} className="dish" initial={{ y: -120, opacity: 0 }} animate={pickd === 'like' ? { y: 0, opacity: 1, scale: [1, 1.3, 1.15] } : pickd ? { x: 180, y: -60, rotate: 200, opacity: 0 } : { y: 0, opacity: 1 }} transition={{ duration: 0.6 }}>
          <Pic k={r.art} />{pickd === 'like' && <b className="heart">❤️</b>}
        </motion.div>
      ), api.stage)}
      {end ? <Panel q="😋 Yum, yum!" /> : (
        <Panel q={pickd ? '🗣️ Say it too!' : '🤔 Do you like it?'}>
          <div className="tf">
            <motion.button className={`tfb t ${pickd === 'dont' ? 'faint' : ''}`} aria-label="I like it" whileTap={{ scale: 0.94 }} onClick={() => choose('like')}><span>😋</span>I like it!</motion.button>
            <motion.button className={`tfb s ${pickd === 'like' ? 'faint' : ''}`} aria-label="I don't like it" whileTap={{ scale: 0.94 }} onClick={() => choose('dont')}><span>🤢</span>I don’t!</motion.button>
          </div>
        </Panel>
      )}
    </>
  );
}

/** food goes into his or her lunch box */
function Lunch({ d, api }: Props<'lunch'>) {
  const [packed, setPacked] = useState<string[]>([]);
  const live = useLive();
  const g = useRounds(d.rounds, api, SAY.lunch, { say: (r) => r.ask, end: async () => { await api.host(SAY.lunchEnd); await wait(600); if (live.current) api.done(); } });
  const give = (who: string) => { if (g.busy) return; if (who === g.r.who) setPacked((p) => [...p, g.r.food]); g.answer(who === g.r.who); };
  const artOf = (f: string) => d.rounds.find((r) => r.food === f)!.art;
  return (
    <>
      {createPortal(d.kids.map((k, i) => (
        <motion.button key={k.name} aria-label={k.name} className="lunchkid" style={{ left: `${23 + i * 27}%` }} {...wobble(g.hint && k.name === g.r.who)} onClick={() => give(k.name)}>
          <span className="think">{k.foods.map((f) => <span key={f} className={packed.includes(f) ? 'had' : ''}><Pic k={artOf(f)} /></span>)}</span>
          <Pic k={k.art} />
          <span className="lbox"><Pic k={i ? 'prop/lunch-purple' : 'prop/lunch-green'} />{packed.filter((f) => k.foods.includes(f)).map((f, q) => <motion.i key={f} style={{ left: `${14 + q * 24}%` }} initial={{ y: 70, scale: 2 }} animate={{ y: 0, scale: 1 }}><Pic k={artOf(f)} /></motion.i>)}</span>
        </motion.button>
      )), api.stage)}
      <Panel q="🍱 Whose lunch box?" hear={g.hear}>
        <motion.div key={g.n} className={`serving ${g.won ? 'faint' : ''}`} initial={{ x: 220 }} animate={{ x: 0 }}><Pic k={g.r.art} /></motion.div>
      </Panel>
    </>
  );
}

/** the child really does it while the ring runs, then says if he can */
function DoIt({ d, api }: Props<'doit'>) {
  const live = useLive();
  const [n, setN] = useState(0);
  const [phase, setPhase] = useState<'ask' | 'go' | 'say' | 'end'>('ask');
  const r = d.rounds[n];
  useEffect(() => {
    (async () => {
      await api.host(d.rounds[n].ask);
      if (!live.current) return;
      setPhase('go');
      sfx.whoosh();
      await api.host(SAY.ready);
      for (let i = 0; i < 10 && live.current; i++) { sfx.clap(); await wait(480); }
      if (live.current) setPhase('say');
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  const tell = async (can: boolean) => {
    if (phase !== 'say') return;
    setPhase('ask');
    sfx.yay();
    await api.kid(can ? r.can : r.cant, can);
    await wait(1800);
    if (!live.current) return;
    if (n + 1 < d.rounds.length) { setN(n + 1); return; }
    setPhase('end');
    sfx.yay();
    await api.host(SAY.medal);
    await wait(1200);
    if (live.current) api.done();
  };
  return (
    <>
      {createPortal(
        <motion.div key={phase === 'end' ? 'end' : n} className={`move8 ${phase}`} initial={{ scale: 0 }} animate={{ scale: 1, y: phase === 'go' ? [0, -10] : 0 }} transition={phase === 'go' ? { y: { duration: 0.24, repeat: Infinity, repeatType: 'mirror' } } : {}}>
          {phase === 'go' && <svg viewBox="0 0 100 100"><motion.circle cx="50" cy="50" r="46" initial={{ pathLength: 1 }} animate={{ pathLength: 0 }} transition={{ duration: 6.2, ease: 'linear' }} /></svg>}
          <Pic k={phase === 'end' ? 'prop/medal' : r.art} />
        </motion.div>, api.stage)}
      {phase === 'say' ? (
        <Panel q="💪 Can you do it?">
          <div className="tf">
            <motion.button className="tfb t" whileTap={{ scale: 0.94 }} onClick={() => tell(true)}><span>✅</span>I can!</motion.button>
            <motion.button className="tfb s" whileTap={{ scale: 0.94 }} onClick={() => tell(false)}><span>❌</span>I can’t!</motion.button>
          </div>
        </Panel>
      ) : <Panel q={phase === 'go' ? '🏃 Do it! Go, go, go!' : phase === 'end' ? '🏅 Superhero!' : '👂 Listen!'} />}
    </>
  );
}

/** pairs of cards face down; each one says its sentence when it turns */
function Memory({ d, api }: Props<'memory'>) {
  const live = useLive();
  const [b, setB] = useState(0);
  const cards = d.boards[b];
  // two of every picture, mixed up
  const deck = useMemo(() => shuffle([...cards, ...cards].map((c, i) => ({ ...c, key: `${b}-${i}` }))), [b, cards]);
  const [up, setUp] = useState<number[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const [end, setEnd] = useState(false);
  const gate = useRef(true);
  useEffect(() => {
    (async () => { if (!b) await api.host(SAY.memory); gate.current = false; })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [b]);
  const turn = async (i: number) => {
    const c = deck[i];
    if (gate.current || up.includes(i) || found.includes(c.card)) return;
    gate.current = true;
    sfx.pop();
    const now = [...up, i];
    setUp(now);
    // the second card may be turned while the first one is still talking
    if (now.length < 2) { api.kid(c.s); await wait(350); gate.current = false; return; }
    await api.kid(c.s);
    if (!live.current) return;
    if (deck[now[0]].card !== c.card) {
      await wait(500);
      if (!live.current) return;
      sfx.whoosh();
      setUp([]);
      gate.current = false;
      return;
    }
    sfx.yay();
    api.record(c.card, true);
    const all = [...found, c.card];
    setFound(all);
    setUp([]);
    await say(pick(PRAISE));
    if (!live.current) return;
    if (all.length < cards.length) { gate.current = false; return; }
    if (b + 1 < d.boards.length) { await wait(700); setFound([]); setB(b + 1); return; }
    setEnd(true);
    await api.host(SAY.memoryEnd);
    await wait(900);
    if (live.current) api.done();
  };
  const last = found[found.length - 1];
  const show = up.length ? deck[up[up.length - 1]].art : cards.find((c) => c.card === last)?.art;
  return (
    <>
      {createPortal(<div className="camp8"><Pic k={show ?? 'prop/campfire'} /></div>, api.stage)}
      <Panel q={end ? '🎉 All of them!' : '🃏 Find two the same!'}>
        <div className={`memo m${deck.length}`}>
          {deck.map((c, i) => {
            const open = up.includes(i) || found.includes(c.card);
            return (
              <motion.button key={c.key} aria-label={`card ${i + 1}`} className={`mcard ${open ? 'open' : ''} ${found.includes(c.card) ? 'had' : ''}`} animate={{ rotateY: open ? 0 : 180 }} transition={{ duration: 0.3 }} onClick={() => turn(i)}>
                {open ? <Pic k={c.art} /> : <b>🌙</b>}
              </motion.button>
            );
          })}
        </div>
      </Panel>
    </>
  );
}

/** furniture with its spots: glowing while the child may tap them; a thing sits where it was put or found */
function Room({ room, label, sits, onSpot, hot, hint }: { room: Furniture[]; label: string; sits: (art: string, p: Prep) => string | undefined; onSpot: (art: string, p: Prep) => void; hot: boolean; hint?: (art: string, p: Prep) => boolean }) {
  return (
    <>
      {room.map((f, i) => {
        const one = room.length === 1;
        const { w, x } = layout(f.preps[0], f.art);
        return (
          <div key={f.art} className="furn" style={one ? { left: '33%', width: '35%' } : { left: `${21 + i * 28}%`, width: '27%' }}>
            <span className="base" style={{ left: `${x}%`, width: `${w}%` }}><Pic k={f.art} /></span>
            {f.preps.map((p) => {
              const s = layout(p, f.art).spot;
              const there = sits(f.art, p);
              return there ? (
                <motion.span key={p} className="sits" style={spotStyle(s)} initial={{ y: -60 }} animate={{ y: 0 }}><Pic k={there} /></motion.span>
              ) : (
                <motion.button key={p} data-spot={`${f.art}|${p}`} aria-label={`${p} the ${f.art.split('/')[1]}`} className={`spot8 ${hot ? 'hot' : ''}`} style={{ left: `${s.x - s.s * 0.36}%`, bottom: `${s.b + s.s * (s.clip ? 0.3 : 0.12)}%`, width: `${s.s * 0.72}%` }} {...wobble(!!hint?.(f.art, p))} onClick={() => onSpot(f.art, p)}>{label}</motion.button>
              );
            })}
          </div>
        );
      })}
    </>
  );
}

/** hear "Put the cat under the bed!", then drag it there, or just tap the place */
function Put({ d, api }: Props<'put'>) {
  const g = useRounds(d.rounds, api, '', { say: (r) => r.say });
  const go = (art: string, p: Prep) => g.answer(art === g.r.place && p === g.r.prep);
  const drop = (e: MouseEvent | TouchEvent | PointerEvent) => {
    const at = 'changedTouches' in e ? e.changedTouches[0] : e;
    const hit = document.elementsFromPoint(at.clientX, at.clientY).map((el) => el.closest<HTMLElement>('[data-spot]')).find(Boolean);
    if (!hit) return;
    const [art, p] = hit.dataset.spot!.split('|');
    go(art, p as Prep);
  };
  return (
    <>
      {createPortal(<Room key={g.n} room={g.r.room} label="" hot={!g.busy} sits={(a, p) => (g.won && a === g.r.place && p === g.r.prep ? g.r.thing : undefined)} onSpot={go} hint={(a, p) => g.hint && a === g.r.place && p === g.r.prep} />, api.stage)}
      <Panel q="👆 Put it there!" hear={g.hear}>
        <motion.div key={g.n} className={`serving drag8 ${g.won ? 'gone8' : ''}`} drag dragSnapToOrigin dragElastic={1} whileDrag={{ scale: 1.1, zIndex: 30 }} onDragEnd={(e) => drop(e as PointerEvent)} initial={{ scale: 0 }} animate={{ scale: 1 }}><Pic k={g.r.thing} /></motion.div>
      </Panel>
    </>
  );
}

/** the dark forest: slide a finger to move the light, tap the right one */
function Torch({ d, api }: Props<'torch'>) {
  const g = useRounds(d.rounds, api, SAY.torch);
  const [at, setAt] = useState({ x: 50, y: 45 });
  const from = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const light = (e: React.PointerEvent) => {
    const b = e.currentTarget.getBoundingClientRect();
    setAt({ x: ((e.clientX - b.left) / b.width) * 100, y: ((e.clientY - b.top) / b.height) * 100 });
  };
  const choose = (x: number, y: number) => {
    const hit = document.elementsFromPoint(x, y).map((el) => el.closest<HTMLElement>('[data-hid]')).find(Boolean);
    if (hit) g.answer(hit.dataset.hid === g.r.answer);
  };
  return (
    <>
      {createPortal(<>
        {g.r.options.map((o, i) => (
          <motion.button key={g.n + o.id} data-hid={o.id} aria-label={o.id} className="hid8" style={{ left: `${[3, 37, 71][i]}%`, bottom: `${[4, 14, 4][i]}%` }} {...wobble((g.hint || g.won) && o.id === g.r.answer)} onClick={() => g.answer(o.id === g.r.answer)}><Pic k={o.art} /></motion.button>
        ))}
        <div
          className={`dark8 ${g.won ? 'day' : ''}`}
          style={{ background: `radial-gradient(circle 21cqw at ${at.x}% ${at.y}%, rgba(255, 240, 170, .16) 0 70%, rgba(6, 9, 38, .95) 100%)` }}
          onPointerDown={(e) => { try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* fine without it */ } from.current = { x: e.clientX, y: e.clientY, moved: false }; light(e); }}
          onPointerMove={(e) => { if (!from.current) return; if (Math.hypot(e.clientX - from.current.x, e.clientY - from.current.y) > 12) from.current.moved = true; light(e); }}
          onPointerUp={(e) => { const f = from.current; from.current = null; if (f && !f.moved) choose(e.clientX, e.clientY); }}
          onPointerCancel={() => { from.current = null; }}
        />
      </>, api.stage)}
      <Panel q="🔦 Slide the light, then tap!" hear={g.hear} />
    </>
  );
}

/** the child is the detective: tap a lost thing to ask for it, hear where it is, look there */
function Detect({ d, api }: Props<'detect'>) {
  const live = useLive();
  const [want, setWant] = useState('');
  const [found, setFound] = useState<string[]>([]);
  const [misses, setMisses] = useState(0);
  const [busy, setBusyState] = useState(true);
  const gate = useRef(true);
  const lock = (b: boolean) => { gate.current = b; setBusyState(b); };
  useEffect(() => {
    (async () => { await api.host(SAY.detect); if (live.current) lock(false); })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const now = d.hidden.find((h) => h.name === want);
  const ask = async (h: (typeof d.hidden)[number]) => {
    if (gate.current || want) return;
    lock(true);
    sfx.pop();
    setWant(h.name);
    setMisses(0);
    await api.kid(h.q);
    await wait(700); // time to ask it too
    if (!live.current) return;
    lock(false);
    await api.host(h.s);
  };
  const look = async (art: string, p: Prep) => {
    if (gate.current || !now) return;
    lock(true);
    if (art !== now.place || p !== now.prep) {
      setMisses((m) => m + 1);
      sfx.oops();
      await api.host(MUM.oops);
      if (!live.current) return;
      lock(false);
      await api.host(now.s);
      return;
    }
    sfx.yay();
    api.record(now.card, !misses);
    const all = [...found, now.name];
    setFound(all);
    await say(pick(PRAISE));
    if (!live.current) return;
    await api.kid(now.s, true);
    await wait(400);
    if (!live.current) return;
    if (all.length === d.hidden.length) { await api.host(SAY.detectEnd); await wait(800); if (live.current) api.done(); return; }
    setWant('');
    lock(false);
    await api.host(SAY.detectMore);
  };
  return (
    <>
      {createPortal(<Room room={d.room} label="?" hot={!!want && !busy} sits={(a, p) => d.hidden.find((h) => h.place === a && h.prep === p && found.includes(h.name))?.art} onSpot={look} hint={(a, p) => misses > 1 && a === now?.place && p === now.prep} />, api.stage)}
      <Panel q={want ? '🔎 Look there!' : '🕵️ Tap and ask: where is it?'} hear={want ? () => { if (!gate.current && now) api.host(now.s); } : undefined}>
        <div className="acts n4">
          {d.hidden.map((h) => <motion.button key={h.name} className={`actb ${found.includes(h.name) ? 'gone' : want && want !== h.name ? 'faint' : ''}`} aria-label={`ask for the ${h.name}`} whileTap={{ scale: 0.88 }} {...wobble(!want && !busy)} onClick={() => ask(h)}><Pic k={h.art} /></motion.button>)}
        </div>
      </Panel>
    </>
  );
}

/** the sentence has a hole; the right little word is fuel, and at the end the rocket flies */
function Blank({ d, api }: Props<'blank'>) {
  const live = useLive();
  const [fly, setFly] = useState<'' | 'ready' | 'up'>('');
  const g = useRounds(d.rounds, api, SAY.blank, { say: (r) => r.said, end: async () => { await api.host(SAY.count); setFly('ready'); } });
  const fuel = fly ? d.rounds.length : g.n + (g.won ? 1 : 0);
  const choose = async (p: Prep) => {
    if (g.busy) return;
    if (p !== g.r.prep) { g.answer(false); return; }
    g.answer(true);
  };
  const launch = async () => {
    if (fly !== 'ready') return;
    setFly('up');
    sfx.whoosh();
    await api.host(SAY.fly);
    await wait(1500);
    if (live.current) api.done();
  };
  return (
    <>
      {createPortal(<>
        {!fly && <div className="clue8"><Pic k={g.r.art} /></div>}
        <motion.button aria-label="rocket" className={`rocket8 ${fly ? 'big' : ''}`} animate={fly === 'up' ? { y: '-420%' } : fly ? { y: 0, rotate: [-3, 3] } : { y: 0, rotate: 0 }} transition={fly === 'up' ? { duration: 2.4, ease: 'easeIn' } : fly ? { duration: 0.12, repeat: Infinity, repeatType: 'mirror' } : {}} onClick={launch}><Pic k="sticker/rocket" />{fly && <b>🔥</b>}</motion.button>
        {!fly && <div className="fuel8">{d.rounds.map((_, i) => <i key={i} className={i < fuel ? 'on' : ''}>{i < fuel ? '⭐' : ''}</i>)}</div>}
      </>, api.stage)}
      {fly ? <Panel q={fly === 'up' ? '🌟 Up, up, up!' : '🚀 Tap the rocket!'} /> : (
        <Panel q="⛽ Which word is missing?" hear={g.hear}>
          <div className="words">
            {g.r.s.words.map((w, i) => w.r === 'where' && !g.won ? <span key={i} className="word hole s">❔</span> : <WordCard key={i} w={w} size="s" last={i === g.r.s.words.length - 1} end={g.r.s.end} />)}
          </div>
          <div className="acts n3">
            {g.r.preps.map((p) => <motion.button key={g.n + p} className="actb wordy" aria-label={p} whileTap={{ scale: 0.88 }} {...wobble(g.hint && p === g.r.prep)} onClick={() => choose(p)}><Pic k={PREP_ART[p]} /><span>{p}</span></motion.button>)}
          </div>
        </Panel>
      )}
    </>
  );
}

export function ExtraGame({ game, api }: { game: GameData; api: GameApi }) {
  switch (game.g) {
    case 'spot': return <Spot d={game} api={api} />;
    case 'serve': return <Serve d={game} api={api} />;
    case 'map': return <TreasureMap d={game} api={api} />;
    case 'taste': return <Taste d={game} api={api} />;
    case 'lunch': return <Lunch d={game} api={api} />;
    case 'doit': return <DoIt d={game} api={api} />;
    case 'memory': return <Memory d={game} api={api} />;
    case 'put': return <Put d={game} api={api} />;
    case 'torch': return <Torch d={game} api={api} />;
    case 'detect': return <Detect d={game} api={api} />;
    case 'blank': return <Blank d={game} api={api} />;
  }
}
