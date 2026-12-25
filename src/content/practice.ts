import { an } from './build';
import { L } from './lines';
import type { Actor, Beat, Card, Cast, Day, Home, SceneStory, Sentence, Voice, World } from './types';

/*
 * Practice inside the story world. Each episode is a little scene in the day's place
 * (Leo and Mum in the park): things appear where they live, Mum asks, Leo talks,
 * and the child taps, builds, judges and speaks.
 */

export const LEO_MUM: Cast = {
  host: { id: 'mum', voice: 'mum', talk: 'people/mum-talk', stand: 'people/mum-stand' },
  kid: { id: 'leo', voice: 'kid', point: 'people/leo-point', stand: 'people/leo-stand', jump: 'people/leo-jump' },
};

export const PARK: World = {
  bg: 'bg/park',
  cast: LEO_MUM,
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

/** everything the host (Mum, Grandpa…) says during practice (shared with scripts/voice.ts) */
export const MUM = {
  box: 'What is in the box? Tap it!',
  whatIs: 'What is it, Leo?',
  catch: (n: string) => `Catch the ${n}!`,
  snap: (n: string) => `Take a photo of the ${n}!`,
  wait: 'Wait for it!',
  pop: 'Listen! Pop the right balloon!',
  paint: 'Listen, and tap the right colour!',
  paintFree: 'Now you choose! Paint it any colour!',
  oops: 'Oops! Listen again!',
  face: 'Listen, then make my face! First the eyes, then the mouth!',
  seek: 'Who is hiding? Tap a bush!',
  heShe: 'Is it he or she?',
  board: 'Listen, and tap! Who gets on the train?',
  go: 'All aboard! Choo, choo!',
  coach: 'Listen, and tap the picture! What is it doing?',
  coachFree: 'Now you are the coach! Tap a picture!',
  faceFree: 'Now make a funny face!',
  find: (n: string) => `Can you find the ${n}?`,
  /** he has said it, and then his words fall out of the bubble */
  mixed: 'Oh no! Leo’s words fell down! Tap them, and help Leo!',
  help: 'Help Leo say it!',
  judge: 'Is Leo right? Or is he silly?',
  right: 'Yes! Leo is right!',
  fix: (n: string) => `Silly Leo! It is ${an(n)} ${n}.`,
  fixSay: (v: string) => `Silly Leo! It is ${v}.`,
  again: 'Look again!',
  echo: 'Say it with Leo!',
  clap: 'Clap with us!',
};
/** Hoot's captions at the start of each episode */
export const HOOT = {
  find: 'Can you find it?',
  build: 'Leo needs help!',
  judge: 'Listen to Leo!',
  echo: 'Say it with Leo!',
  talk: 'Your turn to talk!',
  box: 'A present! What is inside?',
  catch: 'Catch the toys!',
  sort: 'Big or small?',
  snap: 'Photo time!',
  pop: 'Balloons! Pop, pop, pop!',
  paint: 'Splash! Let’s paint!',
  face: 'Where are the eyes? Where is the mouth?',
  hide: 'Hide and seek! One, two, three!',
  board: 'Let’s fill the train!',
  coach: 'Ready, steady, go!',
  sillyFace: 'Ha ha ha! What a silly face!',
};

const fixLine = (c: Card) => c.thing!.fix ?? (c.thing!.value ? MUM.fixSay(c.thing!.value) : MUM.fix(c.thing!.name));
const rnd = (n: number) => Math.floor(Math.random() * n);
const shuffle = <T,>(a: T[]) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };

const placed = (cards: Card[]) => cards.filter((c) => c.thing);
/** shuffle, then take turns between groups, so a review day mixes all its sentence patterns */
export function draw(cards: Card[]): Card[] {
  const groups = new Map<string, Card[]>();
  for (const c of shuffle(cards)) groups.set(c.group ?? '', [...(groups.get(c.group ?? '') ?? []), c]);
  const lists = shuffle([...groups.values()]);
  const out: Card[] = [];
  while (out.length < cards.length) for (const l of lists) { const c = l.pop(); if (c) out.push(c); }
  return out;
}

