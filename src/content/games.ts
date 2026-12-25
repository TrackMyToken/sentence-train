import { S, ideasOf, text } from './build';
import { itIs, nameOf, type Prep } from './places';
import { MUM, draw, scene } from './practice';
import type { Actor, Beat, Card, Day, GameData, SceneStory, Sentence, Size, Voice, World } from './types';

/*
 * The one-of-a-kind games of Unit 2 onwards. Each builder returns a scene with one `game` beat;
 * src/games/Extra.tsx plays it. gameLines() lists everything that can be said, for the recordings.
 */
const rnd = (n: number) => Math.floor(Math.random() * n);
const shuffle = <T,>(a: T[]) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export const NUM = ['', 'one', 'two', 'three', 'four', 'five'];
export const SAY = {
  spot: 'Look, two stages! Listen, and tap the right one!',
  serve: 'Listen, and tap the right food!',
  serveWho: 'Who wants it?',
  map: 'Listen! Find the picture, and the ship will sail!',
  chest: 'Treasure! Tap, tap, tap the box!',
  taste: 'Do you like it? You choose!',
  tasteEnd: 'Look at all the food you like!',
  lunch: 'Let’s pack the lunch boxes! Who likes it? Tap him or her!',
  lunchWho: (f: string) => `Who likes ${f}?`,
  lunchEnd: 'Two yummy lunch boxes!',
  ready: 'Ready? Do it now!',
  medal: 'You are a superhero!',
  memory: 'Turn two cards! Can you find the same?',
  memoryEnd: 'You found them all!',
  put: (n: string, p: string, f: string) => `Put the ${n} ${p} the ${f}!`,
  torch: 'It is dark! Move your light! Find it, and tap it!',
  detect: 'Everything is lost! Tap a picture, and ask me!',
  detectMore: 'What is next? Tap, and ask me!',
  detectEnd: 'We found everything! Great detective!',
  blank: 'Oh no! A word is missing! Tap the right picture!',
  blankSay: (s: Sentence) => `${s.words.map((w) => (w.r === 'where' ? 'hmm' : w.t)).join(' ').replace(' hmm ', ', hmm, ')}!`,
  countdown: 'Five! Four! Three! Two! One! Tap the rocket!',
  fly: 'Wow! We are flying!',
  count: (n: number, one: string, many: string) => `Give me ${NUM[n]} ${n > 1 ? many : one}, please!`,
  machineHow: 'Tap the size! Then tap the colour!',
  machineFree: 'Now you choose! Make any toy!',
  bus: (a: string, b: string) => `The ${a} and the ${b}, get on the bus!`,
  busIn: 'Who can get on the bus? Listen, and tap two friends!',
  busEnd: 'Beep, beep! Let’s go!',
  fish: 'Tap a fish, and it talks! Which one is right?',
  /** when the first one has talked */
  red: 'Is it right? Then tap the red button!',
  missing: 'Look at the table! Remember everything!',
  gone: 'Oh! What is missing? Tap it!',
  chat: 'Let’s talk! I have three questions for you!',
  chatEnd: 'I love talking with you!',
  /** a friend from an earlier day comes to talk */
  visit: (n: string) => `Hello! It is me, ${n}! I have three questions for you!`,
  drop: (n: string) => `Hello! It is me, ${n}! I have a question for you!`,
  you: 'And you? Tap a picture, and say it!',
  bye: 'I love talking with you! Bye-bye!',
};
export const CAPTION: Record<string, string> = {
  spot: 'One, or many?',
  serve: 'We are the cooks today!',
  map: 'Let’s find the treasure!',
  taste: 'Yummy or yucky?',
  lunch: 'Lunch time!',
  doit: 'Stand up! Let’s move!',
  memory: 'Let’s play cards!',
  put: 'Let’s tidy the room!',
  torch: 'Who is in the dark forest?',
  detect: 'You are a detective now!',
  blank: 'The rocket needs fuel!',
  count: 'Snack time! Let’s count!',
  machine: 'The toy machine! Beep, boop!',
  bus: 'Who gets on the bus?',
  fish: 'Let’s go fishing!',
  missing: 'Magic! Something is gone!',
  chat: 'Talk with your friend!',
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

/** campfire cards: every card says its sentence when it turns */
export function memoryEpisode(day: Day, world: World): SceneStory {
  const all = draw(day.cards);
  const board = (from: number, n: number) => all.slice(from, from + n).map((c) => ({ s: c.s, card: c.id, art: c.thing!.art }));
  return play(world, 'memory', { g: 'memory', boards: [board(0, 3), board(3, 4)] });
}

/** "The cat is under the bed.": what, where, and which furniture, read from the card's picture key */
const parts = (c: Card) => {
  const [prep, art, place] = c.thing!.art.slice(4).split('|');
  return { prep: prep as Prep, art, place };
};
const roomOf = (cards: Card[]) => {
  const m = new Map<string, Prep[]>();
  for (const c of cards) { const p = parts(c); if (!m.get(p.place)?.includes(p.prep)) m.set(p.place, [...(m.get(p.place) ?? []), p.prep]); }
  return [...m].map(([art, preps]) => ({ art, preps }));
};

/** put the cat under the bed: first one piece of furniture, then two */
export function putEpisode(day: Day, world: World, rounds = 5): SceneStory {
  const room = roomOf(day.cards);
  const two = room.filter((r) => r.preps.length > 1);
  const picks = shuffle(day.cards.filter((c) => two.some((r) => r.art === parts(c).place)));
  const boxed = shuffle(day.cards.filter((c) => parts(c).prep === 'in'))[0];
  return play(world, 'put', {
    g: 'put',
    rounds: [...picks.slice(0, rounds - 1), boxed].map((c, i) => {
      const { prep, art, place } = parts(c);
      const here = room.find((r) => r.art === place)!, other = shuffle(room.filter((r) => r.art !== place))[0];
      return { s: c.s, card: c.id, say: SAY.put(nameOf(art), prep, nameOf(place)), thing: art, place, prep, room: i < 2 ? [here] : shuffle([here, other]) };
    }),
  });
}

/** the dark forest: the right one, its twin (next to / behind), and somebody else */
export function torchEpisode(day: Day, world: World, rounds = 4): SceneStory {
  const all = draw(day.cards);
  return play(world, 'torch', {
    g: 'torch',
    rounds: all.slice(0, rounds).map((c) => {
      const twin = all.find((x) => x !== c && x.thing!.pair === c.thing!.pair)!;
      const third = shuffle(all.filter((x) => parts(x).place !== parts(c).place))[0];
      return { s: c.s, card: c.id, answer: c.id, options: shuffle([c, twin, third]).map((x) => ({ id: x.id, art: x.thing!.art })) };
    }),
  });
}

/** four lost things, four hiding places; the child asks, listens and looks */
export function detectEpisode(day: Day, world: World): SceneStory {
  const room = shuffle(day.room!).slice(0, 2);
  const spots = shuffle(room.flatMap((r) => r.preps.map((prep) => ({ place: r.art, prep }))));
  const lost = shuffle(day.lost!).slice(0, spots.length);
  return play(world, 'detect', { g: 'detect', room, hidden: lost.map((l, i) => ({ ...l, ...spots[i], s: itIs(spots[i].prep, spots[i].place) })) });
}

/** review: which little word is missing? every right word is fuel for the rocket */
export function blankEpisode(day: Day, world: World, rounds = 5): SceneStory {
  const lists = day.review!.map((l) => shuffle(l.filter((c) => c.thing!.art.startsWith('pos:'))));
  const all: Prep[] = ['on', 'in', 'under', 'next to', 'behind'];
  return play(world, 'blank', {
    g: 'blank',
    rounds: Array.from({ length: rounds }, (_, i) => {
      const c = lists[i % lists.length].pop()!;
      const { prep } = parts(c);
      return { s: c.s, card: c.id, art: c.thing!.art, said: SAY.blankSay(c.s), prep, preps: shuffle([prep, ...shuffle(all.filter((p) => p !== prep)).slice(0, 2)]) };
    }),
  });
}

/** the host talks with the child; there is no wrong answer */
/** the friend of a day, as he is called */
export const friendName = (day: Day) => { const id = day.scene?.cast?.host.id ?? day.world!.cast.host.id; return id === 'hootie' ? 'Hoot' : id[0].toUpperCase() + id.slice(1); };

/**
 * The friend stands close to him, because now they talk with each other, and Leo is only there to help.
 * day: in the friend's own lesson; visit: he tapped the friend on the start page; drop: the friend drops in with one question.
 */
export function chatEpisode(day: Day, world: World, kind: 'day' | 'visit' | 'drop' = 'day', leo = false): SceneStory {
  const h = world.cast.host, name = friendName(day), comes = kind !== 'day';
  const people = world.people.map((a): Actor => (a.id === h.id ? { ...a, x: 79, y: 99, size: Math.min(38, Math.round(a.size * 1.35)), hidden: comes } : { ...a, x: 10, size: 18 }));
  const story = play({ ...world, people }, 'chat', { g: 'chat', turns: day.chat!, name, intro: comes ? SAY[kind](name) : SAY.chat, you: SAY.you, bye: comes ? SAY.bye : SAY.chatEnd, leo });
  if (comes) story.beats.splice(2, 0, { do: 'show', who: h.id, from: 'right' });
  return story;
}

/** "Give me three apples, please!": the counting itself is the game */
export function countEpisode(day: Day, world: World, rounds = 4): SceneStory {
  const ns = shuffle([2, 3, 4, 5]);
  return play(world, 'count', {
    g: 'count',
    rounds: shuffle(day.snacks!).slice(0, rounds).map(([one, many, art], i) => {
      const n = i === 1 ? 1 : ns[i];
      return { s: snack(n, one, many, art), card: `count-${one}`, say: SAY.count(n, one, many), n, art };
    }),
  });
}
const snack = (n: number, one: string, many: string, art: string) => S(`${NUM[n][0].toUpperCase()}${NUM[n].slice(1)}:desc@many;${n}|icon/dot ${(n > 1 ? many : one).replace(' ', '_')}:thing@${art}`, '!');

/** the toy machine: two choices (size, colour) make one toy */
export function machineEpisode(day: Day, world: World, rounds = 4): SceneStory {
  const seen = new Set<string>();
  const picks = shuffle(day.cards).filter((c) => { const t = c.thing!.value!.split(' ')[2]; return !seen.has(t) && seen.add(t); }).slice(0, rounds);
  const T = day.toy!;
  return play(world, 'machine', {
    g: 'machine',
    make: T.make,
    rounds: [
      ...picks.map((c) => {
        const [size, colour, thing] = c.thing!.value!.split(' ');
        return { s: c.s, card: c.id, say: makeLine(c), thing, size: size as Size, colour, colours: shuffle([colour, ...shuffle(T.colours.filter((x) => x !== colour)).slice(0, 2)]) };
      }),
      { s: Object.values(T.make)[0], card: '', say: SAY.machineFree, thing: T.thing, colours: T.colours },
    ],
  });
}
const makeLine = (c: Card) => `Make a ${c.thing!.value}!`;

/** hear two names, find both in the queue */
export function busEpisode(day: Day, world: World, rounds = 4): SceneStory {
  const all = shuffle(day.cards);
  const who = [...new Map(all.flatMap((c) => two(c)).map((x) => [x.name, x])).values()];
  return play(world, 'bus', {
    g: 'bus',
    rounds: all.slice(0, rounds).map((c) => {
      const pair = two(c);
      return { s: c.s, card: c.id, say: SAY.bus(pair[0].name, pair[1].name), two: pair.map((x) => x.name), crowd: shuffle([...pair, ...shuffle(who.filter((x) => !pair.some((p) => p.name === x.name))).slice(0, 2)]) };
    }),
  });
}
const two = (c: Card) => { const n = c.thing!.value!.split('+'); return c.thing!.art.slice(4).split('|').map((art, i) => ({ name: n[i], art })); };

/** review the other way round: the picture is given, the sentences are the choices */
export function fishEpisode(day: Day, world: World, rounds = 4): SceneStory {
  const lists = day.review!.map((l) => shuffle(l));
  return play(world, 'fish', {
    g: 'fish',
    rounds: Array.from({ length: rounds }, (_, i) => {
      const l = lists[i % lists.length], c = l.pop()!;
      const pool = day.review![i % lists.length].filter((x) => x.s.id !== c.s.id);
      const twin = pool.find((x) => x.thing!.pair === c.thing!.pair);
      const wrong = [twin, ...shuffle(pool.filter((x) => x !== twin))].filter((x): x is Card => !!x).slice(0, 2);
      const colours = shuffle(['red', 'blue', 'yellow', 'green']);
      return { s: c.s, card: c.id, art: c.thing!.art, fish: shuffle([c, ...wrong]).map((x, k) => ({ colour: colours[k], s: x.s })) };
    }),
  });
}

/** four things on the table; one goes, and Leo has it */
export function missingEpisode(day: Day, world: World, rounds = 4): SceneStory {
  const all = shuffle(day.cards);
  return play(world, 'missing', {
    g: 'missing',
    rounds: all.slice(0, rounds).map((c, i) => {
      const things = shuffle([c, ...shuffle(all.filter((x) => x !== c)).slice(0, i ? 3 : 2)]).map((x) => ({ name: x.thing!.value!, art: x.thing!.art.split('|')[1] }));
      return { s: c.s, card: c.id, things, gone: c.thing!.value! };
    }),
  });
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
  if (has('memory')) { out.push([SAY.memory, H], [SAY.memoryEnd, H]); day.cards.forEach((c) => out.push([text(c.s), K])); }
  if (has('put')) day.cards.forEach((c) => { const p = parts(c); both(c.s); out.push([SAY.put(nameOf(p.art), p.prep, nameOf(p.place)), H]); });
  if (has('torch')) { out.push([SAY.torch, H]); day.cards.forEach((c) => both(c.s)); }
  if (has('detect')) {
    out.push([SAY.detect, H], [SAY.detectMore, H], [SAY.detectEnd, H]);
    day.lost!.forEach((l) => out.push([text(l.q), K]));
    day.room!.forEach((r) => r.preps.forEach((p) => both(itIs(p, r.art))));
  }
  if (has('blank')) {
    out.push([SAY.blank, H], [SAY.countdown, H], [SAY.fly, H]);
    day.review!.flat().forEach((c) => { if (c.thing!.art.startsWith('pos:')) { both(c.s); out.push([SAY.blankSay(c.s), H]); } });
    ['on', 'in', 'under', 'next to', 'behind'].forEach((p) => out.push([p, 'hoot']));
  }
  if (day.chat) { [SAY.chat, SAY.chatEnd, SAY.visit(friendName(day)), SAY.drop(friendName(day)), SAY.you, SAY.bye].forEach((t) => out.push([t, H])); day.chat.forEach((t) => out.push([t.q, H], [t.re, H], ...ideasOf(t).map((x): [string, Voice] => [x.text, K]))); }
  if (has('count')) {
    NUM.slice(1).forEach((n) => out.push([n, 'hoot']));
    day.snacks!.forEach(([one, many, art]) => [1, 2, 3, 4, 5].forEach((n) => { const s = snack(n, one, many, art); out.push([SAY.count(n, one, many), H], [text(s), K], ...s.words.map((w): [string, Voice] => [w.t, 'hoot'])); }));
  }
  if (has('machine')) {
    out.push([SAY.machineHow, H], [SAY.machineFree, H]);
    day.cards.forEach((c) => { out.push([makeLine(c), H], [text(c.s), K]); });
    Object.values(day.toy!.make).forEach((s) => out.push([text(s), K]));
    ['big', 'small', ...day.toy!.colours].forEach((w) => out.push([w, 'hoot']));
  }
  if (has('bus')) { out.push([SAY.busIn, H], [SAY.busEnd, H]); day.cards.forEach((c) => { const [a, b] = two(c); out.push([SAY.bus(a.name, b.name), H], [text(c.s), K], [a.name, 'hoot'], [b.name, 'hoot']); }); }
  if (has('fish')) { out.push([SAY.fish, H], [SAY.red, H]); day.review!.flat().forEach((c) => out.push([text(c.s), 'hoot'], [text(c.s), K])); }
  if (has('missing')) { out.push([SAY.missing, H], [SAY.gone, H]); day.cards.forEach((c) => out.push([text(c.s), K], [c.thing!.value!, 'hoot'])); }
  if (out.length) out.push([MUM.oops, H]);
  return out;
}
