import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ahead, lessonAhead } from '../engine/ahead';
import { aside, busy, say, sayLast, sayName, stop } from '../engine/audio';
import { hold, soon } from '../engine/hold';
import { stayAwake } from '../engine/mirror';
import { getProgress, keepPlace, markPlayedToday, update, useProgress, type Place } from '../engine/store';
import { dueMagic, lateMagic, magicById, magicOf, placeOf, placesOf, spellStory, type Magic, type Which } from '../content/magic';
import { DAYS } from '../content/course';
import { firstOf } from '../content/first';
import { HELP, helpOf, type HelpKey } from '../content/help';
import { L, PRAISE } from '../content/lines';
import type { Card, Day, Episode, SceneStory } from '../content/types';
import { boardEpisode, buildEpisode, catchEpisode, chantEpisode, coachEpisode, echoEpisode, findEpisode, hideEpisode, judgeEpisode, draw, faceEpisode, mysteryEpisode, paintEpisode, popEpisode, snapEpisode, sortEpisode, talkEpisode } from '../content/practice';
import { blankEpisode, busEpisode, chatEpisode, countEpisode, fishEpisode, machineEpisode, missingEpisode, detectEpisode, doitEpisode, lunchEpisode, mapEpisode, memoryEpisode, putEpisode, serveEpisode, spotEpisode, tasteEpisode, torchEpisode } from '../content/games';
import { flowOf, moveEpisode } from '../content/moves';
import { friendOf, isMore, moreEpisode } from '../content/more';
import { EXTRA, titleOf } from '../content/titles';
import { ScenePlayer } from '../games/ScenePlayer';
import { Chant, Echo, Intro, Story } from '../games/Learn';
import { Find, Silly, Talk, Train } from '../games/Play';
import { Session, useSession as useSessionApi, type SessionApi, type StepResult } from '../games/common';
import { Big, Confetti, OwlSays, Pic, pick, shuffle, type Mood } from '../ui/kit';
import { Break, PauseIcon, StartIcon } from './Break';
import { Explain } from './Explain';
import { Hello, WAY, partOf } from './Hello';

type Step =
  | { k: 'hello' }
  | { k: 'intro' }
  | { k: 'recap'; card: Card; others: Card[] }
  | { k: 'story' }
  | { k: 'echo'; cards: Card[]; extra?: boolean }
  | { k: 'chant' }
  | { k: 'find'; card: Card; others: Card[] }
  | { k: 'train'; card: Card }
  | { k: 'silly'; card: Card; shown: Card['s'] }
  | { k: 'talk'; cards: Card[] }
  | { k: 'scene'; story: SceneStory; label: string; caption: string; extra?: boolean; /** magic words he learns in this step */ magic?: Magic }
  | { k: 'reward' };

const others = (pool: Card[], c: Card, n: number) => shuffle(pool.filter((x) => x.s.id !== c.s.id && x.group === c.group)).slice(0, n);

/** a little magic words scene; `new` teaches them, `again` asks him to remember them, `play`: he tapped them on the start page */
const magicStep = (m: Magic, which: Which, how: 'new' | 'again' | 'play'): Step => ({ k: 'scene', label: how === 'again' ? 'recall' : 'magic', caption: how === 'again' ? EXTRA.recall : EXTRA.magic, story: spellStory(m, which, how), magic: how === 'again' ? undefined : m });
/** the words of an earlier day, but he has never met them: they are taught now, in the place that he knows from that day */
const lateStep = (m: Magic): Step => ({ k: 'scene', label: 'late', caption: EXTRA.magic, story: spellStory(m, 'day', 'new') });
/** Hoot says at the beginning what this part is (he cannot read the title yet) */
const opened = (story: SceneStory, text: string): SceneStory => {
  const b = story.beats[0], hoot = b.do === 'say' && b.who === 'hoot';
  return { ...story, beats: [{ do: 'say', who: 'hoot', voice: 'hoot', text }, ...story.beats.slice(hoot ? 1 : 0)] };
};
/** the first two times Leo answers the friend's first question before him */
const leoFirst = () => (getProgress().told.talk ?? 0) < 2;