/** put each card's thing on a free spot where it lives (fall back to grass, then the path) */
function place(world: World, cards: Card[]): Actor[] {
  const free: Record<Home, World['spots'][Home]> = Object.fromEntries(Object.entries(world.spots).map(([k, v]) => [k, [...v]]));
  return cards.map((c) => {
    const t = c.thing!;
    const order: Home[] = [t.home, ...Object.keys(free)];
    const home = order.find((h) => free[h].length)!;
    const spot = free[home].splice(rnd(free[home].length), 1)[0];
    // side by side, big ones shrink a little and stand behind, so none hides another
    // groups and thought bubbles have small parts: alone they may be bigger
    const lone = cards.length === 1 && /^(trio|likes|like|yuck|can|cant|pos|big|small|duo|have|many|near|far|shadow|was|now|will|ate|saw|went|why|step|want|lets|ask|morn|noon|night|of|there|than|best|but|no|must|when|did|didnt|soon):/.test(t.art) ? 27 : undefined;
    const size = Math.min(lone ?? t.size ?? spot.size, cards.length > 1 ? 24 : 99);
    return { id: t.name, art: t.art, x: size > 24 ? 50 : spot.x, y: lone ? 98 : spot.y, size, motion: spot.motion ?? t.motion, z: size > 18 && cards.length > 1 ? 2 : 3 };
  });
}

const fresh = (world: World): Actor[] => world.people.map((p) => ({ ...p }));
export const scene = (world: World, title: string, beats: Beat[]): SceneStory => ({ title, bg: world.bg, cast: world.cast, actors: fresh(world), beats });
const hostOf = (w: World) => w.cast.host;
const kidOf = (w: World) => w.cast.kid;
const caption = (text: string): Beat => ({ do: 'say', who: 'hoot', voice: 'hoot', text });
const addAll = (actors: Actor[]): Beat[] => actors.map((actor) => ({ do: 'add', actor, from: actor.motion === 'float' ? 'top' : 'pop' }) as Beat);

/** three things around the park, Mum asks for one; the child taps it, then Leo says it */
export function findEpisode(day: Day, world: World, rounds = 3): SceneStory {
  const pool = draw(placed(day.cards));
  const beats: Beat[] = [caption(HOOT.find)];
  for (let r = 0; r < rounds; r++) {
    let three = [pool[(r * 3) % pool.length], pool[(r * 3 + 1) % pool.length], pool[(r * 3 + 2) % pool.length]];
    // "find something red": only one of the three may be red
    if (three[0].thing!.find) { const a = three[0]; const seen = new Set<string | undefined>(); three = [a, ...shuffle(pool)].filter((c) => !seen.has(c.thing!.value) && seen.add(c.thing!.value)).slice(0, 3); }
    let target = three[rnd(3)];
    // he / she: the same feeling on a boy and on a girl, so only the pronoun tells them apart
    if (three[0].thing!.pair) {
      const a = pool[r];
      const b = pool.find((c) => c.thing!.pair === a.thing!.pair && c !== a)!;
      three = shuffle([a, b, shuffle(pool.filter((c) => c.thing!.pair !== a.thing!.pair))[0]]);
      target = a;
    }
    beats.push({ do: 'clear' }, ...addAll(place(world, three)), { do: 'wait', ms: 300 });
    beats.push({ do: 'find', who: hostOf(world).id, voice: hostOf(world).voice, prompt: target.thing!.find ?? MUM.find(target.thing!.name), target: target.thing!.name, s: target.s, card: target.id });
  }
  return scene(world, 'Find it', beats);
}

/** Leo wants to say what he sees, but his words are mixed up */
export function buildEpisode(day: Day, world: World, rounds = 3): SceneStory {
  const pool = draw(placed(day.cards)).slice(0, rounds);
  const beats: Beat[] = [caption(HOOT.build)];
  pool.forEach((c, i) => {
    beats.push({ do: 'clear' }, ...addAll(place(world, [c])), { do: 'wait', ms: 300 }, { do: 'build', who: kidOf(world).id, voice: kidOf(world).voice, s: c.s, card: c.id, ask: i ? MUM.help : MUM.mixed });
  });
  return scene(world, 'Help Leo', beats);
}

