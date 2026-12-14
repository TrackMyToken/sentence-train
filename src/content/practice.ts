import { an } from './build';
import { L } from './lines';
import type { Actor, Beat, Card, Day, Home, SceneStory, Sentence, Voice, World } from './types';

/*
 * Practice inside the story world. Each episode is a little scene in the day's place
 * (Leo and Mum in the park): things appear where they live, Mum asks, Leo talks,
 * and the child taps, builds, judges and speaks.
 */

export const PARK: World = {
  bg: 'bg/park',
  people: [
    { id: 'mum', art: 'people/mum-stand', x: 11, y: 95, size: 31, z: 4 },
    { id: 'leo', art: 'people/leo-stand', x: 30, y: 95, size: 24, z: 5 },
  ],
  spots: {
    pond: [{ x: 80, y: 81, size: 17, motion: 'wiggle' }],
    sky: [{ x: 62, y: 42, size: 16, motion: 'float' }, { x: 84, y: 36, size: 15, motion: 'float' }],
    path: [{ x: 60, y: 98, size: 20 }, { x: 85, y: 98, size: 20 }],
    grass: [{ x: 70, y: 81, size: 17, motion: 'bob' }, { x: 53, y: 80, size: 16, motion: 'bob' }, { x: 91, y: 87, size: 16, motion: 'bob' }],
  },
};

/** everything Mum says during practice (shared with scripts/voice.ts) */
export const MUM = {
  find: (n: string) => `Can you find the ${n}?`,
  help: 'Help Leo say it!',
  judge: 'Is Leo right?',
  right: 'Yes! Leo is right!',
  fix: (n: string) => `Silly Leo! It is ${an(n)} ${n}.`,
  again: 'Look again!',
  echo: 'Say it with Leo!',
  ask: 'What do you see?',
  clap: 'Clap with us!',
};
/** Hoot's captions at the start of each episode */
export const HOOT = {
  find: 'Find it in the park!',
  build: 'Leo needs help!',
  judge: 'Listen to Leo!',
  echo: 'Say it with Leo!',
  talk: 'Your turn to talk!',
};

const rnd = (n: number) => Math.floor(Math.random() * n);
const shuffle = <T,>(a: T[]) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };

const placed = (cards: Card[]) => cards.filter((c) => c.thing);

/** put each card's thing on a free spot where it lives (fall back to grass, then the path) */
function place(world: World, cards: Card[]): Actor[] {
  const free: Record<Home, World['spots'][Home]> = {
    pond: [...world.spots.pond], sky: [...world.spots.sky], path: [...world.spots.path], grass: [...world.spots.grass],
  };
  return cards.map((c) => {
    const t = c.thing!;
    const order: Home[] = [t.home, 'grass', 'path', 'sky'];
    const home = order.find((h) => free[h].length)!;
    const spot = free[home].splice(rnd(free[home].length), 1)[0];
    return { id: t.name, art: t.art, x: spot.x, y: spot.y, size: spot.size, motion: spot.motion ?? t.motion, z: 3 };
  });
}

const fresh = (world: World): Actor[] => world.people.map((p) => ({ ...p }));
const scene = (world: World, title: string, beats: Beat[]): SceneStory => ({ title, bg: world.bg, actors: fresh(world), beats });
const caption = (text: string): Beat => ({ do: 'say', who: 'hoot', voice: 'hoot', text });
const addAll = (actors: Actor[]): Beat[] => actors.map((actor) => ({ do: 'add', actor, from: actor.motion === 'float' ? 'top' : 'pop' }) as Beat);

/** three things around the park, Mum asks for one; the child taps it, then Leo says it */
export function findEpisode(day: Day, world: World, rounds = 3): SceneStory {
  const pool = shuffle(placed(day.cards));
  const beats: Beat[] = [caption(HOOT.find)];
  for (let r = 0; r < rounds; r++) {
    const three = [pool[(r * 3) % pool.length], pool[(r * 3 + 1) % pool.length], pool[(r * 3 + 2) % pool.length]];
    const target = three[rnd(3)];
    beats.push({ do: 'clear' }, ...addAll(place(world, three)), { do: 'wait', ms: 300 });
    beats.push({ do: 'find', who: 'mum', voice: 'mum', prompt: MUM.find(target.thing!.name), target: target.thing!.name, s: target.s, card: target.id });
  }
  return scene(world, 'Find it', beats);
}

