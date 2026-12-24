import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { busy, say, sayName, stop } from '../engine/audio';
import { stayAwake } from '../engine/mirror';
import { getProgress, markPlayedToday, update, useProgress } from '../engine/store';
import { DAYS } from '../content/course';
import { L, PRAISE } from '../content/lines';
import type { Card, Day, Episode, SceneStory } from '../content/types';
import { boardEpisode, buildEpisode, catchEpisode, chantEpisode, coachEpisode, echoEpisode, findEpisode, hideEpisode, judgeEpisode, draw, faceEpisode, mysteryEpisode, paintEpisode, popEpisode, snapEpisode, sortEpisode, talkEpisode } from '../content/practice';
import { blankEpisode, busEpisode, chatEpisode, countEpisode, fishEpisode, machineEpisode, missingEpisode, detectEpisode, doitEpisode, lunchEpisode, mapEpisode, memoryEpisode, putEpisode, serveEpisode, spotEpisode, tasteEpisode, torchEpisode } from '../content/games';
import { flowOf, moveEpisode } from '../content/moves';
import { friendTurns, isMore, moreEpisode } from '../content/more';
import { EXTRA, titleOf } from '../content/titles';
import { ScenePlayer } from '../games/ScenePlayer';
import { Chant, Echo, Intro, Story } from '../games/Learn';
import { Find, Silly, Talk, Train } from '../games/Play';
import { Session, useSession as useSessionApi, type SessionApi, type StepResult } from '../games/common';
import { Big, Confetti, OwlSays, Pic, pick, shuffle, type Mood } from '../ui/kit';

type Step =
  | { k: 'intro' }
  | { k: 'recap'; card: Card; others: Card[] }
  | { k: 'story' }
  | { k: 'echo'; cards: Card[]; extra?: boolean }
  | { k: 'chant' }
  | { k: 'find'; card: Card; others: Card[] }
  | { k: 'train'; card: Card }
  | { k: 'silly'; card: Card; shown: Card['s'] }
  | { k: 'talk'; cards: Card[] }
  | { k: 'scene'; story: SceneStory; label: string; caption: string; extra?: boolean }
  | { k: 'reward' };

const others = (pool: Card[], c: Card, n: number) => shuffle(pool.filter((x) => x.s.id !== c.s.id && x.group === c.group)).slice(0, n);

