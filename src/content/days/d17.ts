import { solo } from '../build';
import { pos, thingIs, type Prep } from '../places';
import type { Card, Day } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 17 - Tilly the mouse and the messy bedroom: The cat is on the bed!
const P = host('tilly', 'mouse', 20);
const ART: Record<string, string> = { cat: 'do/cat', dog: 'do/dog', ball: 'sticker/ball', teddy: 'sticker/teddy', mouse: 'people/tilly-cheer' };
const AT: [string, string, Prep[]][] = [
  ['cat', 'home/bed', ['on', 'under']], ['teddy', 'home/bed', ['on', 'under']],
  ['ball', 'home/table', ['on', 'under']], ['dog', 'home/table', ['on', 'under']],
  ['teddy', 'home/chair', ['on', 'under']], ['cat', 'home/chair', ['on', 'under']],
  ['cat', 'home/box', ['in']], ['dog', 'home/box', ['in']], ['ball', 'home/box', ['in']], ['teddy', 'home/box', ['in']],
];
const say = (n: string, p: Prep, f: string, end: '.' | '!' = '.') => thingIs(n, ART[n], p, f, end);

export const cards: Card[] = AT.flatMap(([n, f, preps]) => preps.map((p): Card => {
  const place = f.split('/')[1], s = say(n, p, f), art = pos(p, ART[n], f);
  return {
    id: `${n}-${p}-${place}`, s, scene: solo(art, 'room', 'bob', 52), ask: `Where is the ${n}?`, group: 'where',
    thing: { name: `${n} ${p} the ${place}`, art, home: 'middle', value: `${n}${p}${place}`, pair: p === 'in' ? undefined : `${n}${place}`, find: `The ${n} is ${p} the ${place}! Tap it!`, fix: `Silly Leo! The ${n} is ${p} the ${place}!` },
  };
}));

export const d17: Day = {
  id: 'd17', n: 17, unit: 3, title: 'On, in, under',
  recipe: [{ t: 'The cat', r: 'who', pic: 'do/cat' }, { t: 'is under', r: 'where', pic: pos('under', 'sticker/ball', 'home/table') }, { t: 'the bed', r: 'thing', pic: 'home/bed' }],
  intro: 'Oh my! What a messy room! Where is everything?',
  story: [],
  scene: {
    title: 'Where is Teddy?', bg: 'bg/bedroom', cast: P.cast,
    actors: P.actors(prop('bed', 'home/bed', 48, 25, 98), prop('table', 'home/table', 48, 26, 98), prop('box', 'home/box', 48, 27, 98)),
    beats: [
      ...P.owl('It is time for bed. But Leo can’t find his teddy!'),
      ...P.leoComes(),
      ...P.leo('Where is my teddy?'),
      ...P.says('Squeak! Hello! I am Tilly! I live in your room! I can help!'),
      ...P.show('bed'),
      ...P.says('Look on the bed!'),
      ...P.turn('bed', pos('on', ART.cat, 'home/bed')),
      ...P.leo(say('cat', 'on', 'home/bed', '!')),
      ...P.says('Eek! A cat! Look under the bed!', 'wow'),
      ...P.turn('bed', pos('under', 'home/shoe', 'home/bed')),
      ...P.leo('Yuck! Only my old shoe!', 'wave'),
      ...P.hide('bed'),
      ...P.show('table'),
      ...P.turn('table', pos('under', ART.dog, 'home/table')),
      ...P.ask('Woof! Where is the dog?', say('dog', 'under', 'home/table')),
      ...P.hide('table'),
      ...P.show('box', 'top'),
      ...P.says('What is in the box?'),
      ...P.turn('box', pos('in', ART.teddy, 'home/box')),
      ...P.leo(say('teddy', 'in', 'home/box', '!'), 'jump'),
      ...P.says('Hooray! But, oh, that box is my bed!', 'wow'),
      ...P.leo('Sleep on my bed, Tilly! It is very big!', 'wave'),
      ...P.says('Yippee! But first, let’s tidy up!', 'cheer'),
    ],
  },
  chant: [say('cat', 'on', 'home/bed'), say('cat', 'under', 'home/bed'), say('teddy', 'in', 'home/box'), say('ball', 'on', 'home/table')],
  cards,
  world: P.world('bg/bedroom', ROOMY),
  flow: ['echo', 'put', 'find', 'judge', 'build', 'talk'],
  tip: 'Play with one toy and one box: put the toy on, in, then under the box, and ask "Where is it?" Let him hide it for you and tell you where to look. At tidy-up time say the whole thing: "Put the car in the box. Put the shoes under the bed."',
  sticker: 'people/tilly-cheer',
};