/** Leo says something; sometimes it is silly */
export function judgeEpisode(day: Day, world: World, rounds = 3): SceneStory {
  const all = placed(day.cards);
  const pool = draw(all).slice(0, rounds);
  const beats: Beat[] = [caption(HOOT.judge)];
  pool.forEach((c, i) => {
    // at least one true and one silly in every set of three
    const silly = i === 0 ? true : i === 1 ? false : Math.random() < 0.5;
    // many animals share "It is big.", so the silly one must be a different sentence
    const twin = c.thing!.pair && i === 0 ? all.find((x) => x !== c && x.thing!.pair === c.thing!.pair) : undefined;
    const other = twin ?? shuffle(all.filter((x) => x.s.id !== c.s.id && x.group === c.group))[0];
    // colours: "The ball is blue." for a red ball; otherwise another card's sentence
    const said: Sentence = !silly ? c.s : day.paint ? day.paint.say(c.thing!.name, other.thing!.value === c.thing!.value ? day.paint.colours.find((x) => x.name !== c.thing!.value)!.name : other.thing!.value!) : other.s;
    beats.push({ do: 'clear' }, ...addAll(place(world, [c])), { do: 'wait', ms: 300 });
    beats.push({ do: 'judge', who: kidOf(world).id, voice: kidOf(world).voice, said, truth: c.s, card: c.id, judge: MUM.judge, fix: fixLine(c), right: MUM.right, again: MUM.again });
  });
  return scene(world, 'Is Leo right?', beats);
}

/** Leo says it, the child says it, then both together */
export function echoEpisode(cards: Card[], world: World): SceneStory {
  const beats: Beat[] = [{ do: 'say', who: hostOf(world).id, voice: hostOf(world).voice, text: MUM.echo }];
  for (const c of placed(cards)) beats.push({ do: 'clear' }, ...addAll(place(world, [c])), { do: 'echo', who: kidOf(world).id, voice: kidOf(world).voice, s: c.s });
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
      beats.push({ do: 'clear' }, ...addAll(place(world, [c])), { do: 'say', who: kidOf(world).id, voice: kidOf(world).voice, s: c.s }, { do: 'clap', n: 2, gap });
    }
  });
  return scene(world, 'Chant', beats);
}

/** new things arrive; Mum turns to the child: what do you see? */
export function talkEpisode(day: Day, world: World, rounds = 4): SceneStory {
  const pool = draw(placed(day.cards)).slice(0, rounds);
  const beats: Beat[] = [caption(HOOT.talk)];
  for (const c of pool) {
    beats.push({ do: 'clear' }, ...addAll(place(world, [c])), { do: 'wait', ms: 400 });
    beats.push({ do: 'ask', voice: hostOf(world).voice, look: hostOf(world).id, text: c.ask, s: c.s, card: c.id });
  }
  return scene(world, 'Your turn', beats);
}

/** NEW GAME - mystery box: a gift wobbles; the child taps it; a thing pops out and gets named */
export function mysteryEpisode(day: Day, world: World, rounds = 3): SceneStory {
  const pool = draw(placed(day.cards)).slice(0, rounds);
  const H = hostOf(world), K = kidOf(world);
  const spot = world.spots.box?.[0] ?? { x: 64, y: 92, size: 22 };
  const beats: Beat[] = [caption(HOOT.box)];
  pool.forEach((c, i) => {
    const box: Actor = { id: 'giftbox', art: 'sticker/gift-closed', x: spot.x, y: spot.y, size: spot.size, z: 3 };
    const thing: Actor = { id: c.thing!.name, art: c.thing!.art, x: spot.x, y: spot.y - 18, size: spot.size * 0.85, motion: 'bob', z: 4 };
    beats.push({ do: 'clear' }, { do: 'add', actor: box, from: 'top' }, { do: 'say', who: H.id, voice: H.voice, text: MUM.box });
    beats.push({ do: 'mystery', box: 'giftbox', openArt: 'sticker/gift-open', thing });
    // the kid character answers the first ones, then it is the child's turn
    if (i < rounds - 1) beats.push({ do: 'pose', who: H.id, art: H.talk }, { do: 'say', who: H.id, voice: H.voice, text: MUM.whatIs }, { do: 'pose', who: K.id, art: K.point }, { do: 'say', who: K.id, voice: K.voice, s: c.s }, { do: 'pose', who: K.id, art: K.stand }, { do: 'pose', who: H.id, art: H.stand });
    else beats.push({ do: 'ask', voice: H.voice, look: H.id, text: c.ask, s: c.s, card: c.id });
  });
  return scene(world, 'Mystery box', beats);
}