/** by chance, but always the same on the same day: so the start page has loaded just what the lesson takes, and it can begin without internet */
const lot = (c: Card, day: Day) => {
  let h = day.n * 7919;
  for (const x of c.id) h = Math.imul(h ^ (h >>> 13) ^ x.charCodeAt(0), 2654435761);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
};
/**
 * What he learned before comes back at the start, and he has to find it in his own head: that is what makes it stay.
 * One picture to find, the magic words whose turn it is, and one question.
 */
function warmUp(day: Day, now: number): Step[] {
  const steps: Step[] = [];
  // review days repeat earlier cards: keep each once
  const earlier = [...new Map(DAYS.filter((d) => d.n < day.n).flatMap((d) => d.cards).map((c) => [c.id, c])).values()];
  if (earlier.length) {
    // the sentences he missed come first, then the ones he has not met for the longest time
    const seen = getProgress().seen;
    const need = (c: Card) => { const s = seen[c.id]; return s ? s.miss * 2 - s.ok + Math.min(10, (now - s.at) / 864e5) : 5; };
    const by = (a: Card, b: Card) => lot(a, day) - lot(b, day);
    const c = [...earlier].sort((a, b) => need(b) - need(a) || by(a, b))[0];
    steps.push({ k: 'recap', card: c, others: earlier.filter((x) => x.s.id !== c.s.id && x.group === c.group).sort(by).slice(0, 2) });
  }
  const known = getProgress().magic, words: Step[] = [];
  for (const m of dueMagic(known, now)) {
    const where = m === magicOf(day.n) ? undefined : placeOf(m, known, day.n);
    if (where) { words.push(magicStep(m, where, 'again')); break; }
  }
  // words that he has missed come in every second lesson, until he has met them all
  const late = lateMagic(known, day.n);
  if (late && (day.n % 2 || !words.length)) words[0] = lateStep(late);
  steps.push(...words);
  // from Day 22 a friend from an earlier day drops in with one of their questions; before that he says one of yesterday's sentences
  const f = friendOf(day, DAYS);
  const before = DAYS.find((d) => d.n === day.n - 1);
  if (f) {
    steps.push({ k: 'scene', label: 'friend', caption: EXTRA.friend, story: opened(chatEpisode({ ...f.day, chat: [f.turn] }, f.day.world!, 'drop', leoFirst()), EXTRA.friend) });
  } else if (before?.world) steps.push({ k: 'scene', label: 'remember', caption: EXTRA.remember, story: opened(talkEpisode(before, before.world, 1), EXTRA.remember) });
  return steps;
}

/** today's lesson: a fixed teaching arc with games drawn fresh each time. First what he knows, then something new */
function plan(day: Day, now = Date.now()): Step[] {
  const cards = draw(day.cards), word = magicOf(day.n);
  const magic: Step[] = word ? [magicStep(word, 'day', 'new')] : [];
  const steps: Step[] = [{ k: 'hello' }, ...warmUp(day, now), { k: 'intro' }];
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
      chat: () => sc(chatEpisode(day, w, 'day', leoFirst()), 'chat'),
      pop: () => sc(popEpisode(day, w), 'pop'),
    };
    const games = flowOf(day).map((e) => (isMore(e) ? sc(moreEpisode(e, day, w), e) : make[e]!()));
    // the magic words come right before he talks by himself (and before the big party)
    const talk = games.findIndex((s) => s.k === 'scene' && ['talk', 'chat', 'party'].includes(s.label));
    games.splice(talk < 0 ? games.length : talk, 0, ...magic);
    steps.push({ k: 'story' }, ...games, { k: 'reward' });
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

/** The games are drawn anew in every lesson, so a few draws find the pictures of nearly all of them. Tomorrow other old words may have their turn. */
/** the first page shows all of today at once, so its pictures come before everything else */
const firstPage = (day: Day) => [DAYS.find((d) => d.n === day.n - 1)?.sticker, day.sticker, magicOf(day.n)?.pic, 'people/leo-point', L.hello, L.helloAgain, L.way, L.fresh, L.known];
export const fetchLesson = (day: Day, steps = plan(day), at = 0) => lessonAhead(day, [at ? [] : firstPage(day), steps.slice(at, at + 3), firstOf(day), day.intro, day.scene, steps.slice(at + 3, at + 5)], [steps, plan(day, Date.now() + 432e5), plan(day, Date.now() + 864e5)]);