/** today's lesson: a fixed teaching arc with games drawn fresh each time */
function plan(day: Day): Step[] {
  const cards = draw(day.cards);
  const steps: Step[] = [{ k: 'intro' }];
  // recap: earlier days' sentences he missed most, then random ones
  // (review days repeat earlier cards: keep each once)
  const earlier = [...new Map(DAYS.filter((d) => d.n < day.n).flatMap((d) => d.cards).map((c) => [c.id, c])).values()];
  if (earlier.length) {
    const seen = getProgress().seen;
    const ranked = shuffle(earlier).sort((a, b) => (seen[b.id]?.miss || 0) - (seen[a.id]?.miss || 0));
    ranked.slice(0, 3).forEach((c) => steps.push({ k: 'recap', card: c, others: others(earlier, c, 2) }));
  }
  // a friend from an earlier day drops in with one of their questions: talking comes back every day
  const friends = friendTurns(DAYS.filter((d) => d.n < day.n && d.n >= day.n - 8));
  if (friends.length) {
    const f = pick(friends);
    steps.push({ k: 'scene', label: 'friend', caption: EXTRA.friend, story: chatEpisode({ ...f.day, chat: [f.turn] }, f.day.world!) });
  }
  if (day.world) {
    // the whole lesson happens in the day's place, with Leo and Mum
    const w = day.world;
    const sc = (story: SceneStory, label: Episode): Step => ({ k: 'scene', story, label, caption: titleOf(label, day) });
    const make: Partial<Record<Episode, () => Step>> = {
      echo: () => sc(echoEpisode(cards.slice(0, 3), w), 'echo'),
      chant: () => sc(chantEpisode(day, w), 'chant'),
      find: () => sc(findEpisode(day, w), 'find'),
      build: () => sc(buildEpisode(day, w), 'build'),
      judge: () => sc(judgeEpisode(day, w), 'judge'),
      talk: () => sc(talkEpisode(day, w, day.n > 20 ? 3 : 4), 'talk'),
      mystery: () => sc(mysteryEpisode(day, w), 'mystery'),
      catch: () => sc(catchEpisode(day, w), 'catch'),
      sort: () => sc(sortEpisode(day, w), 'sort'),
      snap: () => sc(snapEpisode(day, w), 'snap'),
      paint: () => sc(paintEpisode(day, w), 'paint'),
      face: () => sc(faceEpisode(day, w), 'face'),
      hide: () => sc(hideEpisode(day, w), 'hide'),
      board: () => sc(boardEpisode(day, w), 'board'),
      coach: () => sc(coachEpisode(day, w), 'coach'),
      spot: () => sc(spotEpisode(day, w), 'spot'),
      serve: () => sc(serveEpisode(day, w), 'serve'),
      map: () => sc(mapEpisode(day, w), 'map'),
      taste: () => sc(tasteEpisode(day, w), 'taste'),
      lunch: () => sc(lunchEpisode(day, w), 'lunch'),
      doit: () => sc(doitEpisode(day, w), 'doit'),
      move: () => sc(moveEpisode(day, w), 'move'),
      memory: () => sc(memoryEpisode(day, w), 'memory'),
      put: () => sc(putEpisode(day, w), 'put'),
      torch: () => sc(torchEpisode(day, w), 'torch'),
      detect: () => sc(detectEpisode(day, w), 'detect'),
      blank: () => sc(blankEpisode(day, w), 'blank'),
      count: () => sc(countEpisode(day, w), 'count'),
      machine: () => sc(machineEpisode(day, w), 'machine'),
      bus: () => sc(busEpisode(day, w), 'bus'),
      fish: () => sc(fishEpisode(day, w), 'fish'),
      missing: () => sc(missingEpisode(day, w), 'missing'),
      chat: () => sc(chatEpisode(day, w), 'chat'),
      pop: () => sc(popEpisode(day, w), 'pop'),
    };
    steps.push({ k: 'story' }, ...flowOf(day).map((e) => (isMore(e) ? sc(moreEpisode(e, day, w), e) : make[e]!())), { k: 'reward' });
    return steps;
  }
  steps.push({ k: 'story' }, { k: 'echo', cards: cards.slice(0, 3) }, { k: 'chant' });
  const playCards = shuffle(day.cards);
  const at = (i: number) => playCards[i % playCards.length];
  steps.push(
    { k: 'find', card: at(0), others: others(day.cards, at(0), 2) },
    { k: 'train', card: at(1) },
    { k: 'silly', card: at(2), shown: Math.random() < 0.5 ? at(2).s : others(day.cards, at(2), 1)[0].s },
    { k: 'find', card: at(3), others: others(day.cards, at(3), 2) },
    { k: 'train', card: at(4) },
    { k: 'silly', card: at(5), shown: Math.random() < 0.5 ? at(5).s : others(day.cards, at(5), 1)[0].s },
    { k: 'find', card: at(6), others: others(day.cards, at(6), 2) },
  );
  steps.push({ k: 'talk', cards: shuffle(day.cards).slice(0, 4) }, { k: 'reward' });
  return steps;
}

