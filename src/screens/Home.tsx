import { motion } from 'motion/react';
import { useEffect } from 'react';
import { say } from '../engine/audio';
import { useProgress } from '../engine/store';
import { DAYS, PLAN, UNITS } from '../content/course';
import { L } from '../content/lines';
import { MAGIC } from '../content/magic';
import { Big, Owl, Pic } from '../ui/kit';
import { fetchLesson } from './SessionScreen';

export function Home({ onPlay, onVisit, onMagic, onStickers, onGrownups }: { onPlay: (dayId: string, fresh?: boolean) => void; onVisit: (dayId: string) => void; onMagic: (id: string) => void; onStickers: () => void; onGrownups: () => void }) {
  const p = useProgress();
  // the first lesson he has not played; when he has played them all: of those with a free talk, the one he played the longest ago
  const next = DAYS.find((d) => !p.done[d.id]) ?? DAYS.filter((d) => d.chat).reduce((a, b) => (p.done[b.id].at < p.done[a.id].at ? b : a));
  const doneCount = Object.keys(p.done).length;
  // friends he has met can be visited again for a little talk, newest first
  const friends = DAYS.filter((d) => d.chat && d.world && d.scene?.cast?.host.id !== 'mum' && p.done[d.id]).reverse();

  // he stopped in the middle of it: the big button goes on there
  const half = p.half[next.id];

  // the magic words he has learned, newest first
  const magic = MAGIC.filter((m) => p.magic[m.id]).reverse();

  useEffect(() => {
    if (p.lastDay) say(L.welcomeBack);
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
        {p.streak > 0 && <span className="pill flame">🔥 {p.streak}</span>}
        <button className="pill" onClick={onStickers}>⭐ {p.stickers.length}</button>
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
        <section className="friends">
          <b>💬 Talk with a friend</b>
          <div>
            {friends.map((d) => (
              <button key={d.id} aria-label={`Talk with ${d.scene!.cast!.host.id}`} onClick={() => onVisit(d.id)}>
                <Pic k={`people/${d.scene!.cast!.host.id}-stand`} />
              </button>
            ))}
          </div>
        </section>
      )}

      {magic.length > 0 && (
        <section className="friends whole9">
          <b>🪄 My magic words</b>
          <div>
            {magic.map((m) => <button key={m.id} aria-label={m.say} onClick={() => onMagic(m.id)}><Pic k={m.pic} /></button>)}
          </div>
        </section>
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
        <button className="link" onClick={onGrownups}>For grown-ups</button>
      </footer>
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
