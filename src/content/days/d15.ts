import { S, solo } from '../build';
import type { Card, Day, Move } from '../types';
import { THREE, host, prop } from './kit';

// Day 15 - superhero school with Captain Zoom the squirrel: I can jump! I can't fly!
const P = host('zoom', 'hero');
/** [what, picture, can a child really try it at home?] */
const DO: [string, string, boolean][] = [
  ['jump', 'jump', true], ['dance', 'dance', true], ['sing', 'sing', true], ['run', 'run', true], ['climb', 'climb', false], ['swim', 'swim', false],
  ['draw', 'draw', false], ['cook', 'cook', false], ['fly', 'fly', false], ['lift a car', 'lift', false],
];
const pic = (v: string) => `leo-do/${DO.find((d) => d[0] === v)![1]}`;
const v_ = (v: string) => `${v.replace(/ /g, '_')}:doing@${pic(v)}`;
const can = (v: string, end: '.' | '!' = '.') => S(`I:who@icon/me can:ask@can;${pic('jump')} ${v_(v)}`, end);
const cant = (v: string, end: '.' | '!' = '.') => S(`I:who@icon/me can’t:ask@cant;${pic('fly')} ${v_(v)}`, end);

const cards = DO.flatMap(([v]): Card[] => {
  const key = v.replace(/ /g, '');
  const no: Card = { id: `cant-${key}`, s: cant(v), scene: solo(`cant:${pic(v)}`, 'meadow', 'bob'), ask: 'Oh no! What does Leo say?', group: 'cant',
    thing: { name: `can’t ${v}`, art: `cant:${pic(v)}`, home: 'middle', value: v, pair: v, find: `I can’t ${v}! Tap it!`, fix: `Silly Leo! You can’t ${v}!` } };
  // nobody can fly or lift a car
  if (v === 'fly' || v === 'lift a car') return [{ ...no, thing: { ...no.thing!, pair: undefined } }];
  return [{ id: `can-${key}`, s: can(v), scene: solo(`can:${pic(v)}`, 'meadow', 'bob'), ask: 'Wow! What does Leo say?', group: 'can',
    thing: { name: `can ${v}`, art: `can:${pic(v)}`, home: 'middle', value: v, pair: v, find: `I can ${v}! Tap it!`, fix: `Silly Leo! You can ${v}!` } }, no];
});

export const d15: Day = {
  id: 'd15', n: 15, unit: 2, title: 'I can… / I can’t…',
  recipe: [{ t: 'I', r: 'who', pic: 'icon/me' }, { t: 'can', r: 'ask', pic: 'can:leo-do/jump' }, { t: 'I can’t', r: 'ask', pic: 'cant:leo-do/fly' }],
  intro: 'Stand up! Today you go to superhero school! What can you do?',
  story: [],
  scene: {
    title: 'Superhero school', bg: 'bg/hero', cast: P.cast,
    actors: P.actors(prop('me', 'leo-do/jump', 50, 27), prop('car', 'sticker/car', 50, 24), prop('medal', 'prop/medal', 50, 24)),
    beats: [
      ...P.owl('Leo wants to be a superhero!'),
      ...P.leoComes(),
      ...P.says('Welcome to superhero school! I am Captain Zoom! Can you jump?'),
      ...P.show('me'),
      ...P.leo(can('jump', '!'), 'jump'),
      ...P.says('Super! Can you sing?'),
      ...P.turn('me', 'leo-do/sing'),
      ...P.leo(can('sing', '!'), 'jump'),
      ...P.says('La la la! Beautiful! And now, the hard one! Can you fly?', 'cheer'),
      ...P.turn('me', 'cant:leo-do/fly'),
      ...P.owl('One, two, three, and, bump!'),
      ...P.leo(cant('fly', '!')),
      ...P.hide('me'),
      ...P.says('Ha ha! Me? I can’t fly! Shh! I can only jump from trees!', 'wow'),
      ...P.show('car', 'top'),
      ...P.says('Last one! Can you lift a car?'),
      ...P.ask('What does Leo say?', cant('lift a car')),
      ...P.hide('car'),
      ...P.show('medal', 'top'),
      ...P.says('That is okay! You try, and you are brave! You are a superhero!', 'cheer'),
    ],
  },
  chant: [can('jump'), can('sing'), cant('fly'), can('dance')],
  cards,
  moves: DO.filter(([v, , real]) => real || v === 'fly' || v === 'lift a car').map(([v, , real]): Move => ({ art: pic(v), ask: `Can you ${v}?`, can: can(v), cant: cant(v), real })),
  world: P.world('bg/hero', THREE),
  flow: ['echo', 'doit', 'judge', 'find', 'build', 'talk'],
  tip: 'The "do it" game needs space: let him really jump, dance and try to fly. Through the day, ask "Can you hop on one foot? Can you touch the sky?" and wait for "Yes, I can hop!" or "No, I can’t touch the sky!" Then let him test you.',
  sticker: 'prop/medal',
};
