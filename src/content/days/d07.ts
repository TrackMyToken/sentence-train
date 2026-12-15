import { S, solo } from '../build';
import { LEO_MUM } from '../practice';
import type { Card, Cast, Day, SceneStory, World } from '../types';

// Day 7 - he and she: "He is happy." / "She is sad." Leo and Nana meet Sam and Zoe at the playground.
const FEELINGS = ['happy', 'sad', 'angry', 'sleepy', 'hot', 'cold'];
const KIDS = [{ who: 'He', name: 'Sam', art: 'sam', kind: 'boy' }, { who: 'She', name: 'Zoe', art: 'zoe', kind: 'girl' }] as const;

const is = (k: (typeof KIDS)[number], f: string, end: '.' | '!' = '.') => S(`${k.who}:who@kids/${k.art}-happy is:doing ${f}:desc@face/${f}`, end);
const [SAM, ZOE] = KIDS;

const NANA: Cast = {
  host: { id: 'nana', voice: 'nana', talk: 'people/nana-talk', stand: 'people/nana-stand' },
  kid: LEO_MUM.kid,
};

export const PLAYGROUND: World = {
  bg: 'bg/playground',
  cast: NANA,
  people: [
    { id: 'leo', art: 'people/leo-stand', x: 12, y: 96, size: 22, z: 5 },
    { id: 'nana', art: 'people/nana-stand', x: 89, y: 96, size: 26, z: 4 },
  ],
  spots: {
    grass: [{ x: 50, y: 97, size: 23 }, { x: 69, y: 91, size: 22 }, { x: 31, y: 91, size: 22 }],
  },
};

const story: SceneStory = {
  title: 'Sam and Zoe',
  bg: 'bg/playground',
  cast: NANA,
  actors: [
    { id: 'leo', art: 'people/leo-walk1', x: -12, y: 96, size: 22, z: 5 },
    { id: 'nana', art: 'people/nana-stand', x: 118, y: 96, size: 26, z: 4 },
    { id: 'sam', art: 'kids/sam-happy', x: 41, y: 94, size: 25, z: 3, hidden: true },
    { id: 'zoe', art: 'kids/zoe-sad', x: 64, y: 94, size: 25, z: 3, hidden: true },
    { id: 'icecream', art: 'sticker/ice-cream', x: 20, y: 88, size: 11, z: 6, hidden: true },
  ],
  beats: [
    { do: 'say', who: 'hoot', voice: 'hoot', text: 'Leo and Nana go to the playground!' },
    { do: 'move', who: 'nana', to: 89, secs: 1.6, walk: ['people/nana-stand', 'people/nana-talk'], end: 'people/nana-stand', together: true },
    { do: 'move', who: 'leo', to: 12, walk: ['people/leo-walk1', 'people/leo-walk2'], end: 'people/leo-stand' },
    { do: 'show', who: 'sam', from: 'top', motion: 'bob' },
    { do: 'pose', who: 'nana', art: 'people/nana-talk' },
    { do: 'say', who: 'nana', voice: 'nana', text: 'Look, Leo! This is Sam.' },
    { do: 'pose', who: 'leo', art: 'people/leo-point' },
    { do: 'say', who: 'leo', voice: 'kid', s: is(SAM, 'happy', '!') },
    { do: 'show', who: 'zoe', from: 'right' },
    { do: 'say', who: 'nana', voice: 'nana', text: 'And this is Zoe. Oh no!' },
    { do: 'say', who: 'leo', voice: 'kid', s: is(ZOE, 'sad') },
    { do: 'pose', who: 'nana', art: 'people/nana-stand' },
    { do: 'show', who: 'icecream', from: 'pop' },
    { do: 'say', who: 'leo', voice: 'kid', text: 'Here you are, Zoe!' },
    { do: 'move', who: 'icecream', to: 56, secs: 0.8 },
    { do: 'pose', who: 'zoe', art: 'kids/zoe-happy', splash: true },
    { do: 'say', who: 'zoe', voice: 'girl', text: 'Yummy! Thank you, Leo!' },
    { do: 'hide', who: 'icecream' },
    { do: 'pose', who: 'leo', art: 'people/leo-jump' },
    { do: 'say', who: 'leo', voice: 'kid', s: is(ZOE, 'happy', '!') },
    { do: 'pose', who: 'leo', art: 'people/leo-stand' },
    { do: 'show', who: 'sam', motion: 'none' },
    { do: 'pose', who: 'sam', art: 'kids/sam-sleepy' },
    { do: 'pose', who: 'nana', art: 'people/nana-talk' },
    { do: 'ask', voice: 'nana', look: 'nana', text: 'Now you! Look at Sam. How is he?', s: is(SAM, 'sleepy') },
    { do: 'pose', who: 'nana', art: 'people/nana-clap' },
    { do: 'say', who: 'hoot', voice: 'hoot', text: 'He for a boy, she for a girl! Well done!' },
  ],
};

export const d07: Day = {
  id: 'd07',
  n: 7,
  unit: 1,
  title: 'He / she is…',
  recipe: [
    { t: 'He', r: 'who', pic: 'kids/sam-happy' },
    { t: 'She', r: 'who', pic: 'kids/zoe-happy' },
    { t: 'is', r: 'doing' },
    { t: 'happy', r: 'desc', pic: 'face/happy' },
  ],
  intro: 'Today we go to the playground! He is a boy. She is a girl. Let’s go!',
  story: [],
  scene: story,
  chant: [is(SAM, 'happy'), is(ZOE, 'happy'), is(SAM, 'sad'), is(ZOE, 'sad')],
  cards: KIDS.flatMap((k) =>
    FEELINGS.map((f): Card => ({
      id: `${k.art}-${f}`,
      s: is(k, f),
      scene: solo(`kids/${k.art}-${f}`, 'meadow', 'none', 50),
      ask: `How is ${k.name}?`,
      group: 'he-she',
      thing: {
        name: `${f} ${k.kind}`,
        art: `kids/${k.art}-${f}`,
        home: 'grass',
        pair: f,
        pronoun: k.who,
        find: `${k.who} is ${f}. Who is it?`,
        fix: `Silly Leo! ${k.who} is ${f}!`,
      },
    })),
  ),
  world: PLAYGROUND,
  flow: ['hide', 'echo', 'find', 'build', 'judge', 'talk'],
  tip: 'Talk about people you see: "Look at Daddy. He is hungry!" "Look at Mummy. She is happy!" Use toys too: give a doll and a teddy feelings. If he mixes up he and she, do not correct him; just say it back the right way: "Yes, SHE is sad!"',
  sticker: 'kids/zoe-happy',
};
