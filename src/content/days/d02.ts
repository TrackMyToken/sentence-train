import { an, card, S, solo } from '../build';
import { LEO_MUM } from '../practice';
import type { Cast, Day, SceneStory, World } from '../types';

// Day 2 - showing things: "This is a teddy." Leo shows Grandpa his toys in the playroom.
const TOYS = ['teddy', 'robot', 'drum', 'kite', 'doll', 'train', 'book', 'rocket', 'boat'];
const FLOATY = new Set(['kite', 'rocket']);

const thisIs = (n: string, end: '.' | '!' = '.') => S(`This:who@icon/this is:doing ${an(n)}:small ${n}:thing@${n}`, end);

const GPA: Cast = {
  host: { id: 'gpa', voice: 'grandpa', talk: 'people/gpa-talk', stand: 'people/gpa-stand' },
  kid: LEO_MUM.kid,
};

export const PLAYROOM: World = {
  bg: 'bg/playroom',
  cast: GPA,
  people: [
    { id: 'leo', art: 'people/leo-stand', x: 18, y: 95, size: 24, z: 5 },
    { id: 'gpa', art: 'people/gpa-stand', x: 87, y: 95, size: 30, z: 4 },
  ],
  spots: {
    floor: [{ x: 45, y: 95, size: 17, motion: 'bob' }, { x: 62, y: 96, size: 17, motion: 'bob' }, { x: 53, y: 84, size: 15, motion: 'bob' }],
    air: [{ x: 52, y: 38, size: 15 }, { x: 52, y: 58, size: 15 }, { x: 52, y: 78, size: 15 }],
    box: [{ x: 52, y: 95, size: 22 }],
  },
};

const story: SceneStory = {
  title: 'Leo shows Grandpa his toys',
  bg: 'bg/playroom',
  cast: GPA,
  actors: [
    { id: 'leo', art: 'people/leo-stand', x: 18, y: 95, size: 24, z: 5 },
    { id: 'gpa', art: 'people/gpa-stand', x: 125, y: 95, size: 30, z: 4 },
    { id: 'teddy', art: 'sticker/teddy', x: 40, y: 95, size: 16, hidden: true },
    { id: 'robot', art: 'sticker/robot', x: 54, y: 95, size: 16, hidden: true },
    { id: 'drum', art: 'sticker/drum', x: 66, y: 95, size: 15, hidden: true },
    { id: 'giftbox', art: 'sticker/gift-closed', x: 66, y: 95, size: 18, hidden: true },
    { id: 'kite', art: 'sticker/kite', x: 50, y: 50, size: 17, hidden: true },
  ],
  beats: [
    { do: 'say', who: 'hoot', voice: 'hoot', text: 'Grandpa comes to play with Leo!' },
    { do: 'move', who: 'gpa', to: 87, secs: 1.6, walk: ['people/gpa-stand', 'people/gpa-talk'], end: 'people/gpa-stand' },
    { do: 'pose', who: 'leo', art: 'people/leo-wave' },
    { do: 'say', who: 'leo', voice: 'kid', text: 'Hello, Grandpa!' },
    { do: 'pose', who: 'gpa', art: 'people/gpa-talk' },
    { do: 'say', who: 'gpa', voice: 'grandpa', text: 'Hello, Leo! Show me your toys!' },
    { do: 'pose', who: 'gpa', art: 'people/gpa-stand' },
    { do: 'show', who: 'teddy', from: 'pop', motion: 'bob' },
    { do: 'pose', who: 'leo', art: 'people/leo-point' },
    { do: 'say', who: 'leo', voice: 'kid', s: thisIs('teddy', '!') },
    { do: 'pose', who: 'gpa', art: 'people/gpa-laugh' },
    { do: 'say', who: 'gpa', voice: 'grandpa', text: 'A teddy! So soft!' },
    { do: 'pose', who: 'gpa', art: 'people/gpa-stand' },
    { do: 'show', who: 'robot', from: 'pop', motion: 'wiggle' },
    { do: 'say', who: 'leo', voice: 'kid', s: thisIs('robot', '!') },
    { do: 'say', who: 'robot', voice: 'hoot', text: 'Beep, beep!' },
    { do: 'show', who: 'drum', from: 'pop', motion: 'bounce' },
    { do: 'say', who: 'leo', voice: 'kid', s: thisIs('drum', '!') },
    { do: 'clap', n: 4, gap: 320 },
    { do: 'pose', who: 'leo', art: 'people/leo-stand' },
    { do: 'hide', who: 'drum' },
    { do: 'pose', who: 'gpa', art: 'people/gpa-toss' },
    { do: 'show', who: 'giftbox', from: 'right' },
    { do: 'say', who: 'gpa', voice: 'grandpa', text: 'And this is for you!' },
    { do: 'pose', who: 'gpa', art: 'people/gpa-stand' },
    { do: 'mystery', box: 'giftbox', openArt: 'sticker/gift-open', thing: { id: 'kite', art: 'sticker/kite', x: 66, y: 62, size: 18, motion: 'float', z: 6 } },
    { do: 'pose', who: 'leo', art: 'people/leo-jump' },
    { do: 'say', who: 'leo', voice: 'kid', s: thisIs('kite', '!') },
    { do: 'pose', who: 'leo', art: 'people/leo-stand' },
    { do: 'pose', who: 'gpa', art: 'people/gpa-talk' },
    { do: 'ask', voice: 'grandpa', look: 'gpa', text: 'Now you! What is this?', s: thisIs('kite') },
    { do: 'pose', who: 'gpa', art: 'people/gpa-laugh' },
    { do: 'say', who: 'hoot', voice: 'hoot', text: 'Well done! You showed Grandpa!' },
  ],
};

export const d02: Day = {
  id: 'd02',
  n: 2,
  unit: 1,
  title: 'This is a…',
  recipe: [
    { t: 'This', r: 'who', pic: 'icon/this' },
    { t: 'is', r: 'doing' },
    { t: 'a', r: 'small' },
    { t: 'thing', r: 'thing', pic: 'sticker/teddy' },
  ],
  intro: 'Hello again! Today we show things. This is a teddy! Let’s go!',
  story: [],
  scene: story,
  chant: [thisIs('teddy'), thisIs('robot'), thisIs('drum'), thisIs('kite')],
  cards: TOYS.map((n) => ({
    ...card(thisIs(n), solo(`sticker/${n}`, 'room', FLOATY.has(n) ? 'float' : 'bob'), 'What is this?', 'toys'),
    thing: { name: n, art: `sticker/${n}`, home: 'floor' },
  })),
  world: PLAYROOM,
  flow: ['mystery', 'echo', 'catch', 'build', 'judge', 'talk'],
  tip: 'Play "show and tell" with real toys: hold one up and say "This is a car!", then hand it over and let him show you. Point at things around the house: "This is a spoon." Swap roles often.',
  sticker: 'sticker/robot',
};
