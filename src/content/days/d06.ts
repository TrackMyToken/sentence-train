import { S, solo } from '../build';
import { LEO_MUM } from '../practice';
import type { Card, Cast, Day, SceneStory, World } from '../types';

// Day 6 - feelings: "I am happy." Leo meets Momo the monkey at the circus.
const FEELINGS = ['happy', 'sad', 'angry', 'sleepy', 'hungry', 'thirsty', 'scared', 'surprised', 'hot', 'cold'];
/** the ones whose eyes and mouths are drawn for the face maker (src/ui/faces.tsx) */
const MAKER = ['happy', 'sad', 'angry', 'sleepy', 'surprised'];

const iAm = (f: string, end: '.' | '!' = '.') => S(`I:who@icon/me am:doing ${f}:desc@face/${f}`, end);

const MOMO: Cast = {
  host: { id: 'momo', voice: 'monkey', talk: 'people/momo-talk', stand: 'people/momo-stand' },
  kid: LEO_MUM.kid,
};

export const CIRCUS: World = {
  bg: 'bg/circus',
  cast: MOMO,
  people: [
    { id: 'leo', art: 'people/leo-stand', x: 13, y: 96, size: 22, z: 5 },
    { id: 'momo', art: 'people/momo-stand', x: 87, y: 96, size: 24, z: 4 },
  ],
  spots: {
    ring: [{ x: 50, y: 98, size: 20, motion: 'bob' }, { x: 68, y: 89, size: 18, motion: 'bob' }, { x: 32, y: 89, size: 18, motion: 'bob' }],
  },
};

const story: SceneStory = {
  title: 'Momo the monkey',
  bg: 'bg/circus',
  cast: MOMO,
  actors: [
    { id: 'leo', art: 'people/leo-walk1', x: -12, y: 96, size: 22, z: 5 },
    { id: 'momo', art: 'people/momo-stand', x: 120, y: 96, size: 24, z: 4 },
    { id: 'banana', art: 'sticker/banana', x: 50, y: 94, size: 14, z: 6, hidden: true },
    { id: 'face', art: 'face/hungry', x: 50, y: 92, size: 24, z: 3, hidden: true },
  ],
  beats: [
    { do: 'say', who: 'hoot', voice: 'hoot', text: 'Leo goes to the circus!' },
    { do: 'move', who: 'leo', to: 13, walk: ['people/leo-walk1', 'people/leo-walk2'], end: 'people/leo-stand' },
    { do: 'move', who: 'momo', to: 87, secs: 1.3, walk: ['people/momo-jump', 'people/momo-stand'], end: 'people/momo-talk' },
    { do: 'say', who: 'momo', voice: 'monkey', text: 'Hello! My name is Momo!' },
    { do: 'pose', who: 'momo', art: 'people/momo-jump' },
    { do: 'say', who: 'momo', voice: 'monkey', s: iAm('happy', '!') },
    { do: 'pose', who: 'momo', art: 'people/momo-stand' },
    { do: 'pose', who: 'leo', art: 'people/leo-jump' },
    { do: 'say', who: 'leo', voice: 'kid', s: iAm('happy', '!') },
    { do: 'pose', who: 'leo', art: 'people/leo-stand' },
    { do: 'pose', who: 'momo', art: 'people/momo-sad' },
    { do: 'say', who: 'momo', voice: 'monkey', text: 'Oh no! Where is my banana?' },
    { do: 'say', who: 'momo', voice: 'monkey', s: iAm('sad') },
    { do: 'pose', who: 'leo', art: 'people/leo-point' },
    { do: 'show', who: 'banana', from: 'top', motion: 'bob' },
    { do: 'say', who: 'leo', voice: 'kid', text: 'Look, Momo! A banana!' },
    { do: 'move', who: 'banana', to: 78, secs: 0.8 },
    { do: 'hide', who: 'banana' },
    { do: 'pose', who: 'momo', art: 'people/momo-eat' },
    { do: 'say', who: 'momo', voice: 'monkey', text: 'Yum, yum! Thank you, Leo!' },
    { do: 'pose', who: 'leo', art: 'people/leo-stand' },
    { do: 'pose', who: 'momo', art: 'people/momo-sleepy' },
    { do: 'say', who: 'momo', voice: 'monkey', s: iAm('sleepy') },
    { do: 'pose', who: 'leo', art: 'people/leo-wave' },
    { do: 'say', who: 'leo', voice: 'kid', text: 'Wake up, Momo!' },
    { do: 'pose', who: 'leo', art: 'people/leo-stand' },
    { do: 'pose', who: 'momo', art: 'people/momo-talk' },
    { do: 'show', who: 'face', from: 'pop', motion: 'bob' },
    { do: 'ask', voice: 'monkey', look: 'momo', text: 'Now you! You want food! How do you feel?', s: iAm('hungry') },
    { do: 'pose', who: 'momo', art: 'people/momo-jump' },
    { do: 'say', who: 'hoot', voice: 'hoot', text: 'Well done! You can say how you feel!' },
  ],
};

export const d06: Day = {
  id: 'd06',
  n: 6,
  unit: 1,
  title: 'I am happy',
  recipe: [
    { t: 'I', r: 'who', pic: 'icon/me' },
    { t: 'am', r: 'doing' },
    { t: 'happy', r: 'desc', pic: 'face/happy' },
  ],
  intro: 'Today we go to the circus! Are you happy? Are you sleepy? Let’s say it!',
  story: [],
  scene: story,
  chant: [iAm('happy'), iAm('sad'), iAm('angry'), iAm('sleepy')],
  cards: FEELINGS.map((f): Card => ({
    id: `feel-${f}`,
    s: iAm(f),
    scene: solo(`face/${f}`, 'room', 'bob'),
    ask: 'Look at the face! How do you feel?',
    group: 'feelings',
    thing: { name: `${f} face`, art: `face/${f}`, home: 'ring', fix: `Silly Leo! You are ${f}!` },
  })),
  faces: MAKER.map((f) => ({ feeling: f, card: `feel-${f}`, s: iAm(f) })),
  world: CIRCUS,
  flow: ['face', 'echo', 'find', 'build', 'judge', 'talk'],
  tip: 'Make faces in the mirror together: "I am happy! I am angry! I am sleepy!" During the day, ask "How do you feel?" and wait for the whole sentence: "I am hungry." Use real moments: before lunch, at bedtime, after a bath.',
  sticker: 'face/happy',
};