/** Leo wants to say what he sees, but his words are mixed up */
export function buildEpisode(day: Day, world: World, rounds = 3): SceneStory {
  const pool = shuffle(placed(day.cards)).slice(0, rounds);
  const beats: Beat[] = [caption(HOOT.build)];
  for (const c of pool) {
    beats.push({ do: 'clear' }, ...addAll(place(world, [c])), { do: 'say', who: 'mum', voice: 'mum', text: MUM.help }, { do: 'build', who: 'leo', voice: 'kid', s: c.s, card: c.id });
  }
  return scene(world, 'Help Leo', beats);
}

/** Leo says something; sometimes it is silly */
export function judgeEpisode(day: Day, world: World, rounds = 3): SceneStory {
  const all = placed(day.cards);
  const pool = shuffle(all).slice(0, rounds);
  const beats: Beat[] = [caption(HOOT.judge)];
  pool.forEach((c, i) => {
    // at least one true and one silly in every set of three
    const silly = i === 0 ? true : i === 1 ? false : Math.random() < 0.5;
    const other = shuffle(all.filter((x) => x.id !== c.id))[0];
    const said: Sentence = silly ? other.s : c.s;
    beats.push({ do: 'clear' }, ...addAll(place(world, [c])), { do: 'wait', ms: 300 });
    beats.push({ do: 'judge', who: 'leo', voice: 'kid', said, truth: c.s, card: c.id, judge: MUM.judge, fix: MUM.fix(c.thing!.name), right: MUM.right, again: MUM.again });
  });
  return scene(world, 'Is Leo right?', beats);
}

/** Leo says it, the child says it, then both together */
export function echoEpisode(cards: Card[], world: World): SceneStory {
  const beats: Beat[] = [{ do: 'say', who: 'mum', voice: 'mum', text: MUM.echo }];
  for (const c of placed(cards)) beats.push({ do: 'clear' }, ...addAll(place(world, [c])), { do: 'echo', who: 'leo', voice: 'kid', s: c.s });
  return scene(world, 'Say it with Leo', beats);
}

/** clap-along chant in the park, twice, the second time faster */
export function chantEpisode(day: Day, world: World): SceneStory {
  const cards = day.chant.map((s) => day.cards.find((c) => c.s.id === s.id)).filter((c): c is Card => !!c && !!c.thing);
  const beats: Beat[] = [caption(L.chant)];
  [520, 420].forEach((gap, pass) => {
    if (pass) beats.push(caption(L.chantAgain));
    beats.push({ do: 'clap', n: 4, gap });
    for (const c of cards) {
      beats.push({ do: 'clear' }, ...addAll(place(world, [c])), { do: 'say', who: 'leo', voice: 'kid', s: c.s }, { do: 'clap', n: 2, gap });
    }
  });
  return scene(world, 'Chant', beats);
}

/** new things arrive; Mum turns to the child: what do you see? */
export function talkEpisode(day: Day, world: World, rounds = 4): SceneStory {
  const pool = shuffle(placed(day.cards)).slice(0, rounds);
  const beats: Beat[] = [caption(HOOT.talk)];
  for (const c of pool) {
    beats.push({ do: 'clear' }, ...addAll(place(world, [c])), { do: 'wait', ms: 400 });
    beats.push({ do: 'ask', voice: 'mum', look: 'mum', text: MUM.ask, s: c.s, card: c.id });
  }
  return scene(world, 'Your turn', beats);
}

const sentence = (s: Sentence) => s.words.map((w) => w.t).join(' ') + s.end;

/** every line practice can say, with its voice, so they can all be recorded ahead of time */
export function practiceLines(day: Day): [string, Voice][] {
  const out: [string, Voice][] = [];
  Object.values(HOOT).forEach((t) => out.push([t, 'hoot']));
  [MUM.help, MUM.judge, MUM.right, MUM.again, MUM.echo, MUM.ask, MUM.clap].forEach((t) => out.push([t, 'mum']));
  for (const c of placed(day.cards)) {
    out.push([MUM.find(c.thing!.name), 'mum'], [MUM.fix(c.thing!.name), 'mum'], [sentence(c.s), 'kid'], [c.thing!.name, 'hoot']);
  }
  return out;
}