/* He can stop at any time. The place is the name of the game, because the next time the lesson is drawn anew. */
const nameOf = (s: Step) => (s.k === 'scene' ? s.label : s.k);
const isExtra = (s: Step) => 'extra' in s && !!s.extra;
/** the hard sentences come once more right before he talks, so they belong to that part */
const partIn = (s: Step) => (isExtra(s) ? 'talk' : partOf(nameOf(s)));
/** what this part is, for the grown-up */
const helpKey = (s: Step): HelpKey => { const n = nameOf(s); return isExtra(s) ? 'again' : n in HELP ? (n as HelpKey) : 'game'; };
const gameAt = (steps: Step[], i: number) => `${nameOf(steps[i])}#${steps.slice(0, i).filter((s) => !isExtra(s) && nameOf(s) === nameOf(steps[i])).length}`;
const findPlace = (steps: Step[], p: Place) => {
  const i = steps.findIndex((_, n) => gameAt(steps, n) === p.game);
  return i < 0 ? Math.min(p.at, steps.length - 2) : i;
};

/**
 * `visit`: only a talk with this day's friend; `spell`: only the magic words he tapped; both as often as he likes.
 * `fresh`: from the start, although he has begun it already.
 * (for testing, "help:day" plays the scene of its lesson, "help:a" and "help:b" the other places)
 */
