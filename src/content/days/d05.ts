import { S, solo } from '../build';
import { LEO_MUM } from '../practice';
import type { Card, Cast, Day, SceneStory, World } from '../types';

// Day 5 - colours: "The ball is red." Leo paints with Miss Rosie in art class.
const COLOURS = ['red', 'blue', 'yellow', 'green', 'orange', 'pink'];
const THINGS: [string, string][] = [
  ['ball', 'red'], ['car', 'blue'], ['hat', 'yellow'], ['boat', 'green'], ['flower', 'pink'], ['star', 'yellow'],
  ['fish', 'orange'], ['butterfly', 'blue'], ['house', 'red'], ['cup', 'green'], ['shirt', 'orange'],
];

const isCol = (n: string, c: string, end: '.' | '!' = '.') => S(`The:small ${n}:thing@paint/${n} is:doing ${c}:desc@paint/pot-${c}`, end);

const ROSIE: Cast = {
  host: { id: 'rosie', voice: 'teacher', talk: 'people/rosie-talk', stand: 'people/rosie-stand' },
  kid: LEO_MUM.kid,
};

export const ARTROOM: World = {
  bg: 'bg/artroom',
  cast: ROSIE,
  people: [
    { id: 'leo', art: 'people/leo-stand', x: 13, y: 96, size: 22, z: 5 },
    { id: 'rosie', art: 'people/rosie-stand', x: 88, y: 96, size: 27, z: 4 },
  ],
  spots: {
    floor: [{ x: 51, y: 97, size: 21, motion: 'bob' }, { x: 70, y: 91, size: 18, motion: 'bob' }, { x: 32, y: 91, size: 18, motion: 'bob' }],
  },
};

const story: SceneStory = {
  title: 'Leo paints with Miss Rosie',
  bg: 'bg/artroom',
  cast: ROSIE,
  actors: [
    { id: 'leo', art: 'people/leo-walk1', x: -12, y: 96, size: 22, z: 5 },
    { id: 'rosie', art: 'people/rosie-stand', x: 88, y: 96, size: 27, z: 4 },
    { id: 'ball', art: 'paint/ball', x: 38, y: 96, size: 18, z: 3, hidden: true },
    { id: 'car', art: 'paint/car', x: 61, y: 96, size: 23, z: 3, hidden: true },
    { id: 'hat', art: 'paint/hat', x: 50, y: 96, size: 22, z: 3, hidden: true },
  ],
  beats: [
    { do: 'say', who: 'hoot', voice: 'hoot', text: 'Leo goes to art class!' },
    { do: 'move', who: 'leo', to: 13, walk: ['people/leo-walk1', 'people/leo-walk2'], end: 'people/leo-wave' },
    { do: 'say', who: 'leo', voice: 'kid', text: 'Hello, Miss Rosie!' },
    { do: 'pose', who: 'leo', art: 'people/leo-stand' },
    { do: 'pose', who: 'rosie', art: 'people/rosie-talk' },
    { do: 'say', who: 'rosie', voice: 'teacher', text: 'Hello, Leo! Let’s paint!' },
    { do: 'show', who: 'ball', from: 'pop' },
    { do: 'wait', ms: 500 },
    { do: 'pose', who: 'rosie', art: 'people/rosie-paint' },
    { do: 'pose', who: 'ball', art: 'paint/ball-red', splash: true },
    { do: 'wait', ms: 500 },
    { do: 'pose', who: 'leo', art: 'people/leo-point' },
    { do: 'say', who: 'leo', voice: 'kid', s: isCol('ball', 'red', '!') },
    { do: 'show', who: 'car', from: 'pop' },
    { do: 'wait', ms: 400 },
    { do: 'pose', who: 'car', art: 'paint/car-blue', splash: true },
    { do: 'wait', ms: 500 },
    { do: 'say', who: 'leo', voice: 'kid', s: isCol('car', 'blue', '!') },
    { do: 'pose', who: 'rosie', art: 'people/rosie-stand' },
    { do: 'pose', who: 'leo', art: 'people/leo-stand-blue', splash: true },
    { do: 'say', who: 'leo', voice: 'kid', text: 'Oh no! Splash!' },
    { do: 'pose', who: 'rosie', art: 'people/rosie-laugh' },
    { do: 'say', who: 'rosie', voice: 'teacher', s: S('Leo:who@icon/me is:doing blue:desc@paint/pot-blue', '!') },
    { do: 'wait', ms: 500 },
    { do: 'pose', who: 'leo', art: 'people/leo-jump', splash: true },
    { do: 'say', who: 'leo', voice: 'kid', text: 'All clean!' },
    { do: 'pose', who: 'leo', art: 'people/leo-stand' },
    { do: 'hide', who: 'ball' },
    { do: 'hide', who: 'car' },
    { do: 'pose', who: 'rosie', art: 'people/rosie-paint' },
    { do: 'show', who: 'hat', from: 'pop' },
    { do: 'wait', ms: 400 },
    { do: 'pose', who: 'hat', art: 'paint/hat-yellow', splash: true },
    { do: 'pose', who: 'rosie', art: 'people/rosie-talk' },
    { do: 'ask', voice: 'teacher', look: 'rosie', text: 'Now you! What colour is the hat?', s: isCol('hat', 'yellow') },
    { do: 'pose', who: 'rosie', art: 'people/rosie-laugh' },
    { do: 'say', who: 'hoot', voice: 'hoot', text: 'Beautiful colours! Well done!' },
  ],
};

export const d05: Day = {
  id: 'd05',
  n: 5,
  unit: 1,
  title: 'The ball is red',
  recipe: [
    { t: 'The', r: 'small' },
    { t: 'ball', r: 'thing', pic: 'paint/ball' },
    { t: 'is', r: 'doing' },
    { t: 'red', r: 'desc', pic: 'paint/pot-red' },
  ],
  intro: 'Today we paint! Red, blue, yellow, green! Let’s go to art class!',
  story: [],
  scene: story,
  chant: [isCol('ball', 'red'), isCol('car', 'blue'), isCol('hat', 'yellow'), isCol('boat', 'green')],
  cards: THINGS.map(([n, c]): Card => ({
    id: `paint-${n}`,
    s: isCol(n, c),
    scene: solo(`paint/${n}-${c}`, 'room', 'bob'),
    ask: `What colour is the ${n}?`,
    group: 'colours',
    thing: { name: n, art: `paint/${n}-${c}`, home: 'floor', value: c, find: `Can you find something ${c}?` },
  })),
  paint: {
    colours: COLOURS.map((c) => ({ name: c, art: `paint/pot-${c}` })),
    base: (n) => `paint/${n}`,
    say: (n, c) => isCol(n, c),
  },
  world: ARTROOM,
  flow: ['paint', 'echo', 'find', 'build', 'judge', 'talk'],
  tip: 'Draw simple shapes and let him choose the crayon: "What colour is the car?" "The car is green!" Play colour hunt at home: "Can you find something red?" and ask for the whole sentence: "The cup is red."',
  sticker: 'paint/butterfly-blue',
};