/** NEW GAME - catch it: things fly back and forth; the child catches the one that is named */
export function catchEpisode(day: Day, world: World, rounds = 3): SceneStory {
  const pool = draw(placed(day.cards));
  const H = hostOf(world);
  const lanes = world.spots.air ?? [{ x: 50, y: 40, size: 15 }, { x: 50, y: 62, size: 15 }, { x: 50, y: 84, size: 15 }];
  const beats: Beat[] = [caption(HOOT.catch)];
  for (let r = 0; r < rounds; r++) {
    const three = [pool[(r * 3) % pool.length], pool[(r * 3 + 1) % pool.length], pool[(r * 3 + 2) % pool.length]];
    const target = three[rnd(3)];
    beats.push({ do: 'clear' });
    three.forEach((c, k) => beats.push({ do: 'add', actor: { id: c.thing!.name, art: c.thing!.art, x: lanes[k % lanes.length].x, y: lanes[k % lanes.length].y, size: lanes[k % lanes.length].size + (k % 2), motion: 'fly', z: 6 }, from: 'right' }));
    beats.push({ do: 'find', who: H.id, voice: H.voice, prompt: MUM.catch(target.thing!.name), target: target.thing!.name, s: target.s, card: target.id });
  }
  return scene(world, 'Catch it', beats);
}

/** NEW GAME - sort: one thing arrives; the child picks one of two answers (big / small…) */
export function sortEpisode(day: Day, world: World, rounds = 4): SceneStory {
  const all = placed(day.cards).filter((c) => c.thing!.value);
  // alternate the answers so it is never always the same button
  const byVal = (v: string) => shuffle(all.filter((c) => c.thing!.value === v));
  const vals = day.sort!.options.map((o) => o.value);
  const pool: Card[] = [];
  const lists = vals.map(byVal);
  for (let i = 0; pool.length < rounds && i < 20; i++) { const l = lists[(i + rnd(2)) % lists.length]; const c = l.pop(); if (c) pool.push(c); }
  const beats: Beat[] = [caption(HOOT.sort)];
  for (const c of pool) {
    beats.push({ do: 'clear' }, { do: 'add', actor: { id: c.thing!.name, art: c.thing!.art, x: 58, y: 96, size: c.thing!.size ?? 18, motion: 'bob', z: 3 }, from: 'right' }, { do: 'wait', ms: 300 });
    beats.push({ do: 'sort', prompt: day.sort!.prompt, options: day.sort!.options, answer: c.thing!.value!, s: c.s, card: c.id, again: MUM.again });
  }
  return scene(world, 'Big or small', beats);
}

/** NEW GAME - photo snap: animals walk past a camera frame; snap the one that is named */
export function snapEpisode(day: Day, world: World, rounds = 2): SceneStory {
  const pool = draw(placed(day.cards));
  const beats: Beat[] = [caption(HOOT.snap)];
  for (let r = 0; r < rounds; r++) {
    const three = [pool[(r * 3) % pool.length], pool[(r * 3 + 1) % pool.length], pool[(r * 3 + 2) % pool.length]];
    const target = three[1 + rnd(2)]; // never the first in the parade, so the child has to wait and listen
    const parade: Actor[] = three.map((c) => ({ id: c.thing!.name, art: c.thing!.art, x: 118, y: 97, size: c.thing!.size ?? 18, z: 3, hidden: true }));
    beats.push({ do: 'clear' }, { do: 'snap', prompt: MUM.snap(target.thing!.name), parade, target: target.thing!.name, s: target.s, card: target.id, again: MUM.wait });
  }
  return scene(world, 'Photo snap', beats);
}

/** NEW GAME - balloon pop: balloons rise with things from earlier days; pop the one the sentence is about */
export function popEpisode(day: Day, world: World): SceneStory {
  const beats: Beat[] = [caption(HOOT.pop), { do: 'say', who: hostOf(world).id, voice: hostOf(world).voice, text: MUM.pop }];
  const lists = day.review ?? [day.cards];
  // one round per earlier day; if there are only a few, one more from the newest
  for (const cards of lists.length > 3 ? lists : [...lists, lists[lists.length - 1]]) {
    const pool = shuffle(placed(cards));
    const target = pool[0];
    // "It is big." fits many animals: the others must not fit the sentence
    const wrong = pool.filter((c) => c.s.id !== target.s.id).slice(0, 2);
    const colours = shuffle(['red', 'blue', 'yellow', 'green']);
    const balloons = shuffle([target, ...wrong]).map((c, i) => ({ id: c.thing!.name, art: c.thing!.art, balloon: `sticker/balloon-${colours[i]}` }));
    beats.push({ do: 'clear' }, { do: 'pop', balloons, target: target.thing!.name, s: target.s, card: target.id, again: MUM.again });
  }
  return scene(world, 'Balloon pop', beats);
}

