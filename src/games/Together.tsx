import { animate, motion, useMotionValue, useTransform } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { text } from '../content/build';
import { NUM } from '../content/games';
import { PRAISE } from '../content/lines';
import { MUM } from '../content/practice';
import { HELLO, LSAY, MONSTERS, TSAY, callName } from '../content/together';
import type { Call, GameData, Stop } from '../content/types';
import { playVoice, say, sfx } from '../engine/audio';
import { clock } from '../engine/hold';
import { useIdle, useStuck } from '../engine/idle';
import { Big, Confetti, Pic, pick, shuffle, wait } from '../ui/kit';
import { ExplainGame } from './Explain';
import { Panel, SayIt, hop, nudge, useBand, useIdeas, useLive, useRounds, useScript, wobble, type GameApi, type Go, type Props } from './rounds';
import { EarView, Mic, useQuick } from './Talk';

/* The games of Days 41 to 50. Their words and rounds come from src/content/together.ts. */

/** rub, rub, rub: it glows, it shakes, and puff! */
function Lamp({ onPuff }: { onPuff: () => void }) {
  const idle = useIdle() > 0;
  const [heat, setHeat] = useState(0);
  const last = useRef<[number, number] | null>(null);
  const sum = useRef(0);
  const done = useRef(false);
  const warm = (by: number) => {
    if (done.current) return;
    const before = Math.floor(sum.current * 5);
    sum.current += by;
    if (Math.floor(sum.current * 5) > before) sfx.tick();
    setHeat(Math.min(1, sum.current));
    if (sum.current >= 1) { done.current = true; onPuff(); }
  };
  const rub = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && !e.buttons) return;
    const p: [number, number] = [e.clientX, e.clientY];
    if (last.current) warm(Math.hypot(p[0] - last.current[0], p[1] - last.current[1]) / 900);
    last.current = p;
  };
  return (
    <motion.button className={`lamp8 ${idle ? 'now9' : ''}`} aria-label="lamp" animate={{ rotate: heat > 0 ? [-3 - heat * 6, 3 + heat * 6] : [-2, 2] }} transition={{ duration: 0.5 - heat * 0.35, repeat: Infinity, repeatType: 'mirror' }}
      onPointerDown={() => { last.current = null; }} onPointerMove={rub} onClick={() => warm(0.22)}>
      <i style={{ opacity: 0.25 + heat * 0.75, scale: `${0.7 + heat * 0.6}` }} /><Pic k="sticker/lamp" />
      {[0, 1, 2, 3, 4].map((i) => <b key={i} style={{ opacity: heat > i / 5 ? 1 : 0, left: `${12 + i * 18}%`, top: `${[14, 2, -8, 4, 16][i]}%` }}>✨</b>)}
    </motion.button>
  );
}

