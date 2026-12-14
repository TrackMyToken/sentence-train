import { an, card, S, solo } from '../build';
import type { Day, Home, MotionName } from '../types';
import { PARK } from '../practice';
import { parkStory } from './d01-park';

// Day 1 - naming what you see: "I see a dog."
const NOUNS: [string, MotionName, string][] = [
  ['dog', 'wiggle', 'meadow'],
  ['cat', 'bob', 'room'],
  ['cow', 'bob', 'meadow'],
  ['duck', 'wiggle', 'pond'],
  ['fish', 'swim', 'sea'],
  ['bird', 'float', 'sky'],
  ['apple', 'pop', 'kitchen'],
  ['banana', 'wiggle', 'kitchen'],
  ['ball', 'bounce', 'meadow'],
  ['car', 'drive', 'road'],
  ['bus', 'drive', 'road'],
  ['tree', 'bob', 'meadow'],
];

/** where each thing lives in the park */
const HOME: Record<string, Home> = { pond: 'pond', sea: 'pond', sky: 'sky', road: 'path' };

const see = (n: string) => S(`I:who@icon/me see:doing@icon/eyes ${an(n)}:small ${n}:thing@${n}`);

export const d01: Day = {
  id: 'd01',
  n: 1,
  unit: 1,
  title: 'I see a…',
  recipe: [
    { t: 'I', r: 'who', pic: 'icon/me' },
    { t: 'see', r: 'doing', pic: 'icon/eyes' },
    { t: 'a', r: 'small' },
    { t: 'thing', r: 'thing', pic: 'sticker/apple' },
  ],
  intro: "Hello! I'm Hoot. Today we say what we see. I see a dog! Let's go!",
  story: [
    { scene: { bg: 'meadow', layers: [], anim: 'day01/dog' }, s: see('dog') },
    { scene: { bg: 'room', layers: [], anim: 'day01/cat' }, s: see('cat') },
    { scene: { bg: 'meadow', layers: [], anim: 'day01/ball' }, s: see('ball') },
    { scene: { bg: 'sky', layers: [], anim: 'day01/bird' }, s: see('bird') },
    { scene: { bg: 'road', layers: [], anim: 'day01/car' }, s: see('car') },
    { scene: { bg: 'sea', layers: [], anim: 'day01/fish' }, s: see('fish') },
  ],
  scene: parkStory,
  chant: [see('dog'), see('cat'), see('cow'), see('duck')],
  cards: NOUNS.map(([n, m, bg]) => ({
    ...card(see(n), solo(`sticker/${n}`, bg, m), 'What do you see?', 'things'),
    thing: { name: n, art: `sticker/${n}`, home: HOME[bg] ?? 'grass', motion: m },
  })),
  world: PARK,
  tip: 'Play "I spy" all day: on a walk, in the car, at dinner. Point and say the whole sentence: "I see a bus!" Then let him point and say it. Praise every full sentence, even if a word is wrong.',
  sticker: 'sticker/dog',
};