/** NEW GAME - paint it: a colourless thing; the child paints it the colour they hear, then chooses colours freely */
export function paintEpisode(day: Day, world: World, rounds = 3, free = 2): SceneStory {
  const P = day.paint!;
  const H = hostOf(world);
  const pool = draw(placed(day.cards));
  const beats: Beat[] = [caption(HOOT.paint), { do: 'say', who: H.id, voice: H.voice, text: MUM.paint }];
  pool.slice(0, rounds + free).forEach((c, i) => {
    const n = c.thing!.name;
    const listen = i < rounds;
    const colours = P.colours.map((x) => ({ ...x, done: `${P.base(n)}-${x.name}`, s: P.say(n, x.name) }));
    const right = colours.find((x) => x.name === c.thing!.value)!;
    // listening rounds show four pots, free rounds show them all
    const shown = listen ? shuffle([right, ...shuffle(colours.filter((x) => x !== right)).slice(0, 3)]) : colours;
    beats.push({ do: 'clear' }, { do: 'add', actor: { id: n, art: P.base(n), x: 50, y: 96, size: 29, z: 3 }, from: 'pop' });
    if (i === rounds) beats.push({ do: 'say', who: H.id, voice: H.voice, text: MUM.paintFree });
    beats.push({ do: 'paint', who: n, base: P.base(n), answer: listen ? c.thing!.value : undefined, colours: shown, card: c.id, again: MUM.oops });
  });
  return scene(world, 'Paint it', beats);
}

/** NEW GAME - face maker: hear "I am sad.", then pick the eyes and the mouth that fit; last, a free funny face */
export function faceEpisode(day: Day, world: World, rounds = 3): SceneStory {
  const all = day.faces!;
  const names = all.map((f) => f.feeling);
  const H = hostOf(world);
  const beats: Beat[] = [caption(HOOT.face), { do: 'say', who: H.id, voice: H.voice, text: MUM.face }];
  // a yawn and a surprised "oh!" are both round mouths: never offer them together
  const round = ['sleepy', 'surprised'];
  const three = (right: string) => {
    const wrong = shuffle(names.filter((n) => n !== right && !(round.includes(right) && round.includes(n))));
    const [a, ...rest] = wrong;
    return shuffle([right, a, rest.find((n) => !(round.includes(a) && round.includes(n)))!]);
  };
  for (const f of shuffle(all).slice(0, rounds)) {
    beats.push({ do: 'clear' }, { do: 'face', answer: f.feeling, options: { eyes: three(f.feeling), mouths: three(f.feeling) }, faces: all, card: f.card, again: MUM.oops, silly: HOOT.sillyFace });
  }
  beats.push({ do: 'say', who: H.id, voice: H.voice, text: MUM.faceFree }, { do: 'face', options: { eyes: names, mouths: names }, faces: all, again: MUM.oops, silly: HOOT.sillyFace });
  return scene(world, 'Make a face', beats);
}

/** NEW GAME - hide and seek: tap a bush, a child pops up; is it he or she? */
export function hideEpisode(day: Day, world: World, rounds = 2): SceneStory {
  const all = shuffle(placed(day.cards));
  const by = { He: all.filter((c) => c.thing!.pronoun === 'He'), She: all.filter((c) => c.thing!.pronoun === 'She') };
  const beats: Beat[] = [caption(HOOT.hide)];
  for (let r = 0; r < rounds; r++) {
    // two of one, one of the other; the next round the other way round
    const two = r % 2 ? by.He : by.She, one = r % 2 ? by.She : by.He;
    const kids = shuffle([two.pop()!, two.pop()!, one.pop()!]).map((c) => ({ name: c.thing!.name, art: c.thing!.art, who: c.thing!.pronoun!, s: c.s, card: c.id }));
    beats.push({ do: 'clear' }, { do: 'seek', kids, seek: MUM.seek, ask: MUM.heShe, again: MUM.again });
  }
  return scene(world, 'Hide and seek', beats);
}

/** NEW GAME - fill the train: passengers from all earlier days wait; a sentence calls each one aboard */
export function boardEpisode(day: Day, world: World, rounds = 2): SceneStory {
  const H = hostOf(world);
  const lists = (day.review ?? [day.cards]).map((l) => shuffle(placed(l)));
  const beats: Beat[] = [caption(HOOT.board), { do: 'say', who: H.id, voice: H.voice, text: MUM.board }];
  for (let r = 0; r < rounds; r++) {
    // one passenger from every day, never two that could share a sentence
    const crowd = shuffle(lists.map((l) => l.pop()!)).map((c) => ({ id: c.thing!.name, art: c.thing!.art, s: c.s, card: c.id }));
    beats.push({ do: 'clear' }, { do: 'board', crowd, order: shuffle(crowd.map((c) => c.id)).slice(0, 4), go: MUM.go });
  }
  return scene(world, 'Fill the train', beats);
}

