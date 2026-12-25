import { motion } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';
import { canTalk, say } from '../engine/audio';
import { tell, useProgress } from '../engine/store';
import { DAYS, PLAN, UNITS } from '../content/course';
import { friendName } from '../content/games';
import { HELP, helpOf } from '../content/help';
import { L } from '../content/lines';
import { MAGIC } from '../content/magic';
import { Big, Owl, Pic, wait } from '../ui/kit';
import { Explain } from './Explain';
import { fetchLesson } from './SessionScreen';

type RowName = 'friends' | 'words';
/** a row of things he can do again: what it is, one line that says how, and a "?" with the whole explanation */
function Row({ name, onHelp, children }: { name: RowName; onHelp: (n: RowName) => void; children: ReactNode }) {
  const h = HELP[name];
  return (
    <section className={`friends ${name}`}>
      <header>
        <span><b>{h.icon} {h.title}</b><small>{h.sub}</small></span>
        <button className="what9" aria-label={`What is this? ${h.title}`} onClick={() => onHelp(name)}>?</button>
      </header>
      <div>{children}</div>
    </section>
  );
}
/** Hoot explains a new row once, and this hand shows it */
const Hand = () => <motion.i className="hand9" aria-hidden initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: [16, 0] }} transition={{ opacity: { duration: 0.2 }, y: { duration: 0.45, repeat: Infinity, repeatType: 'mirror' } }}>👆</motion.i>;

