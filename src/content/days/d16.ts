import { S } from '../build';
import type { Card, Day } from '../types';
import { d13 } from './d13';
import { d14 } from './d14';
import { d15 } from './d15';
import { THREE, host, prop } from './kit';

// Day 16 - review of Days 13-15: a night at the camp with Ranger Rocky the raccoon.
const P = host('rocky', 'raccoon');
const here = (cs: Card[]) => cs.map((c): Card => ({ ...c, thing: { ...c.thing!, home: 'middle' } }));
const A = here(d13.cards), B = here(d14.cards), C = here(d15.cards);
const every = (l: Card[], k: number, n: number) => l.filter((_, i) => i % k === 0).slice(0, n);
const by = (l: Card[], id: string) => l.find((c) => c.id === id)!;

export const d16: Day = {
  id: 'd16', n: 16, unit: 2, title: 'The campfire night',
  recipe: [{ t: 'I like', r: 'who', pic: 'like:food/cake' }, { t: 'She likes', r: 'who', pic: 'likes:kids/zoe-happy|food/cheese' }, { t: 'I can', r: 'ask', pic: 'can:leo-do/climb' }],
  intro: 'Shh! It is night! Today we sleep in a tent, and we sit by the fire!',
  story: [],
  scene: {
    title: 'Ranger Rocky’s camp', bg: 'bg/camp', cast: P.cast,
    actors: P.actors(prop('fire', 'prop/campfire', 57, 23), prop('sweet', 'prop/marshmallow', 33, 17), prop('girl', 'likes:kids/zoe-happy|prop/marshmallow', 33, 23)),
    beats: [
      ...P.owl('Leo goes camping! Look at the lights!'),
      ...P.leoComes(),
      ...P.says('Welcome to my camp! I am Ranger Rocky! Can you climb a tree?'),
      ...P.leo(S('I:who@icon/me can:ask@can;leo-do/jump climb:doing@leo-do/climb', '!'), 'jump'),
      ...P.says('Good! And now, the fire!', 'cheer'),
      ...P.show('fire'),
      ...P.show('sweet', 'top'),
      ...P.says('This is a marshmallow! It is soft and sweet! Do you like it?'),
      ...P.leo(S('I:who@icon/me like:doing@like;prop/marshmallow marshmallows:thing@prop/marshmallow', '!'), 'jump'),
      ...P.hide('sweet'),
      ...P.show('girl', 'left'),
      ...P.ask('Here is Zoe! What does she like?', S('She:who@kids/zoe-happy likes:doing@like;prop/marshmallow marshmallows:thing@prop/marshmallow')),
      ...P.hide('girl'),
      ...P.owl('Rrrrumble! What is that noise? Is it a monster?'),
      ...P.leo('Help! A monster!', 'wave'),
      ...P.says('Oh! Sorry! That is my tummy! I like marshmallows too!', 'wow'),
      ...P.owl('Ha ha ha! No monster! Only a hungry raccoon!'),
      ...P.says('Come and sit by the fire! Let’s play cards!', 'cheer'),
    ],
  },
  chant: [by(A, 'like-pizza').s, by(A, 'dont-soup').s, by(B, 'likes-she-cheese').s, by(C, 'can-jump').s],
  // a third of each day, and always the four in the chant
  cards: [...new Set([by(A, 'like-pizza'), by(A, 'dont-soup'), by(B, 'likes-she-cheese'), by(C, 'can-jump'), ...every(A, 3, 6), ...every(B, 3, 6), ...every(C, 3, 6)])],
  review: [A, B, C],
  world: P.world('bg/camp', THREE),
  flow: ['memory', 'echo', 'pop', 'judge', 'build', 'talk'],
  tip: 'Make a camp at home: a blanket over two chairs and a torch. Take turns: "I like… I don’t like… I can… I can’t…" Then talk about the family: "She likes tea!" "He likes cricket!" The quiet, dark place helps him talk more.',
  sticker: 'prop/campfire',
};
