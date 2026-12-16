import { solo } from '../build';
import { pos, thingIs, type Prep } from '../places';
import type { Card, Day } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 18 - Fern the fox's night walk: The bear is behind the tree!
const P = host('fern', 'fox');
const ART: Record<string, string> = { bunny: 'sticker/bunny', bear: 'sticker/bear', frog: 'sticker/frog', duck: 'sticker/duck', dog: 'do/dog', cat: 'do/cat', mouse: 'sticker/mouse', snail: 'sticker/snail' };
const AT: [string, string][] = [
  ['bunny', 'sticker/tree'], ['bear', 'sticker/tree'], ['frog', 'home/rock'], ['duck', 'home/rock'],
  ['dog', 'home/tent'], ['cat', 'home/tent'], ['mouse', 'home/bush'], ['snail', 'home/bush'],
];
const say = (n: string, p: Prep, f: string, end: '.' | '!' = '.') => thingIs(n, ART[n], p, f, end);

export const cards: Card[] = AT.flatMap(([n, f]) => (['next to', 'behind'] as Prep[]).map((p): Card => {
  const place = f.split('/')[1], art = pos(p, ART[n], f);
  return {
    id: `${n}-${p.replace(' ', '')}-${place}`, s: say(n, p, f), scene: solo(art, 'meadow', 'bob', 52), ask: `Where is the ${n}?`, group: 'where',
    thing: { name: `${n} ${p} the ${place}`, art, home: 'middle', value: `${n}${p}${place}`, pair: `${n}${place}`, find: `The ${n} is ${p} the ${place}! Tap it!`, fix: `Silly Leo! The ${n} is ${p} the ${place}!` },
  };
}));

export const d18: Day = {
  id: 'd18', n: 18, unit: 3, title: 'Next to, behind',
  recipe: [{ t: 'The bear', r: 'who', pic: 'sticker/bear' }, { t: 'is behind', r: 'where', pic: pos('behind', 'sticker/ball', 'home/rock') }, { t: 'the tree', r: 'thing', pic: 'sticker/tree' }],
  intro: 'It is dark in the forest! Take your torch! Who is hiding there?',
  story: [],
  scene: {
    title: 'The night walk', bg: 'bg/forest', cast: P.cast,
    actors: P.actors(prop('torch', 'prop/torch', 48, 20), prop('tree', 'sticker/tree', 48, 27, 98), prop('rock', 'home/rock', 48, 27, 98)),
    beats: [
      ...P.owl('Hoo hoo! It is night. I love the night!'),
      ...P.leoComes(),
      ...P.says('Hi, Leo! I am Fern the fox! Are you ready for a night walk?'),
      ...P.show('torch', 'top'),
      ...P.leo('Yes! I have a torch!', 'jump'),
      ...P.hide('torch'),
      ...P.show('tree'),
      ...P.says('Shh! I can hear something!'),
      ...P.turn('tree', pos('behind', ART.bear, 'sticker/tree')),
      ...P.leo(say('bear', 'behind', 'sticker/tree', '!'), 'wave'),
      ...P.says('Don’t be scared! It is only Baby Bear! He wants to play!'),
      ...P.turn('tree', pos('next to', ART.bear, 'sticker/tree')),
      ...P.leo(say('bear', 'next to', 'sticker/tree', '!')),
      ...P.hide('tree'),
      ...P.show('rock', 'left'),
      ...P.turn('rock', pos('behind', ART.frog, 'home/rock')),
      ...P.ask('Ribbit! Where is the frog?', say('frog', 'behind', 'home/rock')),
      ...P.hide('rock'),
      ...P.says('Oh no! Leo! Something is behind me! It is big and orange!', 'wow'),
      ...P.leo('Ha ha! Fern! That is your tail!', 'jump'),
      ...P.says('My tail! Silly me! Come on, let’s look for more animals!', 'cheer'),
    ],
  },
  chant: [say('bear', 'behind', 'sticker/tree'), say('bear', 'next to', 'sticker/tree'), say('frog', 'behind', 'home/rock'), say('dog', 'next to', 'home/tent')],
  cards,
  world: P.world('bg/forest', ROOMY),
  flow: ['echo', 'torch', 'judge', 'find', 'build', 'talk'],
  tip: 'Turn off the lights and use a real torch: "What is next to the door? What is behind the chair?" Then hide behind things yourself: "Where is Papa? He is behind the door!" Let him sit next to different people at dinner and say who he is next to.',
  sticker: 'prop/torch',
};
