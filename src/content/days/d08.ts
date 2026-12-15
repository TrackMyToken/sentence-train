import { S } from '../build';
import { LEO_MUM } from '../practice';
import type { Card, Cast, Day, SceneStory, World } from '../types';
import { d01 } from './d01';
import { d02 } from './d02';
import { d03 } from './d03';
import { d05 } from './d05';
import { d06 } from './d06';
import { d07 } from './d07';

// Day 8 - the unit review: a train trip with Bruno the bear, using every sentence so far.
const BRUNO: Cast = {
  host: { id: 'bruno', voice: 'bear', talk: 'people/bruno-talk', stand: 'people/bruno-stand' },
  kid: LEO_MUM.kid,
};

export const STATION: World = {
  bg: 'bg/station',
  cast: BRUNO,
  people: [
    { id: 'leo', art: 'people/leo-stand', x: 11, y: 97, size: 21, z: 5 },
    { id: 'bruno', art: 'people/bruno-stand', x: 89, y: 98, size: 26, z: 5 },
  ],
  spots: {
    platform: [{ x: 50, y: 97, size: 21, motion: 'bob' }, { x: 69, y: 92, size: 19, motion: 'bob' }, { x: 31, y: 92, size: 19, motion: 'bob' }],
  },
};

const E = 'train/engine';
const story: SceneStory = {
  title: 'The red train',
  bg: 'bg/station',
  cast: BRUNO,
  actors: [
    { id: 'leo', art: 'people/leo-walk1', x: -12, y: 97, size: 21, z: 5 },
    { id: 'bruno', art: 'people/bruno-stand', x: 89, y: 98, size: 26, z: 5 },
    { id: 'ticket', art: 'train/ticket', x: 28, y: 92, size: 13, z: 6, hidden: true },
    { id: 'engine', art: E, x: 135, y: 68, size: 38, z: 2 },
    { id: 'mia', art: 'people/mia-stand', x: 120, y: 98, size: 21, z: 6 },
  ],
  beats: [
    { do: 'say', who: 'hoot', voice: 'hoot', text: 'Leo goes on a train trip!' },
    { do: 'move', who: 'leo', to: 11, walk: ['people/leo-walk1', 'people/leo-walk2'], end: 'people/leo-stand' },
    { do: 'pose', who: 'bruno', art: 'people/bruno-talk' },
    { do: 'say', who: 'bruno', voice: 'bear', text: 'Hello! I am Bruno. Ticket, please!' },
    { do: 'show', who: 'ticket', from: 'pop', motion: 'wiggle' },
    { do: 'pose', who: 'leo', art: 'people/leo-point' },
    { do: 'say', who: 'leo', voice: 'kid', s: S('This:who@icon/this is:doing a:small ticket:thing@train/ticket', '!') },
    { do: 'hide', who: 'ticket' },
    { do: 'pose', who: 'bruno', art: 'people/bruno-whistle' },
    { do: 'say', who: 'bruno', voice: 'bear', text: 'Choo, choo! Here it comes!' },
    { do: 'move', who: 'engine', to: 48, secs: 2.2 },
    { do: 'pose', who: 'bruno', art: 'people/bruno-stand' },
    { do: 'say', who: 'leo', voice: 'kid', s: S(`I:who@icon/me see:doing@icon/eyes a:small train:thing@${E}`, '!') },
    { do: 'pose', who: 'leo', art: 'people/leo-jump' },
    { do: 'say', who: 'leo', voice: 'kid', s: S(`It:who@${E} is:doing big:desc@elephant`, '!') },
    { do: 'pose', who: 'leo', art: 'people/leo-stand' },
    { do: 'move', who: 'mia', to: 66, secs: 1.4, walk: ['people/mia-stand', 'people/mia-talk'], end: 'people/mia-jump' },
    { do: 'say', who: 'mia', voice: 'girl', text: 'Leo! Wait for me!' },
    { do: 'pose', who: 'leo', art: 'people/leo-point' },
    { do: 'say', who: 'leo', voice: 'kid', s: S('She:who@people/mia-stand is:doing happy:desc@face/happy', '!') },
    { do: 'pose', who: 'leo', art: 'people/leo-stand' },
    { do: 'pose', who: 'mia', art: 'people/mia-stand' },
    { do: 'pose', who: 'bruno', art: 'people/bruno-talk' },
    { do: 'ask', voice: 'bear', look: 'bruno', text: 'Now you! What colour is the train?', s: S(`The:small train:thing@${E} is:doing red:desc@paint/pot-red`) },
    { do: 'pose', who: 'bruno', art: 'people/bruno-cheer' },
    { do: 'say', who: 'bruno', voice: 'bear', text: 'All aboard! Let’s go!' },
    { do: 'say', who: 'hoot', voice: 'hoot', text: 'You know so many sentences! Let’s fill the train!' },
  ],
};

/** earlier cards, standing on the platform; ids stay the same, so the practice counts for them */
const take = (d: Day, names: string[]): Card[] =>
  names.map((n) => {
    const c = d.cards.find((x) => x.thing?.name === n);
    if (!c) throw new Error(`Day 8: ${d.id} has no "${n}"`);
    const t = c.thing!;
    const words = c.s.words.map((w) => w.t).join(' ');
    return { ...c, thing: { ...t, home: 'platform', motion: undefined, fix: t.fix ?? (d === d05 ? `Silly Leo! ${words}!` : undefined) } };
  });

const P1 = take(d01, ['duck', 'cow', 'apple', 'banana', 'bird', 'cat']);
const P2 = take(d02, ['teddy', 'robot', 'drum', 'kite', 'doll', 'rocket']);
const P3 = take(d03, ['elephant', 'giraffe', 'hippo', 'mouse', 'snail', 'frog']);
const P5 = take(d05, ['star', 'fish', 'butterfly', 'house', 'cup', 'flower']);
const P6 = take(d06, ['happy face', 'angry face', 'surprised face', 'hungry face']);
const P7 = take(d07, ['sad boy', 'sleepy girl', 'cold boy', 'hot girl']);

export const d08: Day = {
  id: 'd08',
  n: 8,
  unit: 1,
  title: 'The train trip',
  recipe: [
    { t: 'I see', r: 'doing', pic: 'icon/eyes' },
    { t: 'This is', r: 'who', pic: 'icon/this' },
    { t: 'I am', r: 'who', pic: 'face/happy' },
    { t: 'She is', r: 'who', pic: 'kids/zoe-happy' },
  ],
  intro: 'All aboard! Today we go on a train. You can use all your sentences!',
  story: [],
  scene: story,
  chant: [P1[0].s, P2[0].s, P5[0].s, P6[0].s],
  cards: [...P1.slice(0, 4), ...P2.slice(0, 4), ...P3, ...P5.slice(0, 4), ...P6, ...P7],
  /** who may get on the train: big / small is left out, because "It is big." fits too many */
  review: [P1, P2, P5, P6, P7],
  sort: d03.sort,
  world: STATION,
  flow: ['board', 'sort', 'echo', 'build', 'judge', 'talk'],
  tip: 'Unit 1 is done! Play "train" with chairs and toys: each toy needs a sentence before it gets on. "This is a teddy." "He is sleepy." "The car is red." If one kind of sentence is still hard, play that day again before starting Unit 2.',
  sticker: 'train/engine',
};
