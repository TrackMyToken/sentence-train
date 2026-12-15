import { S, solo } from '../build';
import { LEO_MUM } from '../practice';
import type { Card, Cast, Day, SceneStory, World } from '../types';

// Day 3 - describing size: "It is big." / "It is small." Leo and Mia visit the zoo.
const BIG = ['elephant', 'giraffe', 'hippo', 'lion', 'zebra', 'bear'];
const SMALL = ['mouse', 'frog', 'snail', 'ladybird', 'chick', 'bunny'];
/** how wide each animal stands in the scene: big ones really look big */
const SIZE: Record<string, number> = { elephant: 38, giraffe: 30, hippo: 34, lion: 30, zebra: 30, bear: 32, mouse: 10, frog: 10, snail: 9, ladybird: 8, chick: 9, bunny: 11 };

const itIs = (n: string, size: 'big' | 'small', end: '.' | '!' = '.') =>
  S(`It:who@${n} is:doing ${size}:desc@${size === 'big' ? 'elephant' : 'mouse'}`, end);

const MIA: Cast = {
  host: { id: 'mia', voice: 'girl', talk: 'people/mia-talk', stand: 'people/mia-stand' },
  kid: LEO_MUM.kid,
};

export const ZOO: World = {
  bg: 'bg/zoo',
  cast: MIA,
  people: [
    { id: 'leo', art: 'people/leo-stand', x: 13, y: 96, size: 22, z: 5 },
    { id: 'mia', art: 'people/mia-stand', x: 88, y: 96, size: 22, z: 5 },
  ],
  spots: {
    ground: [{ x: 51, y: 97, size: 20, motion: 'bob' }, { x: 71, y: 92, size: 18, motion: 'bob' }, { x: 31, y: 92, size: 18, motion: 'bob' }],
  },
};

const story: SceneStory = {
  title: 'Leo and Mia at the zoo',
  bg: 'bg/zoo',
  cast: MIA,
  actors: [
    { id: 'leo', art: 'people/leo-walk1', x: -12, y: 96, size: 22, z: 5 },
    { id: 'mia', art: 'people/mia-stand', x: 118, y: 96, size: 22, z: 5 },
    { id: 'elephant', art: 'sticker/elephant', flip: true, x: 125, y: 96, size: 38, z: 3 },
    { id: 'mouse', art: 'sticker/mouse', flip: true, x: 120, y: 97, size: 10, z: 3 },
    { id: 'giraffe', art: 'sticker/giraffe', flip: true, x: 125, y: 96, size: 30, z: 3 },
    { id: 'snail', art: 'sticker/snail', x: 60, y: 97, size: 9, z: 3, hidden: true },
  ],
  beats: [
    { do: 'say', who: 'hoot', voice: 'hoot', text: 'Leo and Mia go to the zoo!' },
    { do: 'move', who: 'mia', to: 88, secs: 1.4, walk: ['people/mia-stand', 'people/mia-talk'], end: 'people/mia-stand', together: true },
    { do: 'move', who: 'leo', to: 13, walk: ['people/leo-walk1', 'people/leo-walk2'], end: 'people/leo-stand' },
    { do: 'pose', who: 'mia', art: 'people/mia-point' },
    { do: 'say', who: 'mia', voice: 'girl', text: 'Leo, look!' },
    { do: 'move', who: 'elephant', to: 50, secs: 2 },
    { do: 'pose', who: 'leo', art: 'people/leo-point' },
    { do: 'say', who: 'leo', voice: 'kid', s: itIs('elephant', 'big', '!') },
    { do: 'say', who: 'elephant', voice: 'hoot', text: 'Toot, toot!' },
    { do: 'move', who: 'elephant', to: -30, secs: 2 },
    { do: 'pose', who: 'leo', art: 'people/leo-stand' },
    { do: 'move', who: 'mouse', to: 52, secs: 0.8 },
    { do: 'pose', who: 'mia', art: 'people/mia-laugh' },
    { do: 'say', who: 'mia', voice: 'girl', text: 'Look! A mouse!' },
    { do: 'pose', who: 'leo', art: 'people/leo-point' },
    { do: 'say', who: 'leo', voice: 'kid', s: itIs('mouse', 'small', '!') },
    { do: 'say', who: 'mouse', voice: 'hoot', text: 'Squeak!' },
    { do: 'move', who: 'mouse', to: -10, secs: 0.8 },
    { do: 'pose', who: 'leo', art: 'people/leo-stand' },
    { do: 'move', who: 'giraffe', to: 52, secs: 2 },
    { do: 'pose', who: 'mia', art: 'people/mia-camera' },
    { do: 'say', who: 'mia', voice: 'girl', text: 'Click! A photo!' },
    { do: 'pose', who: 'leo', art: 'people/leo-jump' },
    { do: 'say', who: 'leo', voice: 'kid', s: itIs('giraffe', 'big', '!') },
    { do: 'move', who: 'giraffe', to: -30, secs: 2 },
    { do: 'pose', who: 'leo', art: 'people/leo-stand' },
    { do: 'pose', who: 'mia', art: 'people/mia-stand' },
    { do: 'show', who: 'snail', from: 'pop', motion: 'bob' },
    { do: 'pose', who: 'mia', art: 'people/mia-talk' },
    { do: 'ask', voice: 'girl', look: 'mia', text: 'Now you! Is it big or small?', s: itIs('snail', 'small') },
    { do: 'pose', who: 'mia', art: 'people/mia-jump' },
    { do: 'say', who: 'hoot', voice: 'hoot', text: 'Big and small! Well done!' },
  ],
};

const mk = (n: string, size: 'big' | 'small'): Card => ({
  id: `${n}-${size}`,
  s: itIs(n, size),
  scene: solo(`sticker/${n}`, 'meadow', 'bob', size === 'big' ? 56 : 18),
  ask: 'Is it big or small?',
  group: 'zoo',
  thing: { name: n, art: `sticker/${n}`, home: 'ground', value: size, size: SIZE[n] },
});

export const d03: Day = {
  id: 'd03',
  n: 3,
  unit: 1,
  title: 'It is big!',
  recipe: [
    { t: 'It', r: 'who', pic: 'sticker/elephant' },
    { t: 'is', r: 'doing' },
    { t: 'big', r: 'desc', pic: 'sticker/elephant' },
    { t: 'small', r: 'desc', pic: 'sticker/mouse' },
  ],
  intro: 'Today we go to the zoo! Some animals are big. Some are small. Let’s go!',
  story: [],
  scene: story,
  chant: [itIs('elephant', 'big'), itIs('mouse', 'small'), itIs('giraffe', 'big'), itIs('snail', 'small')],
  cards: [...BIG.map((n) => mk(n, 'big')), ...SMALL.map((n) => mk(n, 'small'))],
  world: ZOO,
  flow: ['sort', 'echo', 'snap', 'find', 'judge', 'talk'],
  sort: {
    prompt: 'Is it big or small?',
    options: [
      { label: 'Big', art: 'sticker/elephant', value: 'big' },
      { label: 'Small', art: 'sticker/mouse', value: 'small' },
    ],
  },
  tip: 'Compare things around you: "The bed is big. The spoon is small." Use your hands to show big and small. At the shop: "Is it big or small?" and wait for "It is big!"',
  sticker: 'sticker/elephant',
};