export function SessionScreen({ day, only, visit, spell, fresh, onExit, onRestart }: { day: Day; only?: string; visit?: boolean; spell?: string; fresh?: boolean; onExit: () => void; onRestart?: () => void }) {
  const progress = useProgress();
  const whole = !visit && !spell && !only;
  const [place] = useState(() => (whole && !fresh ? getProgress().half[day.id] : undefined));
  const [steps, setSteps] = useState((): Step[] => {
    if (visit) return [{ k: 'scene', story: opened(chatEpisode(day, day.world!, 'visit', leoFirst()), EXTRA.visit), label: 'chat', caption: EXTRA.visit }];
    if (spell) {
      const [id, which] = spell.split(':'), m = magicById(id)!;
      if (which) return [magicStep(m, which as Which, which === 'day' ? 'new' : 'again')];
      // words that he has not met yet (he played their day before they were there): as in their lesson
      return [getProgress().magic[id] ? magicStep(m, pick(placesOf(m, 999)), 'play') : magicStep(m, 'day', 'new')];
    }
    const all = plan(day);
    return only ? all.filter((s) => s.k === only || s.k === 'reward' || (s.k === 'scene' && s.label === only)) : all;
  });
  const [at, setAt] = useState(() => (place ? findPlace(steps, place) : 0));
  /** a game that is played once more is a new one */
  const [round, setRound] = useState(0);
  const game = `${at}.${round}`;
  /** a break, or somebody wants to know what this part is */
  const [paused, setPaused] = useState<false | 'break' | 'help'>(false);
  const [bubble, setBubble] = useState<{ text: string; mood: Mood }>({ text: '', mood: 'talk' });
  const [talking, setTalking] = useState(false);
  const missed = useRef<string[]>(place?.missed ?? []);
  const step = steps[at];
  useEffect(() => stayAwake(), []);
  // the whole lesson comes to the phone while the first minutes are playing: first what comes first,
  // then everything that can come when he plays it again (other games are drawn each time)
  useEffect(() => {
    if (visit) ahead([steps, day.chat, day.cards]);
    else if (spell) { const m = magicById(spell.split(':')[0])!; ahead([steps, ...placesOf(m, 999).map((w) => spellStory(m, w, 'play'))]); }
    else fetchLesson(day, steps, at);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const now = useRef(game);
  const done = useCallback((r?: StepResult) => {
    // small children tap twice, and a game that is just leaving is over already: every game ends only once
    if (now.current !== game) return;
    now.current = '';
    stop();
    if (r?.missed.length) missed.current.push(...r.missed);
    const n = at;
    if ((visit || spell) && n + 1 === steps.length) { onExit(); return; }
    // before "Your turn", replay the sentences he found hard (once per lesson)
    const nx = steps[n + 1];
    const isTalk = nx && (nx.k === 'talk' || (nx.k === 'scene' && nx.label === 'talk'));
    if (isTalk && missed.current.length && !steps.some((s) => (s.k === 'echo' || s.k === 'scene') && s.extra)) {
      const hard = [...new Set(missed.current)].map((id) => day.cards.find((c) => c.id === id)).filter(Boolean) as Card[];
      const again: Step = day.world
        ? { k: 'scene', story: opened(echoEpisode(hard.slice(0, 3), day.world), EXTRA.again), label: 'echo', caption: EXTRA.again, extra: true }
        : { k: 'echo', cards: hard.slice(0, 3), extra: true };
      if (hard.length) setSteps((ss) => [...ss.slice(0, n + 1), again, ...ss.slice(n + 1)]);
    }
    setAt(n + 1);
  }, [at, game, steps, day, visit, spell, onExit]);
  useLayoutEffect(() => { now.current = game; }, [game]);

  const api: SessionApi = useMemo(() => ({ day, talk, show, praise, done }), [day, talk, show, praise, done]);

  // the last page: the lesson counts, even if the phone goes into a pocket now. Before that, his place is kept.
  useEffect(() => {
    if (step?.k !== 'reward') {
      // the hello and the first little game are quickly played again
      if (whole && at > 1) {
        const next = isExtra(steps[at]) ? at + 1 : at;
        keepPlace(day.id, { game: gameAt(steps, next), at, of: steps.length, missed: missed.current });
      }
      return;
    }
    const stars = Math.max(1, 3 - Math.floor(new Set(missed.current).size / 2));
    keepPlace(day.id);
    markPlayedToday();
    update((p) => ({
      ...p,
      done: { ...p.done, [day.id]: { stars: Math.max(stars, p.done[day.id]?.stars || 0), at: new Date().toISOString() } },
      stickers: p.stickers.includes(day.sticker) ? p.stickers : [...p.stickers, day.sticker],
    }));
  }, [at, step, steps, day, whole]);

  const canPause = !!step && step.k !== 'reward';
  const pause = useCallback(() => { hold(true); setPaused('break'); }, []);
  /** he cannot read that page: Hoot tells him whom it is for, and how it goes on */
  const hush = useRef(() => {});
  const explain = () => { hold(true); setPaused('help'); hush.current(); hush.current = aside(L.grownUp); };
  useEffect(() => {
    // he leaves the app: that is a break too, and he goes on when he is ready
    const left = () => { if (document.visibilityState === 'hidden') { hold(true); setPaused((p) => p || 'break'); } };
    if (canPause) document.addEventListener('visibilitychange', left);
    return () => document.removeEventListener('visibilitychange', left);
  }, [canPause]);
  useEffect(() => () => { hush.current(); hold(false); }, []);
  const goOn = () => {
    // when everybody waits for him, he hears the question once more
    const waiting = !busy() && soon() > 2500;
    hush.current();
    setPaused(false);
    hold(false);
    if (waiting) sayLast();
  };
  const playAgain = () => {
    stop();
    // the old game is gone before the break is over, so it cannot say another word
    flushSync(() => { setRound((n) => n + 1); setPaused(false); });
    hold(false);
  };

  /** the signs in the bar at the top: where each part of the lesson begins */
  const parts = whole ? WAY.map((w) => ({ ...w, from: steps.findIndex((s) => partIn(s) === w.id) })).filter((x) => x.from >= 0) : [];
  const part = step && partIn(step);
  // the signs stand at equal distances, and between two of them the bar grows with every game
  const width = () => {
    const i = parts.filter((x) => x.from <= at).length - 1;
    if (i < 0) return parts.length ? 0 : at / steps.length;
    const to = parts[i + 1]?.from ?? steps.length - 1;
    return step?.k === 'reward' ? 1 : (i + (at - parts[i].from) / Math.max(1, to - parts[i].from)) / parts.length;
  };
  let body: React.ReactNode = null;
  if (step) {
    switch (step.k) {
      case 'hello': body = <Hello day={day} parts={parts.map((x) => x.id)} />; break;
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
      case 'reward': body = <Reward day={day} magic={steps.flatMap((s) => (s.k === 'scene' && s.magic ? [s.magic] : []))[0]} onFinish={onExit} />; break;
    }
  }

  return (
    <div className="screen session">
      <header className="bar">
        <button className="round" aria-label="Back to the map" onClick={() => { stop(); onExit(); }}>✕</button>
        <div className={`progress ${parts.length ? 'parts9' : ''}`}><motion.i initial={false} animate={{ width: `${width() * 100}%` }} />{parts.map((x, i) => <em key={x.id} aria-hidden className={x.id === part ? 'on' : x.from < at ? 'was' : ''} style={{ left: `${(i / parts.length) * 100}%` }}>{x.icon}</em>)}</div>
        <span className="daytag">{visit ? '💬' : spell ? '🪄' : `Day ${day.n}`}</span>
        {canPause && <button className="round pause9" aria-label="Pause" onClick={pause}><PauseIcon /></button>}
      </header>
      <OwlSays text={bubble.text || ' '} sub={step && step.k !== 'reward' && bubble.text ? helpOf(helpKey(step)).sub : undefined} onHelp={canPause ? explain : undefined} mood={bubble.mood} talking={talking} wizard={step?.k === 'scene' && !!step.story.spell} onOwl={() => { if (bubble.text && !busy()) talk(bubble.text, bubble.mood); }} />
      <AnimatePresence key={round} mode="wait">
        <motion.main key={at} className="body" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }} transition={{ duration: 0.25 }}>
          {/* inside the moving part: a step that is just leaving keeps its own `done`, so it cannot end the next one */}
          <Session.Provider value={api}>{body}</Session.Provider>
        </motion.main>
      </AnimatePresence>
      {paused === 'help' && step && <Explain help={helpOf(helpKey(step))} onGo={goOn} />}
      {paused === 'break' && <Break onGo={goOn} what={step && { title: helpOf(helpKey(step)).title, onClick: explain }} tools={[
        ...(whole && at > 1 ? [{ icon: <StartIcon />, label: 'From the start', onClick: () => { stop(); onRestart?.(); } }] : []),
        { icon: '↺', label: 'This game again', onClick: playAgain },
        { icon: '🗺️', label: 'Stop for now', onClick: () => { stop(); onExit(); } },
      ]} />}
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

function Reward({ day, magic, onFinish }: { day: Day; magic?: Magic; onFinish: () => void }) {
  const { talk } = useSessionApi();
  const [glow, setGlow] = useState(false);
  useEffect(() => {
    let on = true;
    (async () => {
      if (!(await talk(L.reward, 'wow')) || !on || !magic) return;
      // the words he takes home today, once more
      if (!(await say(L.atHome)) || !on) return;
      setGlow(true);
      const ok = await say(magic.say, { voice: 'kid' });
      if (on) setGlow(false);
      if (on && ok) say(L.sayAtHome);
    })();
    return () => { on = false; };
  }, [talk, magic]);
  return (
    <div className="step reward">
      <Confetti n={40} />
      <motion.div className="newsticker" initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 160, damping: 9, delay: 0.3 }}>
        <Pic k={day.sticker} />
      </motion.div>
      <h2>Day {day.n} done!</h2>
      {magic && (
        <section className="home9">
          <small>Magic words of today</small>
          <button className={glow ? 'on' : ''} onClick={() => { if (!busy()) say(magic.say, { voice: 'kid' }); }}>🪄 {magic.say} <i>🔊</i></button>
          <p><b>When?</b> When {magic.when}.</p>
          <p><b>At home today:</b> {magic.home}</p>
        </section>
      )}
      <div className="actions"><Big onClick={onFinish}>To my map 🗺️</Big></div>
    </div>
  );
}
