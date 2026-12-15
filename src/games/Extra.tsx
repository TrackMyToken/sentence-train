import { motion } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { say, sfx } from '../engine/audio';
import { MUM } from '../content/practice';
import { SAY } from '../content/games';
import { PRAISE } from '../content/lines';
import type { GameData, Sentence } from '../content/types';
import { Big, Pic, pick, wait } from '../ui/kit';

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
    (async () => { await api.host(intro); if (!live.current) return; lock(false); await ask(0); })();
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

export function ExtraGame({ game, api }: { game: GameData; api: GameApi }) {
  switch (game.g) {
    case 'spot': return <Spot d={game} api={api} />;
    case 'serve': return <Serve d={game} api={api} />;
    case 'map': return <TreasureMap d={game} api={api} />;
    case 'taste': return <Taste d={game} api={api} />;
    case 'lunch': return <Lunch d={game} api={api} />;
    case 'doit': return <DoIt d={game} api={api} />;
  }
}
