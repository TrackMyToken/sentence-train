import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { stop } from '../engine/audio';
import { useAgain } from '../engine/idle';
import { askMic } from '../engine/mic';
import { getProgress, tell } from '../engine/store';
import { DAYS } from '../content/course';
import { gamesWith } from '../content/first';
import { friendName } from '../content/games';
import { L } from '../content/lines';
import { magicOf } from '../content/magic';
import type { Day } from '../content/types';
import { useSession } from '../games/common';
import { Big, Pic, wait } from '../ui/kit';

/*
 * What comes today. Every lesson has the same five parts in the same order, so he soon knows the way:
 * first what he remembers, then the story, the games, the magic words, and at the end he talks.
 */
export type Part = 'old' | 'story' | 'games' | 'magic' | 'talk';
export const WAY: { id: Part; icon: string; name: string }[] = [
  { id: 'old', icon: '🔁', name: 'Remember' },
  { id: 'story', icon: '📖', name: 'The new story' },
  { id: 'games', icon: '🎲', name: 'Games' },
  { id: 'magic', icon: '🪄', name: 'Magic words' },
  { id: 'talk', icon: '💬', name: 'Your turn to talk' },
];
const PART: Record<string, Part> = { recap: 'old', recall: 'old', late: 'old', friend: 'old', remember: 'old', intro: 'story', story: 'story', magic: 'magic', talk: 'talk', chat: 'talk', party: 'talk', news: 'talk' };
/** to which part a step belongs */
export const partOf = (step: string): Part | undefined => (step === 'hello' || step === 'reward' ? undefined : PART[step] ?? 'games');

/** the first page of a lesson: five pictures of today, and Hoot says them (all of them only the first times) */
export function Hello({ day, parts }: { day: Day; parts: Part[] }) {
  const { talk, done } = useSession();
  const [lit, setLit] = useState<Part | null>(null);
  const host = day.scene?.cast?.host.id, word = magicOf(day.n), before = DAYS.find((d) => d.n === day.n - 1);
  const free = !!day.chat && !!host;
  const what: Record<Part, { pic: string; line: string }> = {
    old: { pic: before?.sticker ?? 'icon/star', line: 'A few things from earlier days' },
    story: { pic: host ? `people/${host}-stand` : 'people/mum-stand', line: day.scene?.title ?? day.title },
    games: { pic: day.sticker, line: gamesWith(day) },
    magic: { pic: word?.pic ?? 'icon/star', line: `“${word?.say}”` },
    talk: { pic: free ? `people/${host}-talk` : 'people/leo-point', line: free ? `${friendName(day)} asks, your child answers` : 'Your child says it alone' },
  };
  useEffect(() => {
    let on = true;
    (async () => {
      const all = (getProgress().told.way ?? 0) < 2;
      if (!all && parts[0] === 'old') { setLit('old'); await talk(L.helloAgain, 'happy'); return; }
      if (!(await talk(L.hello, 'happy')) || !on) return;
      if (!all) return;
      for (const p of parts) {
        setLit(p);
        if (!(await talk(p === 'story' && p === parts[0] ? L.way.firstStory : L.way[p])) || !on) return;
        await wait(120);
        if (!on) return;
      }
      setLit(null);
      tell('way');
    })();
    return () => { on = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useAgain(() => talk(L.tapStart, 'happy'));
  return (
    <div className="step">
      <ol className="today9">
        {WAY.filter((w) => parts.includes(w.id)).map((w, i) => (
          <motion.li key={w.id} className={lit === w.id ? 'on' : ''} initial={{ x: i % 2 ? 60 : -60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1 + i * 0.12, type: 'spring', stiffness: 240, damping: 22 }}>
            <span><Pic k={what[w.id].pic} /><i>{w.icon}</i></span>
            <div><b>{w.name}</b><small>{what[w.id].line}</small></div>
          </motion.li>
        ))}
      </ol>
      <div className="actions"><Big onClick={async () => { stop(); await askMic(); done(); }}>{L.start} ▶</Big></div>
    </div>
  );
}
