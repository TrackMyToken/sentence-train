import { motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { text } from '../content/build';
import { NUM } from '../content/games';
import { PRAISE } from '../content/lines';
import { MSAY } from '../content/more';
import { MUM } from '../content/practice';
import type { GameData, Stop } from '../content/types';
import { playVoice, say, sfx } from '../engine/audio';
import { listenBlow } from '../engine/mic';
import { getProgress } from '../engine/store';
import { Big, Confetti, Pic, pick, shuffle, wait } from '../ui/kit';
import { Panel, useLive, useRounds, useScript, wobble, type GameApi, type Props } from './rounds';
import { Mic } from './Talk';

/* The games of Days 26 to 40. Their words and rounds come from src/content/more.ts. */

const nudge = { whileTap: { scale: 0.88 } };

/** my or your: swipe the thing to its owner, or tap a basket */
function Mine({ d, api }: Props<'mine'>) {
  const g = useRounds(d.rounds, api, MSAY.mine, { say: (r) => r.say });
  const give = (who: 'leo' | 'host') => { if (!g.busy) g.answer(who === g.r.who); };
  const inside = (who: string) => d.rounds.slice(0, g.n + (g.won ? 1 : 0)).filter((r) => r.who === who);
  return (
    <>
      {createPortal((['leo', 'host'] as const).map((who, i) => (
        <motion.button key={who} aria-label={`basket ${who}`} className="bin9" style={{ left: `${23 + i * 29}%` }} {...wobble(g.hint && g.r.who === who)} onClick={() => give(who)}>
          {inside(who).slice(-3).map((r, k) => <motion.span key={r.art} style={{ left: `${8 + k * 27}%` }} initial={{ y: -70, scale: 1.4 }} animate={{ y: 0, scale: 1 }}><Pic k={r.art} /></motion.span>)}
          <i><Pic k="prop/basket" /></i>
        </motion.button>
      )), api.stage)}
      <Panel q="🧺 Whose is it?" hear={g.hear}>
        <div className="swipe9">
          <button aria-label="leo" onClick={() => give('leo')}><b>⬅️</b><Pic k="people/leo-stand" /></button>
          <motion.div key={`${g.n}-${g.misses}`} className="card9" drag="x" dragSnapToOrigin initial={{ scale: 0 }} animate={{ scale: g.won ? 0 : 1 }} whileDrag={{ scale: 1.1 }} onDragEnd={(_, i) => { if (Math.abs(i.offset.x) > 45) give(i.offset.x < 0 ? 'leo' : 'host'); }}><Pic k={g.r.art} /></motion.div>
          <button aria-label="host" onClick={() => give('host')}><Pic k={d.host} /><b>➡️</b></button>
        </div>
      </Panel>
    </>
  );
}

/** near things are big in front, far things small at the back; the right one comes up close */
function Museum({ d, api }: Props<'museum'>) {
  const g = useRounds(d.rounds, api, MSAY.museum);
  const row = (far: boolean) => (far ? g.r.back : g.r.front).map((t) => {
    const right = t.name === g.r.name && far === g.r.far;
    return <motion.button key={`${g.n}${t.name}`} aria-label={`${far ? 'that' : 'this'} ${t.name}`} {...wobble(g.hint && right)} onClick={() => g.answer(right)}><Pic k={t.art} /></motion.button>;
  });
  const shown = g.r.front.find((t) => t.name === g.r.name)!;
  return (
    <>
      {createPortal(<>
        <div className="far9">{row(true)}</div>
        <div className="near9">{row(false)}</div>
        {g.won && <motion.div className={`scope9 ${g.r.far ? 'bino' : ''}`} initial={{ scale: 0 }} animate={{ scale: 1 }}><Pic k={shown.art} /><b>{g.r.far ? '🔭' : '🔍'}</b></motion.div>}
      </>, api.stage)}
      <Panel q="👆 Tap it in the museum!" hear={g.hear} />
    </>
  );
}

/** every right snowball becomes one more part of the snowman */
function Snow({ d, api }: Props<'snow'>) {
  const live = useLive();
  const [dance, setDance] = useState(false);
  const g = useRounds(d.rounds, api, MSAY.snow, { end: async () => { setDance(true); sfx.yay(); await api.host(MSAY.snowEnd); await wait(1300); if (live.current) api.done(); } });
  const n = g.n + (g.won ? 1 : 0);
  const pop = { initial: { scale: 0 }, animate: { scale: 1 } };
  return (
    <>
      {createPortal(<motion.div className="snowman9" animate={dance ? { rotate: [-9, 9], y: [0, -10] } : { rotate: 0, y: 0 }} transition={dance ? { duration: 0.35, repeat: Infinity, repeatType: 'mirror' } : {}}>
        {n > 0 && <motion.i className="b1" {...pop} />}
        {n > 1 && <motion.i className="b2" {...pop}><u /><u /></motion.i>}
        {n > 2 && <motion.i className="b3" {...pop} />}
        {n > 3 && <motion.i className="face" {...pop}><u /><u /><s /><em /></motion.i>}
        {n > 4 && <><motion.i className="scarf" {...pop} /><motion.i className="hat" initial={{ y: -90 }} animate={{ y: 0 }}><Pic k="sticker/hat" /></motion.i></>}
      </motion.div>, api.stage)}
      <Panel q="⛄ Which snowball?" hear={g.hear}>
        <div className="balls9">
          {g.r.options.map((o, i) => (
            <motion.button key={`${g.n}${o.id}`} aria-label={o.id} initial={{ x: 320, rotate: 540 }} animate={g.won && o.id === g.r.answer ? { x: 0, y: -260, scale: 0.4, rotate: 0 } : { x: 0, y: 0, scale: g.hint && o.id === g.r.answer ? 1.12 : 1, rotate: 0 }} transition={{ duration: 0.7, delay: g.won ? 0 : i * 0.12 }} onClick={() => g.answer(o.id === g.r.answer)}><Pic k={o.art} /></motion.button>
          ))}
        </div>
      </Panel>
    </>
  );
}

/** a real little conversation: choose, ask nicely, take it, pay, say thank you */
function Shop({ d, api }: Props<'shop'>) {
  const s = useScript();
  const [phase, setPhase] = useState<'choose' | 'ask' | 'pay'>('choose');
  const [item, setItem] = useState<(Stop & { price: number }) | null>(null);
  const [bag, setBag] = useState<string[]>([]);
  const [paid, setPaid] = useState(0);
  useEffect(() => { s.run((go) => go(api.host(MSAY.shop))); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const choose = (it: Stop & { price: number }) => {
    if (!s.free()) return;
    sfx.pop();
    setItem(it);
    s.run(async (go) => { await go(api.kid(it.s)); setPhase('ask'); await go(api.host(MSAY.shopNow)); });
  };
  const asked = () => {
    if (!s.free() || !item) return;
    s.run(async (go) => {
      sfx.yay();
      api.record(item.card, true);
      setBag((b) => [...b, item.art]);
      await go(api.host(MSAY.here));
      setPaid(0);
      setPhase('pay');
      await go(api.host(MSAY.coins(item.price)));
    });
  };
  const pay = () => {
    if (!s.free() || !item) return;
    const n = paid + 1;
    setPaid(n);
    sfx.tap();
    s.run(async (go) => {
      await go(say(NUM[n]));
      if (n < item.price) return;
      await go(api.kid(MSAY.thanks, true));
      await go(api.host(MSAY.welcome));
      if (bag.length >= d.buy) { await go(api.host(MSAY.shopEnd)); api.done(); return; }
      setPhase('choose');
      setItem(null);
      await go(api.host(MSAY.shopMore));
    });
  };
  return (
    <>
      {createPortal(<div className="bag9">
        {bag.map((a, i) => <motion.span key={i} style={{ left: `${10 + i * 25}%` }} initial={{ y: -110, scale: 1.5 }} animate={{ y: 0, scale: 1 }}><Pic k={a} /></motion.span>)}
        <i><Pic k="prop/shopbag" /></i>
      </div>, api.stage)}
      {phase === 'choose' && <Panel q="🛒 What do you want?">
        <div className="acts n3">
          {d.shelf.filter((x) => !bag.includes(x.art)).map((x) => <motion.button key={x.name} aria-label={x.name} className={`actb ${item === x ? 'on8' : ''}`} {...nudge} onClick={() => choose(x)}><Pic k={x.art} /></motion.button>)}
        </div>
      </Panel>}
      {phase === 'ask' && item && <Panel q="🐼 Ask nicely!">
        <div className="show9"><Pic k={item.art} /></div>
        <Mic disabled={s.busy} onSaid={asked} help={() => { if (s.free()) s.run((go) => go(api.kid(item.s))); }} />
        <div className="actions"><Big kind="soft" onClick={() => { if (s.free()) s.run((go) => go(api.kid(item.s))); }}>💡 Leo helps</Big></div>
      </Panel>}
      {phase === 'pay' && item && <Panel q="🪙 Pay the coins!">
        <div className="coins9">{Array.from({ length: item.price }, (_, i) => <motion.button key={i} aria-label={`coin ${i + 1}`} className={i < paid ? 'gone' : ''} {...nudge} onClick={pay}>★</motion.button>)}</div>
      </Panel>}
    </>
  );
}

/** the shadow theatre: he asks "Is it a…?", then the magician asks him */
function Shadow({ d, api }: Props<'shadow'>) {
  const s = useScript();
  const [n, setN] = useState(0);
  const [out, setOut] = useState<string[]>([]);
  const [misses, setMisses] = useState(0);
  const [lit, setLit] = useState(false);
  const r = d.rounds[n];
  const isIt = r.turn === 'host';
  useEffect(() => {
    setOut([]); setMisses(0); setLit(false);
    s.run(async (go) => {
      if (n < 2) await go(api.host(isIt ? MSAY.shadowTurn : MSAY.shadow));
      if (isIt) await go(api.host(r.q!));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  const light = async (go: <T>(p: Promise<T>) => Promise<T>) => {
    setLit(true);
    sfx.yay();
    api.record(r.card, !misses && !out.length);
    await go(api.kid(r.is, true));
    await go(wait(700));
    if (n + 1 < d.rounds.length) setN(n + 1); else api.done();
  };
  const ask = (name: string) => {
    if (!s.free()) return;
    s.run(async (go) => {
      await go(api.kid(r.options.find((o) => o.name === name)!.q));
      if (name !== r.name) { setOut((o) => [...o, name]); sfx.oops(); await go(api.host(MSAY.no)); return; }
      await go(api.host(MSAY.yes));
      await light(go);
    });
  };
  const answer = (yes: boolean) => {
    if (!s.free()) return;
    s.run(async (go) => {
      if (yes !== r.right) { setMisses((m) => m + 1); sfx.oops(); await go(api.host(MUM.oops)); await go(api.host(r.q!)); return; }
      await go(api.kid(yes ? MSAY.yes : MSAY.no));
      await light(go);
    });
  };
  return (
    <>
      {createPortal(<div className={`screen9 ${lit ? 'lit' : ''}`}><motion.div key={n} initial={{ scale: 1.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.8 }}><Pic k={r.art} /></motion.div></div>, api.stage)}
      {isIt ? (
        <Panel q="🎩 Yes or no?" hear={() => { if (s.free()) s.run((go) => go(api.host(r.q!))); }}>
          <div className="acts n2">
            {[true, false].map((y) => <motion.button key={String(y)} aria-label={y ? 'yes' : 'no'} className="actb yes9" {...nudge} {...wobble(misses > 1 && y === r.right)} onClick={() => answer(y)}>{y ? '👍' : '👎'}</motion.button>)}
          </div>
        </Panel>
      ) : (
        <Panel q="❓ Tap to ask: is it a…?">
          <div className="acts n3">
            {r.options.map((o) => <motion.button key={n + o.name} aria-label={o.name} className={`actb ${out.includes(o.name) ? 'gone' : ''}`} {...nudge} onClick={() => ask(o.name)}><Pic k={o.art} /></motion.button>)}
          </div>
        </Panel>
      )}
    </>
  );
}

/** friends fly by the balloon and say something; tap the answers to hear them, choose, then say it */
function ReplyGame({ d, api }: Props<'reply'>) {
  const s = useScript();
  const [n, setN] = useState(0);
  const [sel, setSel] = useState(-1);
  const [misses, setMisses] = useState(0);
  const [phase, setPhase] = useState<'pick' | 'say'>('pick');
  const r = d.rounds[n];
  const order = useMemo(() => shuffle([0, 1, 2]), [n]); // eslint-disable-line react-hooks/exhaustive-deps
  const up = n / d.rounds.length;
  const speak = () => say(r.say, { voice: r.voice });
  useEffect(() => {
    setSel(-1); setMisses(0); setPhase('pick');
    s.run(async (go) => { if (!n) await go(api.host(MSAY.reply)); await go(wait(500)); await go(speak()); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  const listen = (i: number) => {
    if (!s.free() || phase !== 'pick') return;
    sfx.pop();
    setSel(i);
    say(r.replies[i][0], { voice: 'kid' });
  };
  const choose = () => {
    if (!s.free() || sel < 0) return;
    s.run(async (go) => {
      if (sel) { setMisses((m) => m + 1); setSel(-1); sfx.oops(); await go(api.host(MUM.oops)); await go(speak()); return; }
      sfx.yay();
      await go(say(pick(PRAISE)));
      setPhase('say');
      await go(api.host(MSAY.replyNow));
    });
  };
  const said = () => s.run(async (go) => {
    sfx.whoosh();
    await go(api.kid(r.replies[0][0], true));
    if (n + 1 < d.rounds.length) { setN(n + 1); return; }
    await go(api.host(MSAY.replyEnd));
    api.done();
  });
  return (
    <>
      {createPortal(<>
        <motion.div className="sun9" animate={{ top: `${-34 + up * 40}%` }}>☀️</motion.div>
        {[0, 1, 2].map((i) => <motion.i key={i} className="cloud9" style={{ left: `${24 + i * 20}%` }} animate={{ top: [`${-20 + i * 18}%`, `${70 + i * 18}%`] }} transition={{ duration: 6 + i * 2, repeat: Infinity, ease: 'linear' }}>☁️</motion.i>)}
        <motion.div key={n} className="flyer9" initial={{ x: 260 }} animate={{ x: 0, y: [0, -8] }} transition={{ x: { duration: 0.9 }, y: { duration: 1.2, repeat: Infinity, repeatType: 'mirror' } }}>
          <Pic k={`${r.who}-${phase === 'say' ? 'cheer' : 'talk'}`} />{r.pic && <span><Pic k={r.pic} /></span>}
        </motion.div>
        <div className="said9">{r.say}</div>
      </>, api.stage)}
      {phase === 'pick' ? (
        <Panel q="💬 What do you say?">
          <div className="acts n3">
            {order.map((i) => <motion.button key={`${n}-${i}`} aria-label={r.replies[i][0]} className={`actb say9 ${sel === i ? 'on8' : ''}`} {...nudge} {...wobble(misses > 1 && i === 0)} onClick={() => listen(i)}>{r.replies[i][1]}<b>🔊</b></motion.button>)}
          </div>
          <div className="actions">
            <Big kind="soft" onClick={() => { if (s.free()) s.run((go) => go(speak())); }}>👂 Again</Big>
            <Big disabled={sel < 0 || s.busy} onClick={choose}>✅ This one!</Big>
          </div>
        </Panel>
      ) : (
        <Panel q="🎤 Say it!">
          <Mic disabled={s.busy} onSaid={said} help={() => { if (s.free()) s.run((go) => go(api.kid(r.replies[0][0]))); }} />
          <div className="actions"><Big kind="soft" onClick={() => { if (s.free()) s.run((go) => go(api.kid(r.replies[0][0]))); }}>💡 Leo helps</Big></div>
        </Panel>
      )}
    </>
  );
}

/** the same picture now and yesterday; the photos land in an album he can tap afterwards */
function Album({ d, api }: Props<'album'>) {
  const [open, setOpen] = useState(false);
  const g = useRounds(d.rounds, api, MSAY.album, { by: 'kid', end: async () => { setOpen(true); await api.host(MSAY.albumEnd); } });
  const [lit, setLit] = useState('');
  const got = d.rounds.slice(0, g.n + (g.won ? 1 : 0));
  const key = (r: { past: boolean; art: string }) => `${r.past ? 'was' : 'now'}:${r.art}`;
  if (open) return (
    <Panel q="📖 Our photo album!">
      <div className="acts n3">
        {d.rounds.map((r) => <motion.button key={r.card} aria-label="photo" className={`actb ${lit === r.card ? 'on8' : ''}`} {...nudge} onClick={() => { sfx.pop(); setLit(r.card); say(text(r.s), { voice: 'kid' }); }}><Pic k={key(r)} /></motion.button>)}
      </div>
      <div className="actions"><Big onClick={api.done}>➡️ Next</Big></div>
    </Panel>
  );
  return (
    <>
      {createPortal(<div className="book9">{got.map((r) => <motion.span key={r.card} initial={{ scale: 3, y: 90 }} animate={{ scale: 1, y: 0 }}><Pic k={key(r)} /></motion.span>)}</div>, api.stage)}
      <Panel q="📷 Now, or yesterday?" hear={g.hear}>
        <div className="acts n2 when9">
          {[false, true].map((past) => <motion.button key={`${g.n}${past}`} aria-label={past ? 'yesterday' : 'now'} className="actb" {...nudge} {...wobble(g.hint && past === g.r.past)} onClick={() => g.answer(past === g.r.past)}><Pic k={`${past ? 'was' : 'now'}:${g.r.art}`} /><b>{past ? '📖' : '☀️'}</b></motion.button>)}
        </div>
      </Panel>
    </>
  );
}

/** three pictures on the road tell a trip: first the host's, then his own, in his own voice */
function Trip({ d, api }: Props<'trip'>) {
  const s = useScript();
  const [own, setOwn] = useState(false);
  const [trail, setTrail] = useState<Stop[]>([]);
  const [misses, setMisses] = useState(0);
  const [lit, setLit] = useState(-1);
  const at = trail.length;
  const Q = [MSAY.tripFree, MSAY.tripAte, MSAY.tripSaw];
  const begin = (mine: boolean) => s.run(async (go) => {
    setOwn(mine); setTrail([]); setMisses(0);
    if (!mine) await go(api.host(MSAY.trip));
    await go(api.host(mine ? Q[0] : d.host[0].s));
  });
  useEffect(() => { begin(false); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const choose = (x: Stop) => {
    if (!s.free() || at > 2) return;
    s.run(async (go) => {
      if (!own && x !== d.host[at]) { setMisses((m) => m + 1); sfx.oops(); await go(api.host(MUM.oops)); await go(api.host(d.host[at].s)); return; }
      sfx.pop();
      setTrail([...trail, x]);
      if (own) await go(api.kid(x.s, true));
      else { api.record(x.card, !misses); sfx.yay(); await go(say(pick(PRAISE))); }
      setMisses(0);
      if (at < 2) { await go(api.host(own ? Q[at + 1] : d.host[at + 1].s)); return; }
      if (!own) { await go(wait(700)); begin(true); return; }
      await go(api.host(MSAY.tripTell));
    });
  };
  const help = () => { if (s.free()) s.run(async (go) => { for (let i = 0; i < 3; i++) { setLit(i); await go(api.kid(trail[i].s)); } setLit(-1); }); };
  const told = () => s.run(async (go) => { sfx.yay(); await go(api.host(MSAY.tripEnd)); await go(wait(400)); api.done(); });
  return (
    <>
      {createPortal(<div className="trail9">{[0, 1, 2].map((i) => <motion.span key={`${own}${i}`} className={lit === i ? 'on8' : ''} animate={{ scale: trail[i] ? 1 : 0.6 }}>{trail[i] ? <Pic k={trail[i].art} /> : ['🧭', '🍽️', '👀'][i]}</motion.span>)}</div>, api.stage)}
      {at < 3 ? (
        <Panel q={own ? '🎒 Your trip! You choose!' : '👂 Listen to the trip!'} hear={() => { if (s.free()) s.run((go) => go(api.host(own ? Q[at] : d.host[at].s))); }}>
          <div className="acts n3">{d.stops[at].map((x) => <motion.button key={x.card} aria-label={x.name} className="actb" {...nudge} {...wobble(!own && misses > 1 && x === d.host[at])} onClick={() => choose(x)}><Pic k={x.art} /></motion.button>)}</div>
        </Panel>
      ) : (
        <Panel q="🎤 Tell your trip!">
          <Mic disabled={s.busy} secs={16} onSaid={told} help={help} />
          <div className="actions"><Big kind="soft" onClick={help}>💡 Leo helps</Big></div>
        </Panel>
      )}
    </>
  );
}

/** the front camera in a round window: only shown on this screen, never recorded */
function Me({ onFail }: { onFail: () => void }) {
  const v = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    let stream: MediaStream | null = null, gone = false;
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'user' } }).then((x) => {
      if (gone) { x.getTracks().forEach((t) => t.stop()); return; }
      stream = x;
      if (v.current) { v.current.srcObject = x; v.current.play().catch(() => {}); }
    }).catch(onFail) ?? onFail();
    return () => { gone = true; stream?.getTracks().forEach((t) => t.stop()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <video ref={v} className="me9" autoPlay playsInline muted />;
}

/** he is the news reader; afterwards his own show is played */
function News({ d, api }: Props<'news'>) {
  const s = useScript();
  const [n, setN] = useState(0);
  const [clips, setClips] = useState<(string | null)[]>([]);
  const [show, setShow] = useState(false);
  const [page, setPage] = useState(0);
  const [cam, setCam] = useState(false);
  const r = d.rounds[n];
  useEffect(() => { s.run((go) => go(api.host(n ? MSAY.newsNext : MSAY.news))); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [n]);
  const said = (url: string | null) => {
    if (!s.free()) return;
    const all = [...clips, url];
    setClips(all);
    api.record(r.card, true);
    if (n + 1 < d.rounds.length) { sfx.yay(); setN(n + 1); return; }
    s.run(async (go) => {
      setShow(true);
      await go(api.host(MSAY.newsShow));
      sfx.drum();
      for (let i = 0; i < d.rounds.length; i++) {
        setPage(i);
        await go(wait(500));
        if (all[i]) await go(playVoice(all[i]!, 12)); else await go(api.kid(d.rounds[i].s));
      }
      sfx.yay();
      await go(api.host(MSAY.newsEnd));
      await go(wait(600));
      api.done();
    });
  };
  return (
    <>
      {createPortal(<div className={`tv9 ${show ? 'on' : ''}`}>
        <motion.div key={`${n}${show}${page}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }}><Pic k={show ? d.rounds[page].art : r.art} /></motion.div>
        {cam ? <Me onFail={() => setCam(false)} /> : <span className="me9 leo"><Pic k="people/leo-stand" /></span>}
        <b>● LIVE</b><em>{'★ '.repeat(12)}</em>
      </div>, api.stage)}
      {show ? <Panel q="📺 Your own news!" /> : (
        <Panel q="📺 Tell the news!">
          <Mic key={n} disabled={s.busy} replay={false} onSaid={said} help={() => { if (s.free()) s.run((go) => go(api.kid(r.s))); }} />
          <div className="actions">
            <Big kind="soft" onClick={() => { if (s.free()) s.run((go) => go(api.kid(r.s))); }}>💡 Leo helps</Big>
            <Big kind="soft" onClick={() => setCam(!cam)}>{cam ? '🙈 Hide me' : '🤳 Me on TV'}</Big>
          </div>
        </Panel>
      )}
    </>
  );
}

/** rub a ball with the finger until the fog is gone, then tap the right one */
function Ball({ art, right, onPick, label }: { art: string; right: boolean; onPick: () => void; label: string }) {
  const [fog, setFog] = useState(1);
  const last = useRef<[number, number] | null>(null);
  // was it already clear when the finger came down? (so the end of a rub is not a choice)
  const clear = useRef<boolean | null>(null);
  const rub = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && !e.buttons) return;
    const p: [number, number] = [e.clientX, e.clientY];
    if (last.current) { const far = Math.hypot(p[0] - last.current[0], p[1] - last.current[1]); setFog((f) => Math.max(0, f - far / 260)); }
    last.current = p;
  };
  return (
    <motion.button aria-label={label} className={`orb9 ${fog < 0.2 ? 'clear' : ''}`} {...wobble(right)} onPointerDown={() => { last.current = null; clear.current = fog < 0.2; }} onPointerMove={rub}
      onClick={() => { const ok = clear.current ?? fog < 0.2; clear.current = null; if (ok) onPick(); else { sfx.tap(); setFog((f) => Math.max(0, f - 0.4)); } }}>
      <span><Pic k={art} /></span><i style={{ opacity: fog < 0.2 ? 0 : fog }}>{fog > 0.7 ? '👆' : ''}</i>
    </motion.button>
  );
}
function Crystal({ d, api }: Props<'crystal'>) {
  const g = useRounds(d.rounds, api, MSAY.crystal, { say: (r) => r.say });
  const right = g.r.options.find((o) => o.id === g.r.answer)!;
  return (
    <>
      {createPortal(<motion.div className="clue8 wide" animate={{ scale: g.won ? 1.1 : 1 }}><Pic k={g.won ? `will:${right.art}` : 'will:owl/think'} /></motion.div>, api.stage)}
      <Panel q="🔮 Rub the fog away!" hear={g.hear}>
        <div className="orbs9">{g.r.options.map((o) => <Ball key={`${g.n}${o.id}`} label={o.id} art={o.art} right={g.hint && o.id === g.r.answer} onPick={() => g.answer(o.id === g.r.answer)} />)}</div>
      </Panel>
    </>
  );
}

const WHEN = [['📖', 'yesterday'], ['☀️', 'now'], ['🌙', 'tomorrow']];
const FRAME = ['was', 'now', 'will'];
/** a big lever with three places */
function Lever({ at, onPull, hint }: { at: number; onPull: (i: number) => void; hint?: number }) {
  const track = useRef<HTMLDivElement>(null);
  return (
    <div className="lever9" ref={track}>
      {WHEN.map(([icon, name], i) => <motion.button key={name} aria-label={name} {...wobble(hint === i)} onClick={() => onPull(i)}>{icon}</motion.button>)}
      <motion.i drag="x" dragConstraints={track} dragElastic={0} dragSnapToOrigin={false} animate={{ left: at < 0 ? '50%' : `${16.7 + at * 33.3}%`, x: 0 }} onDragEnd={(_, p) => { const box = track.current!.getBoundingClientRect(); onPull(Math.max(0, Math.min(2, Math.floor(((p.point.x - window.scrollX - box.left) / box.width) * 3)))); }} />
    </div>
  );
}
/** hear a sentence and pull the lever to its time; then he drives and talks */
function TimeMachine({ d, api }: Props<'time'>) {
  const s = useScript();
  const [at, setAt] = useState(-1);
  const [free, setFree] = useState(false);
  const [pic, setPic] = useState(-1);
  const [trips, setTrips] = useState(0);
  const [talk, setTalk] = useState(false);
  const g = useRounds(d.rounds, api, MSAY.time, { by: 'kid', end: async () => { setAt(-1); setFree(true); await s.run((go) => go(api.host(MSAY.timeFree))); } });
  useEffect(() => { if (!free) setAt(-1); }, [g.n, g.misses, free]);
  const pull = (i: number) => {
    if (!free) { if (g.busy) return; sfx.whoosh(); setAt(i); g.answer(i === g.r.when); return; }
    if (!s.free() || pic < 0 || talk) return;
    sfx.whoosh();
    setAt(i);
    s.run(async (go) => { await go(wait(500)); await go(api.kid(d.free[pic].all[i], true)); setTalk(true); await go(api.host(MSAY.timeNow)); });
  };
  const said = () => s.run(async (go) => {
    sfx.yay();
    await go(say(pick(PRAISE)));
    if (trips) { api.done(); return; }
    setTrips(1); setTalk(false); setPic(-1); setAt(-1);
  });
  const art = free ? (pic < 0 ? '' : d.free[pic].art) : g.r.art;
  return (
    <>
      {createPortal(<>
        <div className={`sky9 w${at}`} />
        <motion.div className="gate9" animate={{ rotate: at < 0 ? 0 : [0, 360] }} transition={{ duration: 0.6 }}><i />{art && <motion.span key={`${art}${at}`} initial={{ scale: 0.2 }} animate={{ scale: 1 }}><Pic k={at < 0 ? art : `${FRAME[at]}:${art}`} /></motion.span>}</motion.div>
      </>, api.stage)}
      {talk ? <Panel q="🎤 Say it!"><Mic disabled={s.busy} onSaid={said} help={() => { if (s.free()) s.run((go) => go(api.kid(d.free[pic].all[at]))); }} /><div className="actions"><Big kind="soft" onClick={() => { if (s.free()) s.run((go) => go(api.kid(d.free[pic].all[at]))); }}>💡 Leo helps</Big></div></Panel> : (
        <Panel q={free ? (pic < 0 ? '🖼️ Pick a picture!' : '🕹️ Pull the lever!') : '🕹️ Pull the lever!'} hear={free ? undefined : g.hear}>
          {free && <div className="acts n3">{d.free.map((x, i) => <motion.button key={x.art} aria-label={`picture ${i + 1}`} className={`actb ${pic === i ? 'on8' : ''}`} {...nudge} onClick={() => { if (s.free()) { sfx.pop(); setPic(i); } }}><Pic k={x.art} /></motion.button>)}</div>}
          {(!free || pic >= 0) && <Lever at={at} onPull={pull} hint={!free && g.hint ? g.r.when : undefined} />}
        </Panel>
      )}
    </>
  );
}

/** patients come in one by one and say why; the child finds what helps */
function Doctor({ d, api }: Props<'doctor'>) {
  const s = useScript();
  const [n, setN] = useState(0);
  const [misses, setMisses] = useState(0);
  const [well, setWell] = useState(false);
  const p = d.patients[n];
  const opts = useMemo(() => shuffle([...shuffle(d.cures.filter((c) => c.name !== p.cure)).slice(0, 2), d.cures.find((c) => c.name === p.cure)!]), [n]); // eslint-disable-line react-hooks/exhaustive-deps
  const speak = () => say(p.why, { voice: p.voice });
  useEffect(() => {
    setMisses(0); setWell(false);
    s.run(async (go) => { if (!n) await go(api.host(MSAY.doctor)); await go(wait(700)); await go(speak()); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  const cure = (name: string) => {
    if (!s.free()) return;
    s.run(async (go) => {
      if (name !== p.cure) { setMisses((m) => m + 1); sfx.oops(); await go(api.host(MUM.oops)); await go(speak()); return; }
      sfx.pop();
      await go(api.kid(p.give));
      setWell(true);
      sfx.yay();
      await go(say(p.thanks, { voice: p.voice }));
      await go(wait(500));
      if (n + 1 < d.patients.length) { setN(n + 1); return; }
      await go(api.host(MSAY.doctorEnd));
      api.done();
    });
  };
  const art = d.cures.find((c) => c.name === p.cure)!.art;
  return (
    <>
      {createPortal(<>
        <motion.div key={n} className="sick9" initial={{ x: -170 }} animate={{ x: 0, y: well ? [0, -12] : 0 }} transition={{ x: { duration: 0.9 }, y: { duration: 0.3, repeat: well ? Infinity : 0, repeatType: 'mirror' } }}>
          <Pic k={`${p.who}-${well ? 'cheer' : 'wow'}`} />{well && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}><Pic k={art} /></motion.span>}
        </motion.div>
        <div className="said9">{well ? p.thanks : p.why}</div>
      </>, api.stage)}
      <Panel q="🩺 What can help?" hear={() => { if (s.free()) s.run((go) => go(speak())); }}>
        <div className="acts n3">{opts.map((c) => <motion.button key={n + c.name} aria-label={c.name} className="actb" {...nudge} {...wobble(misses > 1 && !well && c.name === p.cure)} onClick={() => cure(c.name)}><Pic k={c.art} /></motion.button>)}</div>
      </Panel>
    </>
  );
}

/** three mixed-up pictures become a film; at the end he tells it */
function Order({ d, api }: Props<'order'>) {
  const s = useScript();
  const [n, setN] = useState(0);
  const [k, setK] = useState(0);
  const [misses, setMisses] = useState(0);
  const [lit, setLit] = useState(-1);
  const [tell, setTell] = useState(false);
  const steps = d.rounds[n];
  const mixed = useMemo(() => { let m = shuffle([0, 1, 2]); if (m.every((x, i) => x === i)) m = [2, 0, 1]; return m; }, [n]); // eslint-disable-line react-hooks/exhaustive-deps
  const Q = [MSAY.order1, MSAY.order2, MSAY.order3];
  useEffect(() => {
    setK(0); setMisses(0); setLit(-1); setTell(false);
    s.run(async (go) => { if (!n) await go(api.host(MSAY.order)); await go(api.host(Q[0])); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  const film = async (go: <T>(p: Promise<T>) => Promise<T>) => { for (let i = 0; i < 3; i++) { setLit(i); await go(api.kid(steps[i].s)); } setLit(-1); };
  const tap = (i: number) => {
    if (!s.free()) return;
    s.run(async (go) => {
      if (i !== k) { setMisses((m) => m + 1); sfx.oops(); await go(api.host(Q[k])); return; }
      sfx.pop();
      setK(k + 1);
      api.record(steps[i].card, !misses);
      setMisses(0);
      await go(api.kid(steps[i].s));
      if (k < 2) { await go(api.host(Q[k + 1])); return; }
      sfx.yay();
      await go(api.host(MSAY.orderFilm));
      await film(go);
      setTell(true);
      await go(api.host(MSAY.orderTell));
    });
  };
  const told = () => s.run(async (go) => {
    sfx.yay();
    if (n + 1 < d.rounds.length) { await go(say(pick(PRAISE))); setN(n + 1); return; }
    await go(api.host(MSAY.orderEnd));
    api.done();
  });
  return (
    <>
      {createPortal(<div className="film9">{[0, 1, 2].map((i) => <motion.span key={`${n}${i}`} className={lit === i ? 'on8' : ''} animate={{ scale: lit === i ? 1.18 : 1 }}>{i < k ? <Pic k={steps[i].art} /> : <b>{i + 1}</b>}</motion.span>)}</div>, api.stage)}
      {tell ? (
        <Panel q="🎤 First, then, last!">
          <Mic disabled={s.busy} secs={16} onSaid={told} help={() => { if (s.free()) s.run(film); }} />
          <div className="actions"><Big kind="soft" onClick={() => { if (s.free()) s.run(film); }}>💡 Leo helps</Big></div>
        </Panel>
      ) : (
        <Panel q={['🎬 What is first?', '🎬 And then?', '🎬 And last?', '🎬 Watch!'][k]}>
          <div className="acts n3">{mixed.map((i) => <motion.button key={`${n}${i}`} aria-label={steps[i].name} className={`actb ${i < k ? 'gone' : ''}`} {...nudge} {...wobble(misses > 1 && i === k)} onClick={() => tap(i)}><Pic k={steps[i].art.replace(/^step:\d\|/, '')} /></motion.button>)}</div>
        </Panel>
      )}
    </>
  );
}

/** a storybook: he chooses every page, then tells the story, and gets an audio book in his own voice */
function Tale({ d, api }: Props<'tale'>) {
  const s = useScript();
  const [book, setBook] = useState<Stop[]>([]);
  const [mode, setMode] = useState<'make' | 'tell' | 'play'>('make');
  const [page, setPage] = useState(0);
  const [clips, setClips] = useState<(string | null)[]>([]);
  const Q = [MSAY.tale, MSAY.tale2, MSAY.tale3, MSAY.tale4];
  useEffect(() => { s.run((go) => go(api.host(Q[0]))); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const opts = useMemo(() => d.pages.map((l) => shuffle(l).slice(0, 3)), [d]);
  const at = book.length;
  const choose = (x: Stop) => {
    if (!s.free()) return;
    s.run(async (go) => {
      sfx.pop();
      const all = [...book, x];
      setBook(all);
      setPage(all.length - 1);
      await go(api.host(x.s));
      if (all.length < d.pages.length) { await go(api.host(Q[all.length])); return; }
      await go(api.host(MSAY.taleEnd));
      setMode('tell');
      setPage(0);
      await go(api.host(MSAY.taleTell));
    });
  };
  const said = (url: string | null) => {
    if (!s.free()) return;
    const all = [...clips, url];
    setClips(all);
    api.record(book[page].card, true);
    sfx.whoosh();
    if (page + 1 < book.length) { setPage(page + 1); return; }
    s.run(async (go) => {
      setMode('play');
      setPage(0);
      await go(api.host(MSAY.talePlay));
      for (let i = 0; i < book.length; i++) { setPage(i); await go(wait(500)); if (all[i]) await go(playVoice(all[i]!, 12)); else await go(api.kid(book[i].s)); }
      sfx.yay();
      await go(api.host(MSAY.taleEnd));
      await go(wait(500));
      api.done();
    });
  };
  const cur = book[page];
  return (
    <>
      {createPortal(<div className="tale9">
        {cur ? <motion.div key={`${mode}${page}`} initial={{ rotateY: 90 }} animate={{ rotateY: 0 }} style={{ transformOrigin: '0 50%' }}><Pic k={cur.art} />{page > 0 && <span><Pic k={book[0].art} /></span>}{page > 2 && <span className="pal"><Pic k={book[2].art} /></span>}<b>{page + 1}</b></motion.div> : <em>📖</em>}
      </div>, api.stage)}
      {mode === 'make' ? (
        <Panel q={['🦸 Who?', '🏰 Where?', '👀 What did it see?', '🎉 What did they do?', '📖 The end!'][at]} hear={() => { if (s.free() && at < 4) s.run((go) => go(api.host(Q[at]))); }}>
          {at < d.pages.length && <div className="acts n3">{opts[at].map((x) => <motion.button key={x.card} aria-label={x.name} className="actb" {...nudge} onClick={() => choose(x)}><Pic k={x.art} /></motion.button>)}</div>}
        </Panel>
      ) : mode === 'tell' ? (
        <Panel q={`🎤 Page ${page + 1}: tell it!`}>
          <Mic key={page} disabled={s.busy} replay={false} secs={12} onSaid={said} help={() => { if (s.free()) s.run((go) => go(api.kid(cur.s))); }} />
          <div className="actions"><Big kind="soft" onClick={() => { if (s.free()) s.run((go) => go(api.kid(cur.s))); }}>💡 Leo helps</Big></div>
        </Panel>
      ) : <Panel q="🎧 Your own book!" />}
    </>
  );
}

/** the last day: friends ask, candles light up, he blows them out and gets his certificate */
function Party({ d, api }: Props<'party'>) {
  const s = useScript();
  const live = useLive();
  const [n, setN] = useState(0);
  const [lights, setLights] = useState(0);
  const [phase, setPhase] = useState<'talk' | 'blow' | 'paper'>('talk');
  const [blow, setBlow] = useState(0);
  const g = d.guests[n];
  const speak = (t: string) => say(t, { voice: g.voice });
  useEffect(() => { s.run(async (go) => { if (!n) await go(api.host(MSAY.party)); await go(wait(600)); await go(speak(g.turn.q)); }); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [n]);
  const said = () => s.run(async (go) => {
    sfx.yay();
    setLights(n + 1);
    await go(speak(g.turn.re));
    if (n + 1 < d.guests.length) { setN(n + 1); return; }
    setPhase('blow');
    await go(api.host(MSAY.partyWish));
  });
  const out = useRef(false);
  const finish = () => {
    if (out.current) return;
    out.current = true;
    setLights(0);
    s.run(async (go) => { sfx.yay(); await go(wait(900)); setPhase('paper'); await go(api.host(MSAY.partyEnd)); });
  };
  // blowing: a loud breath for about half a second
  useEffect(() => {
    if (phase !== 'blow' || s.busy) return;
    let off: (() => void) | null = null, gone = false, long = 0;
    listenBlow((v) => { if (!live.current) return; setBlow(v); long = v > 0.35 ? long + 1 : Math.max(0, long - 1); if (long > 5) finish(); }).then((f) => { if (gone) f?.(); else off = f; });
    return () => { gone = true; off?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, s.busy]);
  const puff = () => { if (phase !== 'blow' || !s.free()) return; sfx.tap(); if (lights > 1) setLights(lights - 1); else finish(); };
  const name = getProgress().name || 'Superstar';
  return (
    <>
      {createPortal(<>
        {phase === 'talk' && <motion.div key={n} className="guest9" initial={{ x: 220 }} animate={{ x: 0 }} transition={{ duration: 0.7 }}><Pic k={`${g.art}-${lights > n ? 'cheer' : 'talk'}`} /></motion.div>}
        <motion.button className={`cake9 ${phase !== 'talk' ? 'mid' : ''}`} aria-label="cake" onClick={puff} animate={{ x: blow * 8 }}>
          <Pic k="prop/bigcake" />{d.guests.map((_, i) => <i key={i} style={{ left: `${48 + (i - (d.guests.length - 1) / 2) * 11}%` }}>{i < lights && <motion.u animate={{ scaleY: [1, 1.25], rotate: [-6, 6 + blow * 40] }} transition={{ duration: 0.25, repeat: Infinity, repeatType: 'mirror' }} />}</i>)}
        </motion.button>
        {phase === 'paper' && <>
          <Confetti n={50} />
          <motion.span className="bal9" initial={{ y: 200 }} animate={{ y: [0, -8, 0] }} transition={{ duration: 2.4, repeat: Infinity }}><Pic k="prop/balloons" /></motion.span>
          <motion.span className="cup9" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 10 }}><Pic k="prop/trophy" /></motion.span>
        </>}
      </>, api.stage)}
      {phase === 'talk' && <Panel q="💬 Talk with your friend!">
        <Mic key={n} disabled={s.busy} onSaid={said} help={() => { if (s.free()) s.run((go) => go(api.kid(g.turn.hint))); }} />
        <div className="actions">
          <Big kind="soft" onClick={() => { if (s.free()) s.run((go) => go(speak(g.turn.q))); }}>🔊 Again</Big>
          <Big kind="soft" onClick={() => { if (s.free()) s.run((go) => go(api.kid(g.turn.hint))); }}>💡 Leo helps</Big>
        </div>
      </Panel>}
      {phase === 'blow' && <Panel q="🎂 Blow the candles out!"><div className="puff9">🌬️</div></Panel>}
      {phase === 'paper' && <Panel q="🏆 For you!">
        <motion.div className="paper9" initial={{ scale: 0, rotate: -8 }} animate={{ scale: 1, rotate: 0 }}>
          <small>★ Certificate ★</small><h3>{name}</h3><p>can speak English!</p><div><Pic k="owl/happy" /><span>40 days<br />{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span><Pic k="people/leo-jump" /></div>
        </motion.div>
        <div className="actions"><Big disabled={s.busy} onClick={api.done}>🎉 Hooray!</Big></div>
      </Panel>}
    </>
  );
}

export function MoreGame({ game, api }: { game: GameData; api: GameApi }) {
  switch (game.g) {
    case 'mine': return <Mine d={game} api={api} />;
    case 'museum': return <Museum d={game} api={api} />;
    case 'snow': return <Snow d={game} api={api} />;
    case 'shop': return <Shop d={game} api={api} />;
    case 'shadow': return <Shadow d={game} api={api} />;
    case 'reply': return <ReplyGame d={game} api={api} />;
    case 'album': return <Album d={game} api={api} />;
    case 'trip': return <Trip d={game} api={api} />;
    case 'news': return <News d={game} api={api} />;
    case 'crystal': return <Crystal d={game} api={api} />;
    case 'time': return <TimeMachine d={game} api={api} />;
    case 'doctor': return <Doctor d={game} api={api} />;
    case 'order': return <Order d={game} api={api} />;
    case 'tale': return <Tale d={game} api={api} />;
    case 'party': return <Party d={game} api={api} />;
    default: return null;
  }
}
