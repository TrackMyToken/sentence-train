import { S, an, solo } from '../build';
import type { Card, Day, Sentence, Stop } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 33 - a trip with Cami the camel: I went, I ate, I saw.
const P = host('cami', 'camel', 28);
const PLACES: [string, string][] = [['beach', 'bg/beach'], ['zoo', 'bg/zoo'], ['farm', 'bg/farm'], ['castle', 'bg/castle'], ['forest', 'bg/forest']];
const FOODS: [string, string][] = [['a pizza', 'food/pizza'], ['a cake', 'food/cake'], ['an apple', 'sticker/apple'], ['a banana', 'sticker/banana'], ['an ice cream', 'food/icecream']];
const SEEN: [string, string][] = [['lion', 'sticker/lion'], ['frog', 'sticker/frog'], ['elephant', 'sticker/elephant'], ['cow', 'sticker/cow'], ['robot', 'sticker/robot']];
export const went = (p: string, end: Sentence['end'] = '.') => S(`I:who@icon/me went:doing@icon/walk to:small the_${p}:where@bg/${p}`, end);
export const ate = (f: string, art: string, end: Sentence['end'] = '.') => S(`I:who@icon/me ate:doing@ate;${art} ${f.replace(/ /g, '_')}:thing@${art}`, end);
export const saw = (n: string, end: Sentence['end'] = '.') => S(`I:who@icon/me saw:doing@icon/eyes ${an(n)}:small ${n}:thing@sticker/${n}`, end);

const card = (id: string, s: Sentence, art: string, name: string, ask: string, find: string, fix: string): Card => ({ id, s, scene: solo(art, 'meadow', 'bob', 48), ask, group: 'trip', thing: { name, art, home: 'middle', value: name, find, fix } });
const W = PLACES.map(([p, bg]) => card(`went-${p}`, went(p), `went:${bg}`, p, 'Where did you go?', `You went to the ${p}! Tap it!`, `Silly Leo! You went to the ${p}!`));
const A = FOODS.map(([f, a]) => card(`ate-${f.replace(/ /g, '-')}`, ate(f, a), `ate:${a}`, f, 'What did you eat?', `You ate ${f}! Tap it!`, `Silly Leo! You ate ${f}!`));
const B = SEEN.map(([n, a]) => card(`saw-${n}`, saw(n), `saw:${a}`, n, 'What did you see?', `You saw ${an(n)} ${n}! Tap it!`, `Silly Leo! You saw ${an(n)} ${n}!`));
const stop = (c: Card): Stop => ({ name: c.thing!.name, art: c.thing!.art, s: c.s, card: c.id });

export const d33: Day = {
  id: 'd33', n: 33, unit: 5, title: 'I went, I ate, I saw',
  recipe: [{ t: 'I went', r: 'doing', pic: 'icon/walk' }, { t: 'to the beach', r: 'where', pic: 'bg/beach' }, { t: 'I saw', r: 'doing', pic: 'icon/eyes' }, { t: 'a lion', r: 'thing', pic: 'sticker/lion' }],
  intro: 'Phew! Sand, sand, sand! And a very big, hot sun!',
  story: [],
  scene: {
    title: 'Ten pizzas in a hump', bg: 'bg/desert', cast: P.cast,
    actors: P.actors(prop('pic', 'went:bg/beach|people/cami-stand', 48, 25, 97)),
    beats: [
      ...P.owl('It is so hot in the desert! Leo wants to sit down.'),
      ...P.leoComes(),
      ...P.says('Hello, little friend! I am Cami! I walk, and walk, and walk!'),
      ...P.leo('Where did you go yesterday, Cami?'),
      ...P.show('pic'),
      ...P.says(went('beach')),
      ...P.turn('pic', 'food/pizza'),
      ...P.says('And I ate ten pizzas!', 'cheer'),
      ...P.leo('Ten pizzas? Where are they now?', 'jump'),
      ...P.says('In my hump! Look! It is very full!'),
      ...P.turn('pic', 'big:paint/fish-blue'),
      ...P.says('And I saw a fish! It said: Hello, big horse!'),
      ...P.leo('Ha ha! You are not a horse!', 'wave'),
      ...P.turn('pic', 'went:bg/zoo|people/leo-wave'),
      ...P.ask('And you, Leo? Where did you go?', went('zoo')),
      ...P.turn('pic', 'saw:sticker/lion'),
      ...P.leo(saw('lion', '!')),
      ...P.says('A lion? Oh! And then?', 'wow'),
      ...P.leo('The lion saw me too! It said: Meow!', 'jump'),
      ...P.says('Ha ha ha! What a funny lion! Tell me more! I love trips!', 'cheer'),
    ],
  },
  chant: [went('beach'), A[0].s, saw('lion'), went('zoo')],
  cards: [...W, ...A, ...B],
  stops: [W.map(stop), A.map(stop), B.map(stop)],
  chat: [
    { q: 'Where did you go this week?', art: 'went:bg/street', hint: 'I went to the shop with Papa!', re: 'How nice! I want to come, too! But my hump is too big for your car!',
      ideas: ['went:bg/shop|people/dad-stand', 'went:bg/park I went to the park!', 'went:bg/classroom I went to school!'] },
    { q: 'What did you eat today?', art: 'food/soup', hint: 'I ate bread and an egg!', re: 'Yummy! Is there more for me?',
      ideas: ['duo:food/bread|food/egg', 'duo:sticker/banana|sticker/apple I ate a banana and an apple!', 'food/soup I ate soup!'] },
    { q: 'What did you see outside? Tell me two things!', art: 'icon/eyes', hint: 'I saw a dog and a big bus!', re: 'You have very good eyes!',
      ideas: ['duo:sticker/dog|sticker/bus', 'duo:sticker/bird|sticker/tree I saw a bird and a tree!', 'duo:sticker/car|sticker/cat I saw a car and a cat!'] },
  ],
  world: P.world('bg/desert', ROOMY),
  flow: ['echo', 'find', 'trip', 'judge', 'build', 'talk', 'chat'],
  tip: 'At dinner, everybody tells three things: "I went… I ate… I saw…" You start, and make one of them silly: "I saw a cow in the office!" Three short sentences in a row are his first real story, so let him finish even when the grammar is wobbly.',
  sticker: 'people/cami-cheer',
};
