import { S } from '../build';
import type { Card, Day } from '../types';
import { d09 } from './d09';
import { d10 } from './d10';
import { d11 } from './d11';
import { THREE, host, prop } from './kit';

// Day 12 - review of Days 9-11: a treasure hunt with Captain Coco the crocodile.
const P = host('coco', 'croc');
/** earlier cards with the same ids, so the practice counts for them, standing on this beach */
const here = (cs: Card[]) => cs.map((c): Card => ({ ...c, thing: { ...c.thing!, home: 'middle' } }));
const A = here(d09.cards), B = here(d10.cards), C = here(d11.cards);
const they = (v: string) => B.find((c) => c.id === `they-${v}`)!;
const every = (l: Card[], k: number, n: number) => l.filter((_, i) => i % k === 0).slice(0, n);

export const d12: Day = {
  id: 'd12', n: 12, unit: 2, title: 'The treasure hunt',
  recipe: [{ t: 'The dog is', r: 'who', pic: 'do/dog' }, { t: 'They are', r: 'who', pic: they('jumping').thing!.art }, { t: 'The boy is', r: 'who', pic: 'kids/sam-happy' }],
  intro: 'Ahoy! Today we sail with a captain, and we look for treasure!',
  story: [],
  scene: {
    title: 'Captain Coco’s map', bg: 'bg/beach', cast: P.cast,
    actors: P.actors(prop('dog', 'act/dog-swim', 48, 22), prop('friends', they('running').thing!.art, 50, 28), prop('chest', 'prop/chest', 50, 24), prop('boy', 'eat/sam-banana', 50, 22)),
    beats: [
      ...P.owl('Leo is at the beach. Who is that?'),
      ...P.leoComes(),
      ...P.says('Ahoy! I am Captain Coco! Don’t worry, I only eat bananas!'),
      ...P.leo('Hello, Captain! What are you looking for?', 'wave'),
      ...P.says('My treasure! First, look at the water! Splash!'),
      ...P.show('dog', 'left'),
      ...P.leo(S('The:small dog:who@do/dog is:doing swimming:doing@leo-do/swim', '!')),
      ...P.hide('dog'),
      ...P.says('Now look at the sand! So many feet!', 'wow'),
      ...P.show('friends', 'right'),
      ...P.ask('What are they doing?', S(`They:who@${they('jumping').thing!.art} are:doing running:doing@leo-do/run`)),
      ...P.hide('friends'),
      ...P.show('boy'),
      ...P.says('Hey! Who has my banana?', 'wow'),
      ...P.leo(S('The_boy:who@kids/sam-happy is:doing eating:doing@leo-do/eat a:small banana:thing@banana', '!')),
      ...P.hide('boy'),
      ...P.show('chest', 'top'),
      ...P.says('Look! My treasure box! But it is far, far away. Let’s sail!', 'cheer'),
    ],
  },
  chant: [A[0].s, they('dancing').s, C[0].s, A[8].s],
  cards: [...every(A, 3, 6), ...every(B, 2, 6), ...every(C, 2, 6)],
  review: [A, B, C],
  world: P.world('bg/beach', THREE),
  flow: ['map', 'pop', 'echo', 'judge', 'build', 'talk'],
  tip: 'Hide a small treasure at home. At each stop he says one sentence about what he sees before he gets the next clue: "Mama is cooking." "They are playing." "The boy is eating." If "is" and "are" still get mixed up, replay Day 10.',
  sticker: 'prop/chest-open',
};
