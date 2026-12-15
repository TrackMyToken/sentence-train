import { text } from './build';
import { MUM, draw, scene } from './practice';
import type { Beat, Card, Day, GameData, SceneStory, Sentence, Voice, World } from './types';

/*
 * The one-of-a-kind games of Unit 2 onwards. Each builder returns a scene with one `game` beat;
 * src/games/Extra.tsx plays it. gameLines() lists everything that can be said, for the recordings.
 */
const rnd = (n: number) => Math.floor(Math.random() * n);
const shuffle = <T,>(a: T[]) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export const SAY = {
  spot: 'Listen! Look at the two stages!',
  serve: 'Listen to the order, please!',
  serveWho: 'Who wants it?',
  map: 'Listen! Find the picture, and the ship will sail!',
  chest: 'Treasure! Tap, tap, tap the box!',
  taste: 'Do you like it? You choose!',
  tasteEnd: 'Look at all the food you like!',
  lunch: 'Let’s pack the lunch boxes!',
  lunchWho: (f: string) => `Who likes ${f}?`,
  lunchEnd: 'Two yummy lunch boxes!',
  ready: 'Ready? Do it now!',
  medal: 'You are a superhero!',
};
export const CAPTION: Record<string, string> = {
  spot: 'One, or many?',
  serve: 'We are the cooks today!',
  map: 'Let’s find the treasure!',
  taste: 'Yummy or yucky?',
  lunch: 'Lunch time!',
  doit: 'Stand up! Let’s move!',
};

const play = (world: World, key: string, game: GameData): SceneStory => {
  const beats: Beat[] = [{ do: 'say', who: 'hoot', voice: 'hoot', text: CAPTION[key] }, { do: 'clear' }, { do: 'game', game }];
  return scene(world, CAPTION[key], beats);
};

/** one animal or a whole group? hear the sentence, tap the right stage */
export function spotEpisode(day: Day, world: World, rounds = 5): SceneStory {
  const picks = shuffle(day.twins!).slice(0, rounds);
  return play(world, 'spot', {
    g: 'spot',
    rounds: picks.map(([one, many], i) => {
      const right = (i + rnd(2)) % 2 ? one : many;
      return { options: shuffle([one, many]).map((c) => ({ id: c.id, art: c.thing!.art })), answer: right.id, s: right.s, card: right.id };
    }),
  });
}

/** the kitchen: hear the order, pick the food, then give it to the boy or the girl */
export function serveEpisode(day: Day, world: World, rounds = 4): SceneStory {
  const all = shuffle(day.cards);
  const foods = [...new Set(all.map((c) => c.thing!.value!))].map((name) => ({ name, art: day.foods![name] }));
  const picks: Card[] = [];
  for (const c of all) if (picks.length < rounds && !picks.some((p) => p.thing!.value === c.thing!.value)) picks.push(c);
  return play(world, 'serve', {
    g: 'serve',
    kids: day.kids!,
    rounds: picks.map((c) => ({
      s: c.s, card: c.id, food: c.thing!.value!, who: c.group!, art: c.thing!.art,
      foods: shuffle([foods.find((f) => f.name === c.thing!.value)!, ...shuffle(foods.filter((f) => f.name !== c.thing!.value)).slice(0, 2)]),
    })),
  });
}

/** review: every right picture sails the ship one island further, to the treasure */
export function mapEpisode(day: Day, world: World, rounds = 5): SceneStory {
  const lists = day.review!.map((l) => draw(l));
  return play(world, 'map', {
    g: 'map',
    rounds: Array.from({ length: rounds }, (_, i) => {
      const c = lists[i % lists.length].pop()!;
      const wrong = shuffle(day.review![i % lists.length].filter((x) => x.s.id !== c.s.id && x.thing!.value !== c.thing!.value)).slice(0, 2);
      return { s: c.s, card: c.id, answer: c.id, options: shuffle([c, ...wrong]).map((x) => ({ id: x.id, art: x.thing!.art })) };
    }),
  });
}

/** no right or wrong: the child says what he likes himself */
export const tasteEpisode = (day: Day, world: World, rounds = 6): SceneStory => play(world, 'taste', { g: 'taste', rounds: shuffle(day.taste!).slice(0, rounds) });

/** he likes… / she likes…: look at the thought bubbles and pack the right lunch box */
export function lunchEpisode(day: Day, world: World, rounds = 6): SceneStory {
  const names = shuffle(Object.keys(day.foods!)).slice(0, rounds);
  const kids = day.kids!.map((k, i) => ({ ...k, foods: names.filter((_, n) => n % 2 === i) }));
  return play(world, 'lunch', {
    g: 'lunch',
    kids,
    rounds: shuffle(names).map((n) => {
      const k = kids.find((x) => x.foods.includes(n))!;
      const c = day.cards.find((x) => x.group === k.name && x.thing!.value === n)!;
      return { food: n, art: day.foods![n], who: k.name, s: c.s, card: c.id, ask: SAY.lunchWho(n) };
    }),
  });
}

/** really do it: a timer runs while the child jumps, sings or tries to fly, then he says if he can */
export function doitEpisode(day: Day, world: World, rounds = 5): SceneStory {
  const real = shuffle(day.moves!.filter((m) => m.real)), silly = shuffle(day.moves!.filter((m) => !m.real));
  return play(world, 'doit', { g: 'doit', rounds: [...real.slice(0, rounds - 2), silly[0], real[rounds - 2]] });
}

/** everything these games can say */
export function gameLines(day: Day): [string, Voice][] {
  const H = day.world!.cast.host.voice, K = day.world!.cast.kid.voice;
  const out: [string, Voice][] = [];
  const both = (s: Sentence) => out.push([text(s), H], [text(s), K]);
  const has = (e: string) => day.flow?.includes(e as never);
  Object.keys(CAPTION).forEach((k) => has(k) && out.push([CAPTION[k], 'hoot']));
  if (has('spot')) { out.push([SAY.spot, H]); day.twins!.flat().forEach((c) => both(c.s)); }
  if (has('serve')) { out.push([SAY.serve, H], [SAY.serveWho, H]); day.cards.forEach((c) => both(c.s)); Object.keys(day.foods!).forEach((f) => out.push([f, 'hoot'])); }
  if (has('map')) { out.push([SAY.map, H], [SAY.chest, H]); day.review!.flat().forEach((c) => { both(c.s); out.push([c.thing!.name, 'hoot']); }); }
  if (has('taste')) { out.push([SAY.taste, H], [SAY.tasteEnd, H]); day.taste!.forEach((t) => { out.push([text(t.like), K], [text(t.dont), K], [t.ask, H]); }); }
  if (has('lunch')) { out.push([SAY.lunch, H], [SAY.lunchEnd, H]); Object.keys(day.foods!).forEach((f) => out.push([SAY.lunchWho(f), H])); day.cards.forEach((c) => both(c.s)); }
  if (has('doit')) { out.push([SAY.ready, H], [SAY.medal, H]); day.moves!.forEach((m) => out.push([m.ask, H], [text(m.can), K], [text(m.cant), K])); }
  if (out.length) out.push([MUM.oops, H]);
  return out;
}