/** he is the genie; then he is the one with the wishes; and at the end somebody asks the genie */
function Wish({ d, api }: Props<'wish'>) {
  const s = useScript();
  const band = useBand();
  const [n, setN] = useState(0);
  const [phase, setPhase] = useState<'rub' | 'give' | 'own' | 'say' | 'true' | 'ask' | 'dance'>('rub');
  const [misses, setMisses] = useState(0);
  const stuck = useStuck(misses);
  const [got, setGot] = useState('');
  const [mine, setMine] = useState<Stop | null>(null);
  const [had, setHad] = useState<string[]>([]);
  const r = d.rounds[n];
  const speak = () => say(text(r.s), { voice: r.voice });
  useEffect(() => { s.run((go) => go(api.host(TSAY.wish))); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const puff = () => s.run(async (go) => { sfx.magic(); setPhase('give'); setMisses(0); setGot(''); await go(wait(800)); await go(speak()); if (!n) await go(api.host(TSAY.wishGive)); });
  const give = (id: string) => {
    if (!s.free()) return;
    s.run(async (go) => {
      if (id !== r.answer) { setMisses((m) => m + 1); sfx.oops(); await go(api.host(MUM.oops)); await go(speak()); return; }
      sfx.magic();
      setGot(r.options.find((o) => o.id === id)!.art);
      api.record(r.card, !misses);
      await go(wait(600));
      await go(say(TSAY.thanks, { voice: r.voice }));
      await go(band(1300));
      if (n + 1 < d.rounds.length) { setN(n + 1); setPhase('rub'); await go(api.host(TSAY.wishRub)); return; }
      setPhase('own');
      await go(api.host(TSAY.wishOwn));
    });
  };
  const choose = (x: Stop) => {
    if (!s.free()) return;
    s.run(async (go) => { sfx.pop(); setMine(x); setPhase('say'); await go(api.host(TSAY.wishSay)); });
  };
  const said = () => s.run(async (go) => {
    if (!mine) return;
    api.record(mine.card, true);
    await go(api.host(TSAY.abra));
    sfx.magic();
    setPhase('true');
    await go(band(2600));
    const all = [...had, mine.card];
    setHad(all);
    if (all.length < 2) { setPhase('own'); await go(api.host(TSAY.wishMore)); return; }
    setPhase('ask');
    await go(api.host(TSAY.wishMe));
  });
  const asked = () => s.run(async (go) => { setPhase('dance'); await go(api.host(TSAY.wishEnd)); sfx.yay(); await go(band(3200)); api.done(); });
  return (
    <>
      {createPortal(<>
        {(phase === 'give') && <motion.div key={n} className="sick9" initial={{ scale: 0, rotate: -40 }} animate={got ? { scale: 1, rotate: 0, y: [0, -14] } : { scale: 1, rotate: 0, y: 0 }} transition={got ? { y: { duration: 0.3, repeat: Infinity, repeatType: 'mirror' } } : { type: 'spring', stiffness: 160, damping: 12 }}>
          <Pic k={`${r.who}-${got ? 'cheer' : 'talk'}`} />{got && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}><Pic k={got} /></motion.span>}
        </motion.div>}
        {(phase === 'say' || phase === 'true') && mine && <motion.div key={phase} className="dream8" initial={{ scale: 0 }} animate={phase === 'true' ? { scale: 1, y: [0, -10], rotate: [-4, 4] } : { scale: 0.8 }} transition={phase === 'true' ? { duration: 0.35, repeat: Infinity, repeatType: 'mirror' } : {}}>
          <Pic k={phase === 'true' ? mine.art : `want:${mine.art}`} /></motion.div>}
        {phase === 'dance' && <motion.div className="dream8" {...hop}><Pic k="people/jojo-cheer" /></motion.div>}
        {(phase === 'true' || phase === 'dance') && <Confetti />}
      </>, api.stage)}
      {phase === 'rub' && <Panel q="🪔 Rub the lamp!"><Lamp key={n} onPuff={puff} /></Panel>}
      {phase === 'give' && <Panel q="✨ What helps? You are the genie!" again={() => { if (s.free()) s.run(async (go) => { await go(speak()); await go(api.host(TSAY.wishGive)); }); }} hear={() => { if (s.free()) s.run((go) => go(speak())); }}>
        <div className="acts n3">{r.options.map((o) => <motion.button key={n + o.id} aria-label={o.id} className={`actb ${got && o.id !== r.answer ? 'gone' : ''}`} {...nudge} {...wobble(stuck && !got && o.id === r.answer)} onClick={() => give(o.id)}><Pic k={o.art} /></motion.button>)}</div>
      </Panel>}
      {phase === 'own' && <Panel q="💭 What do you want to do?" hear={() => { if (s.free()) s.run((go) => go(api.host(TSAY.wishAsk))); }} free>
        <div className="acts n3">{d.own.filter((x) => !had.includes(x.card)).map((x) => <motion.button key={x.card} aria-label={x.name} className="actb" {...nudge} onClick={() => choose(x)}><Pic k={x.art} /></motion.button>)}</div>
      </Panel>}
      {phase === 'say' && mine && <Panel q="🎤 Say your wish!">
        <SayIt key={had.length} s={s} replay={false} onSaid={said} help={(go) => go(api.kid(mine.s))} />
      </Panel>}
      {phase === 'ask' && <Panel q="🎤 Ask Jojo!">
        <SayIt key="ask" s={s} replay={false} onSaid={asked} help={(go) => go(api.kid(TSAY.wishAsk))} />
      </Panel>}
      {(phase === 'true' || phase === 'dance') && <Panel q={phase === 'true' ? '🌟 Your wish comes true!' : '💃 Dance with us!'} />}
    </>
  );
}

/** Gogo has an idea: throw him what they need. Then he needs ideas, and every one makes him happier */
function Ideas({ d, api }: Props<'ideas'>) {
  const s = useScript();
  const band = useBand();
  const [n, setN] = useState(0);
  const [misses, setMisses] = useState(0);
  const stuck = useStuck(misses);
  const [thrown, setThrown] = useState('');
  const [now, setNow] = useState('');
  const [fun, setFun] = useState(0);
  const [own, setOwn] = useState(false);
  const [mine, setMine] = useState<Stop | null>(null);
  const [had, setHad] = useState<string[]>([]);
  const r = d.rounds[n], most = d.rounds.length + 3;
  useEffect(() => { s.run(async (go) => { await go(api.host(TSAY.ideas)); await go(api.host(r.s)); }); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const play = async (go: Go, art: string) => { setNow(art); setFun((f) => f + 1); await go(band(2000)); setNow(''); };
  const toss = (id: string) => {
    if (!s.free()) return;
    s.run(async (go) => {
      sfx.whoosh();
      setThrown(id);
      await go(wait(420));
      setThrown('');
      if (id !== r.answer) { setMisses((m) => m + 1); sfx.oops(); await go(api.host(MUM.oops)); await go(api.host(r.s)); return; }
      sfx.yay();
      api.record(r.card, !misses);
      setMisses(0);
      await go(api.kid(r.s, true));
      await play(go, `lets:${r.doing}`);
      if (n + 1 < d.rounds.length) { setN(n + 1); await go(api.host(d.rounds[n + 1].s)); return; }
      setOwn(true);
      await go(api.host(TSAY.ideasNow));
    });
  };
  const choose = (x: Stop) => { if (!s.free()) return; sfx.ding(); setMine(x); s.run((go) => go(wait(250))); };
  const said = () => s.run(async (go) => {
    if (!mine) return;
    api.record(mine.card, true);
    const all = [...had, mine.card];
    setHad(all);
    await go(api.host(TSAY.ideasYes[had.length % TSAY.ideasYes.length]));
    await play(go, `lets:${mine.art}`);
    setMine(null);
    if (all.length < 3) { await go(api.host(TSAY.ideasMore)); return; }
    sfx.yay();
    setNow('people/gogo-cheer');
    await go(api.host(TSAY.ideasEnd));
    await go(wait(900));
    api.done();
  });
  return (
    <>
      {createPortal(<>
        <div className="fun8"><i style={{ height: `${(fun / most) * 100}%` }} /><b>{['😐', '🙂', '😃', '🤩'][Math.min(3, Math.floor((fun / most) * 4))]}</b></div>
        {thrown && <motion.div className="toss8" initial={{ left: '45%', bottom: '-30%', scale: 1.5 }} animate={{ left: '74%', bottom: '38%', scale: 0.7, rotate: 360 }} transition={{ duration: 0.42 }}><Pic k={(r.options.find((o) => o.id === thrown) ?? r.options[0]).art} /></motion.div>}
        {now && <motion.div key={now} className="dream8" initial={{ scale: 0 }} animate={{ scale: 1, y: [0, -12] }} transition={{ y: { duration: 0.28, repeat: Infinity, repeatType: 'mirror' } }}><Pic k={now} /></motion.div>}
        {own && fun >= most && <Confetti />}
      </>, api.stage)}
      {!own ? <Panel q="🤾 Throw it up to Gogo!" hear={() => { if (s.free()) s.run((go) => go(api.host(r.s))); }}>
        <div className="acts n3">{r.options.map((o) => <motion.button key={n + o.id} aria-label={o.id} className={`actb toss ${thrown === o.id ? 'gone' : ''}`} drag dragSnapToOrigin whileDrag={{ scale: 1.15, zIndex: 9 }} {...wobble(stuck && o.id === r.answer)} onDragEnd={(_, i) => { if (i.offset.y < -45 || i.velocity.y < -350) toss(o.id); }} onTap={() => toss(o.id)}><Pic k={o.art} /></motion.button>)}</div>
      </Panel> : mine ? <Panel q="🎤 Say your idea!">
        <div className="bulb8 on"><Pic k={mine.art} /></div>
        <SayIt key={mine.card} s={s} replay={false} onSaid={said} help={(go) => go(api.kid(mine.s))} />
      </Panel> : <Panel q="💡 Pick an idea!" free>
        <div className="bulbs8">{d.own.filter((x) => !had.includes(x.card)).slice(0, 3).map((x) => <motion.button key={x.card} aria-label={x.name} className="bulb8" {...nudge} onClick={() => choose(x)}><Pic k={x.art} /></motion.button>)}</div>
      </Panel>}
    </>
  );
}

/** three doors: he knocks and asks, and somebody opens. Then the monsters have questions */
function Hotel({ d, api }: Props<'hotel'>) {
  const s = useScript();
  const ear = useQuick();
  const [n, setN] = useState(0);
  const [open, setOpen] = useState(-1);
  const stuck = useStuck();
  const [shake, setShake] = useState(-1);
  const [no, setNo] = useState<number[]>([]);
  const [asks, setAsks] = useState(false);
  const [yes, setYes] = useState<boolean | null>(null);
  const [line, setLine] = useState('');
  const r = d.rounds[Math.min(n, d.rounds.length - 1)], a = d.asks[Math.min(n, d.asks.length - 1)];
  const tell = async (go: Go, who: string, t: string) => { setLine(t); await go(say(t, { voice: MONSTERS[who] })); setLine(''); };
  const begin = (k: number, asking: boolean) => s.run(async (go) => {
    setN(k); setAsks(asking); setNo([]); setYes(null);
    if (!asking) {
      await go(api.host(k ? TSAY.hotelNext : TSAY.hotel));
      await go(api.kid(d.rounds[k].q));
      return;
    }
    if (!k) await go(api.host(TSAY.hotelAsk));
    const at = k % 3;
    sfx.drum(); setShake(at); await go(wait(500)); setShake(-1);
    setOpen(at);
    await go(wait(400));
    await tell(go, d.asks[k].who, text(d.asks[k].q));
  });
  useEffect(() => { begin(0, false); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const knock = (i: number) => {
    if (!s.free() || asks || no.includes(i)) return;
    s.run(async (go) => {
      setShake(i);
      for (let k = 0; k < 3; k++) { sfx.drum(); await go(wait(190)); }
      setShake(-1);
      await go(ear.hear(() => api.kid(r.q)));
      const x = r.doors[i];
      sfx.whoosh();
      setOpen(i);
      await go(wait(450));
      if (!x.yes) {
        await tell(go, x.who, TSAY.noIDont);
        await go(wait(250));
        setOpen(-1); setNo((l) => [...l, i]);
        return;
      }
      sfx.yay();
      await tell(go, x.who, TSAY.yesIDo);
      api.record(r.card, true);
      await go(api.host(TSAY.hotelFound));
      await go(wait(500));
      setOpen(-1);
      await go(wait(400));
      if (n + 1 < d.rounds.length) begin(n + 1, false); else begin(0, true);
    });
  };
  const answer = (y: boolean) => {
    if (!s.free() || !asks) return;
    s.run(async (go) => {
      sfx.pop();
      setYes(y);
      await go(ear.hear(() => api.kid(y ? TSAY.yesIDo : TSAY.noIDont)));
      api.record(a.card, true);
      await tell(go, a.who, y ? TSAY.meToo : TSAY.okay);
      setOpen(-1);
      await go(wait(400));
      if (n + 1 < d.asks.length) { begin(n + 1, true); return; }
      sfx.yay();
      await go(api.host(TSAY.hotelEnd));
      api.done();
    });
  };
  const who = (i: number) => (asks ? a.who : r.doors[i].who);
  return (
    <>
      {createPortal(<>
        {[0, 1, 2].map((i) => (
          <motion.button key={i} aria-label={`door ${i + 1}`} data-hint={stuck && !asks && open < 0 && !no.includes(i) ? '' : undefined} className={`door8 ${open === i ? 'open' : ''}`} style={{ left: `${23 + i * 18.5}%` }} animate={shake === i || (stuck && !asks && open < 0 && !no.includes(i)) ? { rotate: [-2, 2] } : { rotate: 0 }} transition={shake === i || (stuck && !asks && open < 0 && !no.includes(i)) ? { duration: shake === i ? 0.09 : 0.35, repeat: Infinity, repeatType: 'mirror' } : {}} onClick={() => knock(i)}>
            <i>{open === i && <motion.span initial={{ y: 40 }} animate={{ y: [0, -5] }} transition={{ duration: 0.4, repeat: Infinity, repeatType: 'mirror' }}><Pic k={who(i)} /></motion.span>}</i>
            <u>{no.includes(i) ? '❌' : i + 1}</u>
          </motion.button>
        ))}
        {line && <div className="said9">{line}</div>}
      </>, api.stage)}
      {!asks ? (
        <Panel q={ear.ear ? '🎤 Ask!' : '🚪 Knock on a door!'} again={() => { if (s.free()) s.run(async (go) => { await go(api.host(TSAY.hotel)); await go(api.kid(r.q)); }); }} hear={() => { if (s.free()) s.run((go) => go(api.kid(r.q))); }}>
          <div className="quiz8"><Pic k={r.pic} /><b>❓</b></div>
          {ear.ear && <EarView ear={ear.ear} level={ear.level} />}
        </Panel>
      ) : (
        <Panel q="💬 Yes or no?" hear={() => { if (s.free()) s.run((go) => tell(go, a.who, text(a.q))); }} free>
          <div className="quiz8"><Pic k={a.pic} /><b>❓</b></div>
          {ear.ear ? <EarView ear={ear.ear} level={ear.level} /> : <div className="acts n2">
            {[true, false].map((y) => <motion.button key={String(y)} aria-label={y ? 'yes' : 'no'} className={`actb yes9 ${yes === y ? 'on8' : ''}`} {...nudge} onClick={() => answer(y)}>{y ? '👍' : '👎'}</motion.button>)}
          </div>}
        </Panel>
      )}
    </>
  );
}

const DAYTIME = [['🌅', 'morning'], ['☀️', 'day'], ['🌙', 'night']];
/** a clock with one hand: turn it, or tap a part of the day */
function Dial({ at, onTurn, hint }: { at: number; onTurn?: (i: number) => void; hint?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [deg, setDeg] = useState<number | null>(null);
  const old = useRef(0);
  const angle = (e: React.PointerEvent) => { const b = box.current!.getBoundingClientRect(); return ((Math.atan2(e.clientX - b.left - b.width / 2, -(e.clientY - b.top - b.height / 2)) * 180) / Math.PI + 360) % 360; };
  const turn = (e: React.PointerEvent) => { const a = angle(e); if (Math.abs(a - old.current) > 25) { sfx.tick(); old.current = a; } setDeg(a); };
  const shown = deg ?? (at < 0 ? 0 : 60 + at * 120);
  return (
    <div className="dial8" ref={box}
      onPointerDown={(e) => { if (!onTurn) return; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* fine without it */ } turn(e); }}
      onPointerMove={(e) => { if (deg !== null) turn(e); }}
      onPointerUp={() => { if (deg === null) return; const i = Math.min(2, Math.floor(deg / 120)); setDeg(null); onTurn?.(i); }}
      onPointerCancel={() => setDeg(null)}>
      {DAYTIME.map(([icon, name], i) => <motion.span key={name} role="button" aria-label={name} className={`t${i}`} {...wobble(hint === i)}>{icon}</motion.span>)}
      <motion.i animate={{ rotate: shown }} transition={deg === null ? { type: 'spring', stiffness: 120, damping: 14 } : { duration: 0 }} /><u />
    </div>
  );
}
/** hear what somebody does and turn the clock; then he tells his own day and hears it again */
function Clock({ d, api }: Props<'clock'>) {
  const s = useScript();
  const [at, setAt] = useState(-1);
  const [own, setOwn] = useState(-1);
  const [mine, setMine] = useState<Stop | null>(null);
  const [day, setDay] = useState<{ x: Stop; url: string | null }[]>([]);
  const [show, setShow] = useState(-1);
  const g = useRounds(d.rounds, api, TSAY.clock, { end: async () => { await api.host(TSAY.clockOwn); setOwn(0); setAt(0); await s.run((go) => go(api.host(TSAY.clockAsk[0]))); } });
  useEffect(() => { if (own < 0) setAt(-1); }, [g.n, g.misses, own]);
  const turn = (i: number) => { if (g.busy || own >= 0) return; sfx.whoosh(); setAt(i); g.answer(i === g.r.when); };
  const choose = (x: Stop) => { if (!s.free()) return; sfx.pop(); setMine(x); s.run((go) => go(wait(250))); };
  const said = (url: string | null) => {
    if (!mine) return;
    api.record(mine.card, true);
    const all = [...day, { x: mine, url }];
    setDay(all); setMine(null);
    sfx.yay();
    if (own < 2) { setOwn(own + 1); setAt(own + 1); s.run((go) => go(api.host(TSAY.clockAsk[own + 1]))); return; }
    s.run(async (go) => {
      setOwn(3); setAt(-1);
      await go(api.host(TSAY.clockShow));
      for (let i = 0; i < 3; i++) {
        setAt(i); setShow(i); sfx.whoosh();
        await go(wait(600));
        if (all[i].url) await go(playVoice(all[i].url!, 12)); else await go(api.kid(all[i].x.s));
      }
      sfx.yay();
      await go(api.host(TSAY.clockEnd));
      await go(wait(500));
      api.done();
    });
  };
  const pic = show >= 0 ? day[show]?.x.art : own >= 0 ? mine?.art : g.won ? g.r.art : '';
  return (
    <>
      {createPortal(<>
        <div className={`time8 w${at}`} />
        {at >= 0 && <motion.div key={at} className="orb8" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{DAYTIME[at][0]}</motion.div>}
        {pic && <motion.div key={pic} className="dream8" initial={{ scale: 0 }} animate={{ scale: 1, y: [0, -7] }} transition={{ y: { duration: 0.4, repeat: Infinity, repeatType: 'mirror' } }}><Pic k={pic} /></motion.div>}
      </>, api.stage)}
      {own < 0 ? <Panel q="🕰️ Turn the clock!" hear={g.hear}><Dial at={at} onTurn={turn} hint={g.hint ? g.r.when : undefined} /></Panel>
        : own > 2 ? <Panel q="🎧 Your day!"><Dial at={at} /></Panel>
          : mine ? <Panel q="🎤 Say it!">
            <SayIt key={own} s={s} replay={false} onSaid={said} help={(go) => go(api.kid(mine.s))} />
          </Panel> : <Panel q={`${DAYTIME[own][0]} What do you do?`} hear={() => { if (s.free()) s.run((go) => go(api.host(TSAY.clockAsk[own]))); }} free>
            <div className="acts n3">{d.own[own].map((x) => <motion.button key={x.card} aria-label={x.name} className="actb" {...nudge} onClick={() => choose(x)}><Pic k={x.art} /></motion.button>)}</div>
          </Panel>}
    </>
  );
}

/** the telephone: pick up, talk, hang up; then he dials a number himself */
function Phone({ d, api }: Props<'phone'>) {
  const s = useScript();
  const ear = useQuick();
  const [n, setN] = useState(0);
  const [phase, setPhase] = useState<'ring' | 'talk' | 'bye' | 'dial' | 'call'>('ring');
  const [line, setLine] = useState('');
  const [typed, setTyped] = useState<number[]>([]);
  const [misses, setMisses] = useState(0);
  const stuck = useStuck(misses), idle = useIdle() > 0;
  const calls: Call[] = [...d.calls, d.dial, d.last];
  const c = calls[n], num = d.dial.number;
  const ideas = useIdeas(s, api, c.turn);
  const tell = async (go: Go, t: string) => { setLine(t); await go(say(t, { voice: c.voice })); setLine(''); };
  // it rings until he picks it up
  useEffect(() => {
    if (phase !== 'ring' || s.busy) return;
    let on = true;
    (async () => { while (on) { sfx.bell(); await wait(1500, 'by'); } })();
    return () => { on = false; };
  }, [phase, s.busy]);
  useEffect(() => { s.run((go) => go(api.host(TSAY.phone))); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const talk = async (go: Go) => { setPhase('talk'); await tell(go, c.turn.q); };
  const pickUp = () => { if (!s.free()) return; s.run(async (go) => { sfx.pop(); setPhase('call'); await go(wait(300)); await tell(go, c.hello); await go(ear.hear(() => api.kid(HELLO))); await talk(go); }); };
  const said = () => s.run(async (go) => { sfx.yay(); await tell(go, c.turn.re); setPhase('bye'); await tell(go, c.bye); if (!n) await go(api.host(TSAY.phoneBye)); });
  const hangUp = () => {
    if (!s.free()) return;
    s.run(async (go) => {
      sfx.beep();
      await go(wait(500));
      if (n + 1 === calls.length) { await go(api.host(TSAY.phoneEnd)); sfx.yay(); await go(wait(500)); api.done(); return; }
      setN(n + 1);
      if (n + 1 === d.calls.length) { setPhase('dial'); await go(api.host(TSAY.phoneDial)); await go(api.host(callName(d.dial))); await go(say(NUM[num[0]])); return; }
      setPhase('ring');
    });
  };
  const press = (k: number) => {
    if (!s.free()) return;
    const at = typed.length;
    s.run(async (go) => {
      sfx.tap();
      if (k !== num[at]) { setMisses((m) => m + 1); sfx.oops(); await go(say(NUM[num[at]])); return; }
      setMisses(0);
      const all = [...typed, k];
      setTyped(all);
      await go(wait(250));
      if (all.length < num.length) { await go(say(NUM[num[at + 1]])); return; }
      for (let i = 0; i < 2; i++) { sfx.beep(); await go(wait(800)); }
      setPhase('call');
      await tell(go, c.hello);
      await go(ear.hear(() => api.kid(HELLO)));
      await talk(go);
    });
  };
  const again = () => { if (s.free()) s.run((go) => tell(go, c.turn.q)); };
  const pose = c.who === 'people/mum' ? 'people/mum-talk' : `${c.who}-talk`;
  return (
    <>
      {createPortal(<>
        {phase === 'ring' ? <motion.div className="phone8" animate={{ rotate: [-9, 9], scale: [1, 1.08] }} transition={{ duration: 0.12, repeat: Infinity, repeatType: 'mirror' }}><Pic k="prop/phone" /><b>🎶</b></motion.div>
          : phase === 'dial' ? <div className="dialled8">{num.map((_, i) => <span key={i}>{typed[i] ?? '·'}</span>)}</div>
            : <motion.div className="caller8" initial={{ scale: 0 }} animate={{ scale: 1 }}><Pic k={pose} /></motion.div>}
        {line && <div className="said9">{line}</div>}
      </>, api.stage)}
      {phase === 'ring' && <Panel q="📞 Pick up!" again={() => { if (s.free()) s.run((go) => go(api.host(TSAY.phone))); }}><motion.button className={`call8 up ${idle ? 'now9' : ''}`} aria-label="pick up" {...nudge} {...hop} onClick={pickUp}>📞</motion.button></Panel>}
      {phase === 'call' && <Panel q="👋 Say hello!">{ear.ear ? <EarView ear={ear.ear} level={ear.level} /> : <div className="puff9">📱</div>}</Panel>}
      {phase === 'talk' && <Panel q="💬 Talk on the phone!">
        {ideas.cards}
        <Mic key={n} disabled={s.busy} replay={false} onSaid={said} help={ideas.help} nothing={ideas.or(said)} />
        <div className="actions"><Big kind="soft" onClick={again}>🔊 Again</Big><Big kind="yes" onClick={() => { if (s.free()) said(); }}>✅ Said it!</Big></div>
      </Panel>}
      {phase === 'bye' && <Panel q="👋 Say bye, and hang up!" again={() => { if (s.free()) s.run((go) => go(api.host(TSAY.phoneBye))); }}><motion.button className={`call8 down ${idle && !s.busy ? 'now9' : ''}`} aria-label="hang up" {...nudge} {...(s.busy ? {} : hop)} onClick={hangUp}>📞</motion.button></Panel>}
      {phase === 'dial' && <Panel q="🔢 Listen and dial!" again={() => { if (s.free()) s.run(async (go) => { await go(api.host(TSAY.phoneDial)); await go(say(NUM[num[typed.length]] ?? '')); }); }} hear={() => { if (s.free()) s.run((go) => go(say(NUM[num[typed.length]] ?? ''))); }}>
        <div className="keys8">{[1, 2, 3, 4, 5].map((k) => <motion.button key={k} aria-label={`key ${k}`} {...nudge} {...wobble(stuck && k === num[typed.length])} onClick={() => press(k)}>{k}<i>{'●'.repeat(k)}</i></motion.button>)}</div>
      </Panel>}
    </>
  );
}

/** a round window on a long picture: push it along, look, answer; then tell everything */
function Scope({ d, api }: Props<'scope'>) {
  const s = useScript();
  const box = useRef<HTMLDivElement>(null), strip = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const [k, setK] = useState(0);
  const [n, setN] = useState(0);
  const [misses, setMisses] = useState(0);
  const [tell, setTell] = useState(false);
  const [seen, setSeen] = useState<string>('');
  const stuck = useStuck(misses);
  const sc = d.scenes[k], q = sc.asks[Math.min(n, sc.asks.length - 1)];
  useEffect(() => { s.run(async (go) => { await go(api.host(LSAY.scope)); await go(api.host(q.q)); }); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const push = (by: number) => {
    const most = box.current && strip.current ? box.current.offsetWidth - strip.current.offsetWidth : 0;
    sfx.tap();
    animate(x, Math.max(most, Math.min(0, x.get() + by * (box.current?.offsetWidth ?? 200) * 0.75)), { duration: 0.45 });
  };
  const answer = (v: number) => {
    if (!s.free()) return;
    s.run(async (go) => {
      if (v !== q.n) { setMisses((m) => m + 1); sfx.oops(); await go(api.host(MUM.oops)); await go(api.host(q.q)); return; }
      sfx.yay();
      setSeen(String(v));
      api.record(q.card, !misses);
      setMisses(0);
      await go(api.kid(q.s, true));
      await go(wait(300));
      setSeen('');
      if (n + 1 < sc.asks.length) { setN(n + 1); await go(api.host(sc.asks[n + 1].q)); return; }
      if (k + 1 < d.scenes.length) { sfx.whoosh(); x.set(0); setK(k + 1); setN(0); await go(api.host(LSAY.scopeNext)); await go(api.host(d.scenes[k + 1].asks[0].q)); return; }
      x.set(0);
      setTell(true);
      await go(api.host(LSAY.scopeTell));
    });
  };
  const help = async (go: Go) => { for (const t of sc.things) await go(api.kid(t.s)); };
  const told = () => s.run(async (go) => { sfx.yay(); await go(api.host(LSAY.scopeEnd)); await go(wait(400)); api.done(); });
  return (
    <>
      {createPortal(<div className="scope8" ref={box}>
        <motion.div key={k} ref={strip} className="pano8" drag="x" dragConstraints={box} dragElastic={0.05} style={{ x }}>
          {sc.bg.map((b) => <Pic key={b} k={b} />)}
          {sc.things.map((t, i) => <span key={t.art} className={t.n > 1 ? 'more' : ''} style={{ left: `${[8, 31, 54, 80][i]}%` }}><Pic k={t.n > 1 ? `many:${t.n}|${t.art}` : t.art} /></span>)}
        </motion.div>
      </div>, api.stage)}
      {createPortal(<i className="lens8" />, api.stage)}
      {tell ? <Panel q="🎤 Tell me everything!">
        <div className="slide8"><button aria-label="left" onClick={() => push(1)}>⬅️</button><button aria-label="right" onClick={() => push(-1)}>➡️</button></div>
        <SayIt s={s} secs={16} onSaid={told} help={help} />
      </Panel> : <Panel q={q.count ? '🔢 How many?' : '👀 Is it there?'} hear={() => { if (s.free()) s.run((go) => go(api.host(q.q))); }}>
        <div className="slide8"><button aria-label="left" onClick={() => push(1)}>⬅️</button><button aria-label="right" onClick={() => push(-1)}>➡️</button></div>
        {q.count ? <div className="keys8 five">{[1, 2, 3, 4, 5].map((v) => <motion.button key={v} aria-label={`${v}`} className={seen === String(v) ? 'on8' : ''} {...nudge} {...wobble(stuck && v === q.n)} onClick={() => answer(v)}>{v}<i>{'●'.repeat(v)}</i></motion.button>)}</div>
          : <div className="acts n2">{[1, 0].map((v) => <motion.button key={v} aria-label={v ? 'yes' : 'no'} className={`actb yes9 ${seen === String(v) ? 'on8' : ''}`} {...nudge} {...wobble(stuck && v === q.n)} onClick={() => answer(v)}>{v ? '👍' : '👎'}</motion.button>)}</div>}
      </Panel>}
    </>
  );
}

/** clue after clue the faces turn over, until one is left; then he describes one, and the hairdresser guesses */
function Guess({ d, api }: Props<'guess'>) {
  const s = useScript();
  const [n, setN] = useState(0);
  const [j, setJ] = useState(0);
  const [out, setOut] = useState<string[]>([]);
  const [lit, setLit] = useState<string[]>([]);
  const [misses, setMisses] = useState(0);
  const [found, setFound] = useState('');
  const stuck = useStuck(misses);
  const [mine, setMine] = useState('');
  const [own, setOwn] = useState<'' | 'pick' | 'tell' | 'is' | 'more' | 'yes'>('');
  const r = d.rounds[Math.min(n, d.rounds.length - 1)], c = r.clues[Math.min(j, r.clues.length - 1)];
  const secret = d.faces.find((f) => f.id === mine);
  const wrong = useMemo(() => (secret ? shuffle(d.faces.filter((f) => f.id !== mine && f.she === secret.she))[0] : undefined), [mine]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { s.run(async (go) => { await go(api.host(LSAY.guess)); await go(api.host(c.s)); }); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const tap = (id: string) => {
    if (!s.free() || out.includes(id)) return;
    if (own === 'pick') { sfx.pop(); setMine(id); s.run(async (go) => { setOwn('tell'); await go(api.host(LSAY.guessTell)); }); return; }
    if (own || lit.includes(id)) return;
    if (!c.fits.includes(id)) { s.run(async (go) => { setMisses((m) => m + 1); sfx.oops(); await go(api.host(MUM.oops)); await go(api.host(c.s)); }); return; }
    sfx.pop();
    const all = [...lit, id], left = c.fits.filter((x) => !out.includes(x));
    setLit(all);
    if (all.length < left.length) return;
    s.run(async (go) => {
      api.record(c.card, !misses);
      setMisses(0);
      await go(wait(250));
      sfx.whoosh();
      setOut(d.faces.map((f) => f.id).filter((x) => !left.includes(x)));
      setLit([]);
      if (left.length > 1) { await go(wait(600)); setJ(j + 1); await go(api.host(r.clues[j + 1].s)); return; }
      sfx.yay();
      setFound(left[0]);
      await go(api.host(LSAY.guessFound));
      await go(api.kid(c.s, true));
      setFound(''); setOut([]); setJ(0);
      if (n + 1 < d.rounds.length) { setN(n + 1); await go(api.host(LSAY.guessNext)); await go(api.host(d.rounds[n + 1].clues[0].s)); return; }
      setOwn('pick');
      await go(api.host(LSAY.guessYou));
    });
  };
  const help = async (go: Go) => { for (const x of secret?.says.slice(0, 2) ?? []) await go(api.kid(x)); };
  const told = () => s.run(async (go) => { setOwn(own === 'more' ? 'yes' : 'is'); sfx.drum(); await go(api.host(LSAY.guessIs)); });
  const judge = (yes: boolean) => {
    if (!s.free()) return;
    s.run(async (go) => {
      if (yes !== (own === 'yes')) { sfx.oops(); await go(api.host(LSAY.guessSure)); return; }
      sfx.pop();
      if (own === 'is') { setOwn('more'); await go(api.host(LSAY.guessMore)); return; }
      sfx.yay();
      setFound(mine);
      await go(api.host(LSAY.guessEnd));
      await go(wait(500));
      api.done();
    });
  };
  const shown = found || (own === 'is' ? wrong!.id : own === 'yes' ? mine : '');
  return (
    <>
      {createPortal(<motion.div key={shown} className={`frame8 ${found ? 'won' : ''}`} initial={{ rotateY: 90 }} animate={{ rotateY: 0 }}>{shown ? <Pic k={shown} /> : <b>❓</b>}</motion.div>, api.stage)}
      {own === 'tell' || own === 'more' ? <Panel q={own === 'tell' ? '🎤 What do they look like?' : '🎤 Tell me more!'}>
        <div className="quiz8"><Pic k={mine} /><b>🤫</b></div>
        <SayIt key={own} s={s} replay={false} secs={own === 'tell' ? 14 : 9} onSaid={told} help={help} />
      </Panel> : own === 'is' || own === 'yes' ? <Panel q="🤔 Is it your friend?">
        <div className="quiz8"><Pic k={mine} /><b>🤫</b></div>
        <div className="acts n2">{[true, false].map((y) => <motion.button key={String(y)} aria-label={y ? 'yes' : 'no'} className="actb yes9" {...nudge} {...wobble(stuck && y === (own === 'yes'))} onClick={() => judge(y)}>{y ? '👍' : '👎'}</motion.button>)}</div>
      </Panel> : <Panel q={own ? '🤫 Pick your secret friend!' : '👆 Who can it be? Tap them all!'} hear={own ? undefined : () => { if (s.free()) s.run((go) => go(api.host(c.s))); }} free={!!own}>
        <div className="faces8">{d.faces.map((f) => (
          <motion.button key={f.id} aria-label={f.id} className={`${out.includes(f.id) ? 'out' : ''} ${lit.includes(f.id) ? 'on8' : ''}`} {...nudge} {...wobble(!own && stuck && c.fits.includes(f.id) && !lit.includes(f.id) && !out.includes(f.id))} onClick={() => tap(f.id)}><Pic k={f.art} /></motion.button>
        ))}</div>
      </Panel>}
    </>
  );
}

/** the bird flies over three people: let go at the right moment */
function Drop({ d, api }: Props<'drop'>) {
  const s = useScript();
  const live = useLive();
  const [n, setN] = useState(0);
  const [misses, setMisses] = useState(0);
  const [fall, setFall] = useState<{ x: number; at: number } | null>(null);
  const [glad, setGlad] = useState('');
  const [tell, setTell] = useState(-1);
  const [line, setLine] = useState('');
  const x = useMotionValue(22);
  const left = useTransform(x, (v) => `${v}%`);
  const r = d.rounds[Math.min(n, d.rounds.length - 1)];
  /** after three mistakes she flies to the right one herself */
  const [guide, setGuide] = useState(false);
  const stuck = useStuck(misses);
  const spot = (i: number) => 31 + i * 19, right = spot(r.crowd.findIndex((o) => o.name === r.owner));
  /** first she stands there and tells him what to do, then she flies off with the first thing */
  const [off, setOff] = useState(false);
  const up = off && tell < 0 && !fall && !glad, flying = up && !guide;
  useEffect(() => { s.run(async (go) => { await go(api.host(LSAY.drop)); setOff(true); await go(api.host(r.s)); }); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  // forth and back; after a mistake a little slower
  useEffect(() => {
    if (!flying) return;
    let on = true, dir = 1;
    (async () => {
      for (let last = clock(), rest = 0; on && live.current;) {
        await wait(33, 'by');
        const now = clock(), was = x.get(), v = was + dir * (now - last) * 0.001 * (stuck ? 9 : misses ? 13 : 17);
        last = now;
        if (!on || now < rest) continue;
        // after two mistakes she waits for a moment over the right one
        if (stuck && was !== right && (was - right) * (v - right) <= 0) { rest = now + 2200; x.set(right); continue; }
        if (v > 78) dir = -1;
        if (v < 22) dir = 1;
        x.set(Math.max(22, Math.min(78, v)));
      }
    })();
    return () => { on = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flying, misses, stuck]);
  const drop = () => {
    if (!s.free() || !flying) return;
    s.run(async (go) => {
      if (misses > 2) {
        setGuide(true);
        for (let last = clock(); x.get() !== right;) {
          await go(wait(33));
          const now = clock(), step = (now - last) * 0.03, way = right - x.get();
          last = now;
          x.set(Math.abs(way) <= step ? right : x.get() + Math.sign(way) * step);
        }
        await go(wait(250));
      }
      const at = x.get(), near = r.crowd.map((_, i) => i).reduce((p, i) => (Math.abs(spot(i) - at) < Math.abs(spot(p) - at) ? i : p), 0);
      sfx.whoosh();
      setFall({ x: spot(near), at: near });
      setGuide(false);
      await go(wait(620));
      const o = r.crowd[near];
      if (o.name !== r.owner) {
        setMisses((m) => m + 1);
        sfx.oops();
        setLine(LSAY.dropMiss);
        await go(say(LSAY.dropMiss, { voice: o.voice }));
        setLine('');
        setFall(null);
        await go(api.host(r.s));
        return;
      }
      sfx.yay();
      api.record(r.card, !misses);
      setGlad(o.name);
      setLine(TSAY.thanks);
      await go(say(TSAY.thanks, { voice: o.voice }));
      setLine('');
      await go(api.kid(r.s, true));
      setFall(null); setGlad(''); setMisses(0);
      if (n + 1 < d.rounds.length) { setN(n + 1); await go(api.host(LSAY.dropNext)); await go(api.host(d.rounds[n + 1].s)); return; }
      setTell(0);
      await go(api.host(LSAY.dropTell));
    });
  };
  const t = d.tell[Math.max(0, tell)];
  const said = () => s.run(async (go) => {
    sfx.yay();
    api.record(t.card, true);
    await go(api.host(t.s));
    if (tell + 1 < d.tell.length) { setTell(tell + 1); await go(api.host(LSAY.dropTell)); return; }
    await go(api.host(LSAY.dropEnd));
    api.done();
  });
  return (
    <>
      {createPortal(<>
        {tell < 0 && r.crowd.map((o, i) => <motion.span key={n + o.name} data-hint={stuck && up && o.name === r.owner ? '' : undefined} className="owner8" style={{ left: `${spot(i)}%` }} initial={{ y: 90 }}  animate={glad === o.name ? { y: [0, -14] } : stuck && up && o.name === r.owner ? { y: [0, -8] } : { y: 0 }} transition={glad === o.name ? { duration: 0.25, repeat: Infinity, repeatType: 'mirror' } : stuck && up && o.name === r.owner ? { duration: 0.4, repeat: Infinity, repeatType: 'mirror' } : {}}><Pic k={o.art} /></motion.span>)}
        {up && <motion.span className="fly8" data-away="maggie" style={{ left }}><motion.i animate={{ y: [0, -7] }} transition={{ duration: 0.22, repeat: Infinity, repeatType: 'mirror' }}><Pic k="people/maggie-cheer" /></motion.i><Pic k={r.thing} className="held" /></motion.span>}
        {fall && <motion.span className="fall8" style={{ left: `${fall.x}%` }} initial={{ top: '30%', rotate: 0 }} animate={{ top: '62%', rotate: 360 }} transition={{ duration: 0.6, ease: 'easeIn' }}><Pic k={r.thing} /></motion.span>}
        {tell >= 0 && <motion.div key={tell} className="dream8" initial={{ scale: 0 }} animate={{ scale: 1 }}><Pic k={t.art} /></motion.div>}
        {line && <div className="said9">{line}</div>}
        {tell < 0 && <button className="tapall8" aria-label="stage" onClick={drop} />}
      </>, api.stage)}
      {tell < 0 ? <Panel q="🪶 Over the right one: drop!" again={() => { if (s.free()) s.run(async (go) => { setOff(false); await go(api.host(LSAY.drop)); setOff(true); await go(api.host(r.s)); }); }} hear={() => { if (s.free()) s.run((go) => go(api.host(r.s))); }}>
        <motion.button className="drop8" aria-label="drop" {...nudge} onPointerDown={drop}>⬇️<b>Drop!</b></motion.button>
      </Panel> : <Panel q="🎤 Whose is it?">
        <SayIt key={tell} s={s} onSaid={said} help={(go) => go(api.kid(t.s))} />
      </Panel>}
    </>
  );
}

/** a race, a see-saw or a ruler: he bets, looks, and says it */
function Contest({ d, api }: Props<'contest'>) {
  const s = useScript();
  const ear = useQuick();
  const [n, setN] = useState(0);
  const [bet, setBet] = useState(-1);
  const [go_, setGo] = useState(false);
  const [end, setEnd] = useState(false);
  const r = d.rounds[n], race = r.kind === 'fast' || r.kind === 'slow';
  useEffect(() => {
    setBet(-1); setGo(false); setEnd(false);
    s.run(async (go) => { if (!n) await go(api.host(LSAY.contest)); await go(api.host(r.q)); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  const choose = (i: number) => {
    if (!s.free() || bet >= 0) return;
    s.run(async (go) => {
      sfx.pop();
      setBet(i);
      await go(api.host(LSAY.contestGo));
      setGo(true);
      sfx.whoosh();
      await go(wait(race ? 2500 : 1700));
      setEnd(true);
      sfx.yay();
      api.record(r.card, i === r.win);
      await go(api.host(i === r.win ? LSAY.contestYes : LSAY.contestNo));
      await go(api.kid(r.s, true));
      // the first one is only to listen, then he says them too
      if (n) { await go(ear.hear(() => api.kid(r.s))); await go(say(pick(PRAISE))); }
      if (n + 1 < d.rounds.length) { setN(n + 1); return; }
      await go(api.host(LSAY.contestEnd));
      api.done();
    });
  };
  const first = r.kind === 'slow' ? 1 - r.win : r.win, heavy = r.kind === 'small' ? 1 - r.win : r.win;
  const star = (i: number) => end && i === r.win && <b className="star8">⭐</b>;
  return (
    <>
      {createPortal(race ? <div className="race8">
        <u />{r.two.map((t, i) => <motion.span key={n + t.name} style={{ bottom: `${i ? 3 : 40}%`, width: `${t.size}%` }} initial={{ left: '-4%' }} animate={{ left: go_ ? (i === first ? '72%' : '34%') : '-4%', y: go_ && !end ? [0, -6] : 0 }} transition={{ left: { duration: i === first ? 1.9 : 2.4, ease: 'easeInOut' }, y: { duration: 0.16, repeat: go_ && !end ? Infinity : 0, repeatType: 'mirror' } }}><Pic k={t.art} />{star(i)}</motion.span>)}
      </div> : r.kind === 'tall' ? <div className="ruler8">
        <i />{r.two.map((t, i) => <motion.span key={n + t.name} style={{ left: `${i ? 54 : 14}%`, width: `${t.size}%` }} initial={{ scale: 0.5 }} animate={{ scale: go_ ? 1 : 0.5 }} transition={{ duration: 1.4 }}><Pic k={t.art} />{star(i)}</motion.span>)}
      </div> : <div className="saw8">
        <motion.div initial={false} animate={{ rotate: go_ ? (heavy ? 11 : -11) : 0 }} transition={{ type: 'spring', stiffness: 60, damping: 6 }}>
          <i />{r.two.map((t, i) => <span key={n + t.name} style={{ [i ? 'right' : 'left']: 0, width: `${t.size}%` }}><Pic k={t.art} />{star(i)}</span>)}
        </motion.div><u />
      </div>, api.stage)}
      {ear.ear ? <Panel q="🎤 Now you say it!"><EarView ear={ear.ear} level={ear.level} /></Panel> : <Panel q={race ? '🏁 Tap the winner!' : r.kind === 'tall' ? '📏 Tap one!' : '⚖️ Tap one!'} hear={() => { if (s.free()) s.run((go) => go(api.host(r.q))); }} free={bet < 0}>
        <div className="acts n2">{r.two.map((t, i) => <motion.button key={n + t.name} aria-label={t.name} className={`actb ${bet === i ? 'on8' : ''}`} {...nudge} onClick={() => choose(i)}><Pic k={t.art} /></motion.button>)}</div>
      </Panel>}
    </>
  );
}

/** tap the three to see and hear them, then carry the crown to the right head */
function Crown({ d, api }: Props<'crown'>) {
  const s = useScript();
  const ear = useQuick();
  const [n, setN] = useState(0);
  const [misses, setMisses] = useState(0);
  const [act, setAct] = useState(-1);
  const [on, setOn] = useState(-1);
  const [held, setHeld] = useState(false);
  const [last, setLast] = useState(false);
  const stuck = useStuck(misses);
  const r = d.rounds[n];
  useEffect(() => {
    setMisses(0); setOn(-1); setHeld(false); setAct(-1);
    s.run(async (go) => { if (!n) await go(api.host(LSAY.crown)); await go(api.host(r.q)); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  const show = (i: number) => {
    if (!s.free()) return;
    if (held) { give(i); return; }
    s.run(async (go) => { setAct(i); if (r.kind === 'fast' || r.kind === 'slow') sfx.whoosh(); else sfx.pop(); await go(say(r.three[i].noise, { voice: r.three[i].voice })); setAct(-1); });
  };
  const give = (i: number) => {
    if (!s.free()) return;
    s.run(async (go) => {
      setHeld(false);
      setOn(i);
      if (i !== r.win) { setMisses((m) => m + 1); sfx.oops(); await go(api.host(LSAY.crownLook)); setOn(-1); await go(api.host(r.q)); return; }
      sfx.magic();
      api.record(r.card, !misses);
      await go(api.kid(r.s, true));
      await go(ear.hear(() => api.kid(r.s)));
      await go(say(pick(PRAISE)));
      if (n + 1 < d.rounds.length) { setN(n + 1); return; }
      setLast(true);
      sfx.yay();
      await go(api.host(LSAY.crownEnd));
      await go(wait(700));
      api.done();
    });
  };
  const letGo = (x: number, y: number) => {
    const hit = document.elementsFromPoint(x, y).map((el) => el.closest<HTMLElement>('[data-hero]')).find(Boolean);
    setHeld(false);
    if (hit) give(Number(hit.dataset.hero));
  };
  const big = Math.max(...r.three.map((t) => t.size));
  const motionOf = (t: { size: number }) => (r.kind === 'fast' || r.kind === 'slow' ? { x: [0, 60, -60, 0] } : r.kind === 'loud' ? { scale: 1 + (t.size / big) * 0.35 } : r.kind === 'strong' ? { rotate: [-8, 8, 0], scale: 1.1 } : { scaleY: [1, 1.12, 1] });
  return (
    <>
      {createPortal(<>
        {!last && r.three.map((t, i) => (
          <motion.button key={n + t.name} data-hero={i} aria-label={t.name} className="hero8" style={{ left: `${31 + i * 19}%`, width: `${t.size}%` }} {...(act === i ? { animate: motionOf(t), transition: { duration: r.kind === 'fast' && i === r.win ? 0.35 : 0.8 } } : wobble(stuck && on < 0 && i === r.win))} onClick={() => show(i)}>
            <Pic k={t.art} />{on === i && <motion.i initial={{ y: -60, scale: 1.6 }} animate={{ y: 0, scale: 1 }}><Pic k="sticker/crown" /></motion.i>}
          </motion.button>
        ))}
        {act >= 0 && r.kind === 'loud' && <div className="said9" style={{ fontSize: `${2.5 + (r.three[act].size / big) * 5}cqw` }}>{r.three[act].noise}</div>}
        {last && <><motion.div className="dream8" initial={{ scale: 0 }} animate={{ scale: 1, y: [0, -9] }} transition={{ y: { duration: 0.4, repeat: Infinity, repeatType: 'mirror' } }}><Pic k="people/leo-jump" /></motion.div><motion.span className="king8" initial={{ top: '-30%' }} animate={{ top: '2%' }}><Pic k="sticker/crown" /></motion.span><Confetti /></>}
      </>, api.stage)}
      {ear.ear ? <Panel q="🎤 Now you say it!"><EarView ear={ear.ear} level={ear.level} /></Panel> : <Panel q="👑 Carry the crown!" again={() => { if (s.free()) s.run(async (go) => { await go(api.host(LSAY.crown)); await go(api.host(r.q)); }); }} hear={() => { if (s.free()) s.run((go) => go(api.host(r.q))); }}>
        <div className="crowns8">{on < 0 && !last && <motion.button key={`${n}${misses}`} aria-label="crown" className={held ? 'held' : ''} drag dragSnapToOrigin whileDrag={{ scale: 1.2 }} onDragEnd={(_, i) => letGo(i.point.x - window.scrollX, i.point.y - window.scrollY)} onTap={() => { if (s.free()) { sfx.pop(); setHeld(true); } }}><Pic k="sticker/crown" /></motion.button>}</div>
      </Panel>}
    </>
  );
}

export function TogetherGame({ game, api }: { game: GameData; api: GameApi }) {
  switch (game.g) {
    case 'wish': return <Wish d={game} api={api} />;
    case 'ideas': return <Ideas d={game} api={api} />;
    case 'hotel': return <Hotel d={game} api={api} />;
    case 'clock': return <Clock d={game} api={api} />;
    case 'phone': return <Phone d={game} api={api} />;
    case 'scope': return <Scope d={game} api={api} />;
    case 'guess': return <Guess d={game} api={api} />;
    case 'drop': return <Drop d={game} api={api} />;
    case 'contest': return <Contest d={game} api={api} />;
    case 'crown': return <Crown d={game} api={api} />;
    default: return <ExplainGame game={game} api={api} />;
  }
}