/** `visit`: only a talk with this day's friend, played again whenever he likes */
export function SessionScreen({ day, only, visit, onExit }: { day: Day; only?: string; visit?: boolean; onExit: () => void }) {
  const progress = useProgress();
  const [steps, setSteps] = useState((): Step[] => {
    if (visit) return [{ k: 'scene', story: chatEpisode(day, day.world!), label: 'chat', caption: EXTRA.visit }];
    const all = plan(day);
    return only ? all.filter((s) => s.k === only || s.k === 'reward' || (s.k === 'scene' && s.label === only)) : all;
  });
  const [at, setAt] = useState(0);
  const [bubble, setBubble] = useState<{ text: string; mood: Mood }>({ text: '', mood: 'talk' });
  const [talking, setTalking] = useState(false);
  const missed = useRef<string[]>([]);
  const step = steps[at];
  useEffect(() => stayAwake(), []);

  const talk = useCallback(async (text: string, mood: Mood = 'talk') => {
    setBubble({ text, mood });
    setTalking(true);
    const ok = await say(text);
    if (ok) setTalking(false);
    return ok;
  }, []);
  const show = useCallback((text: string, mood: Mood = 'talk') => setBubble({ text, mood }), []);
  const praise = useCallback(async () => {
    const p = pick(PRAISE);
    setBubble({ text: progress.name && Math.random() < 0.5 ? `${p} ${progress.name}!` : p, mood: 'happy' });
    setTalking(true);
    const ok = await say(p);
    if (ok && progress.name && Math.random() < 0.5) await sayName();
    setTalking(false);
    return ok;
  }, [progress.name]);

  const closed = useRef(-1);
  const done = useCallback((r?: StepResult) => {
    // small children tap twice: every step ends only once
    if (closed.current === at) return;
    closed.current = at;
    stop();
    if (r?.missed.length) missed.current.push(...r.missed);
    const n = at;
    if (visit) { onExit(); return; }
    // before "Your turn", replay the sentences he found hard (once per lesson)
    const nx = steps[n + 1];
    const isTalk = nx && (nx.k === 'talk' || (nx.k === 'scene' && nx.label === 'talk'));
    if (isTalk && missed.current.length && !steps.some((s) => (s.k === 'echo' || s.k === 'scene') && s.extra)) {
      const hard = [...new Set(missed.current)].map((id) => day.cards.find((c) => c.id === id)).filter(Boolean) as Card[];
      const again: Step = day.world
        ? { k: 'scene', story: echoEpisode(hard.slice(0, 3), day.world), label: 'echo', caption: EXTRA.again, extra: true }
        : { k: 'echo', cards: hard.slice(0, 3), extra: true };
      if (hard.length) setSteps((ss) => [...ss.slice(0, n + 1), again, ...ss.slice(n + 1)]);
    }
    setAt(n + 1);
  }, [at, steps, day, visit, onExit]);

  const api: SessionApi = useMemo(() => ({ day, talk, show, praise, done }), [day, talk, show, praise, done]);

  const finish = () => {
    const stars = Math.max(1, 3 - Math.floor(new Set(missed.current).size / 2));
    markPlayedToday();
    update((p) => ({
      ...p,
      done: { ...p.done, [day.id]: { stars: Math.max(stars, p.done[day.id]?.stars || 0), at: new Date().toISOString() } },
      stickers: p.stickers.includes(day.sticker) ? p.stickers : [...p.stickers, day.sticker],
    }));
    onExit();
  };

  let body: React.ReactNode = null;
  if (step) {
    switch (step.k) {
      case 'intro': body = <Intro />; break;
      case 'recap': body = <Find card={step.card} others={step.others} />; break;
      case 'story': body = <Story />; break;
      case 'echo': body = <Echo cards={step.cards} />; break;
      case 'chant': body = <Chant />; break;
      case 'find': body = <Find card={step.card} others={step.others} />; break;
      case 'train': body = <Train card={step.card} />; break;
      case 'silly': body = <Silly card={step.card} shown={step.shown} />; break;
      case 'talk': body = <Talk cards={step.cards} name={progress.name} />; break;
      case 'scene': body = <SceneStep key={at} story={step.story} caption={step.caption} />; break;
      case 'reward': body = <Reward day={day} onFinish={finish} />; break;
    }
  }

  return (
    <div className="screen session">
      <header className="bar">
        <button className="round" aria-label="Back to the map" onClick={() => { stop(); onExit(); }}>✕</button>
        <div className="progress"><motion.i initial={false} animate={{ width: `${(at / steps.length) * 100}%` }} /></div>
        <span className="daytag">{visit ? '💬' : `Day ${day.n}`}</span>
      </header>
      <OwlSays text={bubble.text || ' '} mood={bubble.mood} talking={talking} onOwl={() => { if (bubble.text && !busy()) talk(bubble.text, bubble.mood); }} />
      <AnimatePresence mode="wait">
        <motion.main key={at} className="body" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }} transition={{ duration: 0.25 }}>
          {/* inside the moving part: a step that is just leaving keeps its own `done`, so it cannot end the next one */}
          <Session.Provider value={api}>{body}</Session.Provider>
        </motion.main>
      </AnimatePresence>
    </div>
  );
}

/** one practice episode played in the story world */
function SceneStep({ story, caption }: { story: SceneStory; caption: string }) {
  const { show, done } = useSessionApi();
  const misses = useRef<string[]>([]);
  useEffect(() => { show(caption, 'happy'); }, [show, caption]);
  return (
    <div className="step">
      <ScenePlayer story={story} onMiss={(c) => misses.current.push(c)} onDone={() => done({ missed: misses.current })} />
    </div>
  );
}

function Reward({ day, onFinish }: { day: Day; onFinish: () => void }) {
  const { talk } = useSessionApi();
  useEffect(() => { talk(L.reward, 'wow'); }, [talk]);
  return (
    <div className="step reward">
      <Confetti n={40} />
      <motion.div className="newsticker" initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 160, damping: 9, delay: 0.3 }}>
        <Pic k={day.sticker} />
      </motion.div>
      <h2>Day {day.n} done!</h2>
      <div className="actions"><Big onClick={onFinish}>To my map 🗺️</Big></div>
    </div>
  );
}