/** NEW GAME - be the coach: hear "The dog is jumping.", pick the action, and the dog does it; last, the child is the coach */
export function coachEpisode(day: Day, world: World, rounds = 4): SceneStory {
  const C = day.coach!;
  const H = hostOf(world);
  const animals = shuffle(C.animals);
  const verbs = shuffle(C.actions.map((a) => a.name));
  const actionsOf = (animal: string) => C.actions.map((a) => {
    const c = day.cards.find((x) => x.group === animal && x.thing!.value === a.name)!;
    return { name: a.name, icon: a.icon, art: c.thing!.art, s: c.s, card: c.id };
  });
  const beats: Beat[] = [caption(HOOT.coach), { do: 'say', who: H.id, voice: H.voice, text: MUM.coach }];
  for (let r = 0; r <= rounds; r++) {
    const animal = animals[r % animals.length];
    const all = actionsOf(animal.name);
    const free = r === rounds;
    const right = all.find((a) => a.name === verbs[r])!;
    beats.push({ do: 'clear' }, { do: 'add', actor: { id: animal.name, art: animal.art, x: 50, y: 98, size: 24, z: 3 }, from: 'pop' });
    if (free) beats.push({ do: 'say', who: H.id, voice: H.voice, text: MUM.coachFree });
    beats.push({ do: 'act', who: animal.name, stand: animal.art, answer: free ? undefined : right.name, free: free ? 3 : undefined, actions: free ? all : shuffle([right, ...shuffle(all.filter((a) => a !== right)).slice(0, 2)]), again: MUM.oops });
  }
  return scene(world, 'Be the coach', beats);
}

const sentence = (s: Sentence) => s.words.map((w) => w.t).join(' ') + s.end;

/** every line practice can say, with its voice, so they can all be recorded ahead of time */
export function practiceLines(day: Day): [string, Voice][] {
  const out: [string, Voice][] = [];
  const H = day.world!.cast.host.voice, K = day.world!.cast.kid.voice;
  Object.values(HOOT).forEach((t) => out.push([t, 'hoot']));
  [MUM.mixed, MUM.help, MUM.judge, MUM.right, MUM.again, MUM.echo, MUM.clap, MUM.box, MUM.whatIs, MUM.wait].forEach((t) => out.push([t, H]));
  if (day.flow?.includes('pop')) {
    out.push([MUM.pop, H]);
    for (const c of placed((day.review ?? [day.cards]).flat())) out.push([sentence(c.s), H], [sentence(c.s), K], [c.thing!.name, 'hoot']);
  }
  if (day.flow?.includes('board')) {
    out.push([MUM.board, H], [MUM.go, H]);
    for (const c of placed((day.review ?? []).flat())) out.push([sentence(c.s), H], [sentence(c.s), K], [c.thing!.name, 'hoot']);
  }
  if (day.flow?.includes('hide')) out.push([MUM.seek, H], [MUM.heShe, H], ['He!', 'hoot'], ['She!', 'hoot']);
  if (day.faces) {
    [MUM.face, MUM.faceFree, MUM.oops].forEach((t) => out.push([t, H]));
    for (const f of day.faces) out.push([sentence(f.s), H], [sentence(f.s), K]);
  }
  if (day.paint) {
    [MUM.paint, MUM.paintFree, MUM.oops].forEach((t) => out.push([t, H]));
    for (const c of placed(day.cards)) {
      out.push([sentence(c.s), H], [c.thing!.find!, H]);
      for (const x of day.paint.colours) out.push([sentence(day.paint.say(c.thing!.name, x.name)), K]);
    }
  }
  if (day.coach) {
    [MUM.coach, MUM.coachFree, MUM.oops].forEach((t) => out.push([t, H]));
    for (const c of placed(day.cards)) out.push([sentence(c.s), H]);
  }
  if (day.sort) out.push([day.sort.prompt, H]);
  for (const c of placed(day.cards)) {
    const n = c.thing!.name;
    const f = day.flow;
    if (!f || f.includes('find')) out.push([c.thing!.find ?? MUM.find(n), H]);
    if (f?.includes('catch')) out.push([MUM.catch(n), H]);
    if (f?.includes('snap')) out.push([MUM.snap(n), H]);
    if (!f || f.includes('judge')) out.push([fixLine(c), H]);
    out.push([c.ask, H], [sentence(c.s), K], [n, 'hoot']);
  }
  return out;
}