export function Home({ onPlay, onVisit, onMagic, onStickers, onGrownups }: { onPlay: (dayId: string, fresh?: boolean) => void; onVisit: (dayId: string) => void; onMagic: (id: string) => void; onStickers: () => void; onGrownups: () => void }) {
  const p = useProgress();
  // the first lesson he has not played; when he has played them all: of those with a free talk, the one he played the longest ago
  const next = DAYS.find((d) => !p.done[d.id]) ?? DAYS.filter((d) => d.chat).reduce((a, b) => (p.done[b.id].at < p.done[a.id].at ? b : a));
  const doneCount = Object.keys(p.done).length;
  // friends he has met can be visited again for a little talk, newest first
  const friends = DAYS.filter((d) => d.chat && d.world && d.scene?.cast?.host.id !== 'mum' && p.done[d.id]).reverse();

  // he stopped in the middle of it: the big button goes on there
  const half = p.half[next.id];

  // the magic words he has learned, newest first (and those of the days he played before they had any)
  const magic = MAGIC.filter((m, i) => p.magic[m.id] || p.done[DAYS[i]?.id]).reverse();

  const [hand, setHand] = useState<RowName | null>(null);
  const [help, setHelp] = useState<RowName | null>(null);

  useEffect(() => {
    let on = true;
    (async () => {
      // a row that is new for him: Hoot tells him once what he can do with it (one row at a time)
      const fresh = magic.length && !p.told.words ? 'words' : friends.length && !p.told.friends ? 'friends' : null;
      if (p.lastDay && !(await say(L.welcomeBack))) return;
      if (!on || !fresh || !canTalk()) return;
      setHand(fresh);
      tell(fresh);
      await say(fresh === 'words' ? L.rowWords : L.rowFriends);
      await wait(2500);
      if (on) setHand(null);
    })();
    return () => { on = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // the next lesson comes to the phone while the start page is open, so it plays without internet too
  useEffect(() => {
    const t = setTimeout(() => fetchLesson(next), 2500);
    return () => clearTimeout(t);
  }, [next]);

  let unit = 0;
  return (
    <div className="screen home">
      <header className="bar">
        <h1>Sentence Train</h1>
        {p.streak > 0 && <span className="pill flame"><b>🔥 {p.streak}</b><small>{p.streak > 1 ? 'days in a row' : 'day'}</small></span>}
        <button className="pill" aria-label="My stickers" onClick={onStickers}><b>{p.stickers.length ? <Pic k={p.stickers[p.stickers.length - 1]} /> : '⭐'} {p.stickers.length}</b><small>stickers</small></button>
      </header>

      <motion.section className="today" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <Owl mood="happy" talking={false} onClick={() => say(L.welcome)} />
        <div className="todaytext">
          <small>{p.name ? `Hi ${p.name}! ` : ''}Today · Day {next.n}</small>
          <b>{next.title}</b>
          {half && <span className="half9"><i style={{ width: `${(half.at / half.of) * 100}%` }} /></span>}
        </div>
        <Big onClick={() => onPlay(next.id)}>{half ? '▶ Go on' : '▶ Play'}</Big>
      </motion.section>
      {half && <button className="fresh9" onClick={() => onPlay(next.id, true)}>↺ Play it from the start</button>}

      {friends.length > 0 && (
        <Row name="friends" onHelp={setHelp}>
          {friends.map((d, i) => (
            <button key={d.id} className="pal9" aria-label={`Talk with ${friendName(d)}`} onClick={() => { tell('friends'); onVisit(d.id); }}>
              <span><Pic k={`people/${d.scene!.cast!.host.id}-stand`} /></span><b>{friendName(d)}</b>
              {hand === 'friends' && i === 0 && <Hand />}
            </button>
          ))}
        </Row>
      )}

      {magic.length > 0 && (
        <Row name="words" onHelp={setHelp}>
          {magic.map((m, i) => (
            <button key={m.id} className="wcard9" aria-label={m.say} onClick={() => { tell('words'); onMagic(m.id); }}>
              <span><Pic k={m.pic} /></span><b>{m.say}</b>
              {!p.magic[m.id] && <em>New</em>}
              {hand === 'words' && i === 0 && <Hand />}
            </button>
          ))}
        </Row>
      )}

      <div className="path">
        {PLAN.map((d, i) => {
          const built = DAYS.find((x) => x.n === i + 1);
          const res = built && p.done[built.id];
          const isNext = built && built.id === next.id && !res;
          const head = d.unit !== unit ? UNITS[d.unit - 1] : null;
          unit = d.unit;
          const side = Math.sin(i * 0.9) * 28;
          return (
            <div key={i}>
              {head && <div className="unit" style={{ background: head.colour }}>Unit {head.n} · {head.title}</div>}
              <div className="stop" style={{ transform: `translateX(${side}%)` }}>
                <motion.button
                  className={`node ${res ? 'done' : isNext ? 'next' : built ? 'open' : 'locked'} ${d.title === 'Review' ? 'review' : ''}`}
                  style={{ ['--c' as string]: UNITS[d.unit - 1].colour }}
                  animate={isNext ? { scale: [1, 1.08, 1] } : {}}
                  transition={{ repeat: Infinity, duration: 1.4 }}
                  disabled={!built}
                  onClick={() => built && onPlay(built.id)}
                >
                  {res ? '★'.repeat(res.stars) : d.title === 'Review' ? '🔁' : i + 1}
                  {built && p.half[built.id] && <span className="half9"><i style={{ width: `${(p.half[built.id].at / p.half[built.id].of) * 100}%` }} /></span>}
                </motion.button>
                <span className="nodelabel">{built ? d.title : `${d.title} · soon`}</span>
              </div>
            </div>
          );
        })}
      </div>

      <footer className="homefoot">
        <span>{doneCount} of {PLAN.length} days</span>
        <button className="link" onClick={onGrownups}>For grown-ups: what is what?</button>
      </footer>
      {help && <Explain help={helpOf(help)} go="Okay" onGo={() => setHelp(null)} />}
    </div>
  );
}

export function Stickers({ onBack }: { onBack: () => void }) {
  const p = useProgress();
  const slots = Math.max(12, p.stickers.length);
  return (
    <div className="screen stickers">
      <header className="bar">
        <button className="round" onClick={onBack} aria-label="Back">←</button>
        <h1>My stickers</h1>
      </header>
      <div className="book">
        {Array.from({ length: slots }, (_, i) => (
          <div key={i} className="slot">{p.stickers[i] ? <Pic k={p.stickers[i]} /> : <span>?</span>}</div>
        ))}
      </div>
    </div>
  );
}
