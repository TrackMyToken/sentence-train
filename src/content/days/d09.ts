import { S, solo } from '../build';
import { LEO_MUM } from '../practice';
import type { Card, Cast, Day, SceneStory, World } from '../types';

// Day 9 - Animal Sports Day with Coach Kiki the kangaroo: what is the dog doing?
const KIKI: Cast = {
  host: { id: 'kiki', voice: 'coach', talk: 'people/kiki-talk', stand: 'people/kiki-stand' },
  kid: LEO_MUM.kid,
};

export const SPORTS: World = {
  bg: 'bg/sports',
  cast: KIKI,
  people: [
    { id: 'leo', art: 'people/leo-stand', x: 11, y: 97, size: 21, z: 5 },
    { id: 'kiki', art: 'people/kiki-stand', x: 89, y: 98, size: 26, z: 5 },
  ],
  spots: {
    track: [{ x: 50, y: 98, size: 20 }, { x: 70, y: 87, size: 18 }, { x: 30, y: 87, size: 18 }],
  },
};

const ANIMALS = ['dog', 'cat', 'elephant'];
const ACTIONS = [
  { name: 'running', art: 'run' },
  { name: 'jumping', art: 'jump' },
  { name: 'sleeping', art: 'sleep' },
  { name: 'eating', art: 'eat' },
  { name: 'dancing', art: 'dance' },
  { name: 'swimming', art: 'swim' },
];
const artOf = (animal: string, action: string) => `act/${animal}-${ACTIONS.find((a) => a.name === action)!.art}`;
const iconOf = (action: string) => `leo-do/${ACTIONS.find((a) => a.name === action)!.art}`;
const is = (animal: string, action: string, end: '.' | '!' = '.') => S(`The:small ${animal}:who@do/${animal} is:doing ${action}:doing@${iconOf(action)}`, end);

const story: SceneStory = {
  title: 'Animal Sports Day',
  bg: 'bg/sports',
  cast: KIKI,
  actors: [
    { id: 'leo', art: 'people/leo-walk1', x: -12, y: 97, size: 21, z: 6 },
    { id: 'kiki', art: 'people/kiki-stand', x: 89, y: 98, size: 26, z: 5 },
    { id: 'dog', art: 'act/dog-run', x: -20, y: 86, size: 20, z: 3 },
    { id: 'elephant', art: 'do/elephant', x: 50, y: 96, size: 24, z: 4, hidden: true },
    { id: 'cat', art: 'act/cat-sleep', x: 50, y: 94, size: 22, z: 4, hidden: true },
  ],
  beats: [
    { do: 'say', who: 'hoot', voice: 'hoot', text: 'It is Animal Sports Day!' },
    { do: 'move', who: 'leo', to: 11, walk: ['people/leo-walk1', 'people/leo-walk2'], end: 'people/leo-stand' },
    { do: 'pose', who: 'kiki', art: 'people/kiki-talk' },
    { do: 'say', who: 'kiki', voice: 'coach', text: 'Hello, Leo! I am Coach Kiki! Who is first? Dog!' },
    { do: 'pose', who: 'kiki', art: 'people/kiki-whistle' },
    { do: 'say', who: 'kiki', voice: 'coach', text: 'Ready, steady, go!' },
    { do: 'move', who: 'dog', to: 50, secs: 1.6 },
    { do: 'pose', who: 'leo', art: 'people/leo-point' },
    { do: 'say', who: 'leo', voice: 'kid', s: is('dog', 'running', '!') },
    { do: 'move', who: 'dog', to: 125, secs: 1.5 },
    { do: 'pose', who: 'leo', art: 'people/leo-stand' },
    { do: 'pose', who: 'kiki', art: 'people/kiki-talk' },
    { do: 'say', who: 'kiki', voice: 'coach', text: 'Good dog! Now, elephant! Jump!' },
    { do: 'show', who: 'elephant', from: 'top' },
    { do: 'pose', who: 'elephant', art: 'act/elephant-jump', splash: true },
    { do: 'pose', who: 'leo', art: 'people/leo-jump' },
    { do: 'say', who: 'leo', voice: 'kid', s: is('elephant', 'jumping', '!') },
    { do: 'say', who: 'hoot', voice: 'hoot', text: 'Boing! Boing! The ground is shaking!' },
    { do: 'hide', who: 'elephant' },
    { do: 'pose', who: 'leo', art: 'people/leo-stand' },
    { do: 'say', who: 'kiki', voice: 'coach', text: 'Cat! Where are you? It is your turn!' },
    { do: 'show', who: 'cat', from: 'pop' },
    { do: 'pose', who: 'kiki', art: 'people/kiki-surprised' },
    { do: 'ask', voice: 'coach', look: 'kiki', text: 'Oh no! What is the cat doing?', s: is('cat', 'sleeping') },
    { do: 'pose', who: 'kiki', art: 'people/kiki-whistle' },
    { do: 'say', who: 'kiki', voice: 'coach', text: 'Wake up, cat! Music, please!' },
    { do: 'pose', who: 'cat', art: 'act/cat-dance', splash: true },
    { do: 'pose', who: 'leo', art: 'people/leo-jump' },
    { do: 'say', who: 'leo', voice: 'kid', s: is('cat', 'dancing', '!') },
    { do: 'pose', who: 'kiki', art: 'people/kiki-cheer' },
    { do: 'say', who: 'kiki', voice: 'coach', text: 'Ha ha! The cat wins! Now you can be the coach!' },
  ],
};

export const d09: Day = {
  id: 'd09',
  n: 9,
  unit: 2,
  title: 'The dog is running',
  recipe: [
    { t: 'The dog', r: 'who', pic: 'do/dog' },
    { t: 'is', r: 'doing' },
    { t: 'running', r: 'doing', pic: 'act/dog-run' },
  ],
  intro: 'It is Animal Sports Day! The animals are running and jumping. Let’s say what they are doing!',
  story: [],
  scene: story,
  chant: [is('dog', 'running'), is('elephant', 'jumping'), is('cat', 'sleeping'), is('dog', 'dancing')],
  cards: ANIMALS.flatMap((n) => ACTIONS.map((a): Card => ({
    id: `do-${n}-${a.name}`,
    s: is(n, a.name),
    scene: solo(artOf(n, a.name), 'meadow', 'none'),
    ask: `What is the ${n} doing?`,
    // same animal, other action: the wrong answers differ only in the action word
    group: n,
    thing: { name: `${a.name} ${n}`, art: artOf(n, a.name), home: 'track', value: a.name, find: `Who is ${a.name}?`, fix: `Silly Leo! The ${n} is ${a.name}.` },
  }))),
  coach: {
    animals: ANIMALS.map((n) => ({ name: n, art: `do/${n}` })),
    actions: ACTIONS.map((a) => ({ name: a.name, icon: iconOf(a.name) })),
  },
  world: SPORTS,
  flow: ['echo', 'coach', 'find', 'judge', 'build', 'talk'],
  tip: 'Play "coach" at home: you call an action and he does it: "Run! Jump! Sleep!" While he moves, ask "What are you doing?" Then take toys: make the teddy jump and ask "What is the teddy doing?" Wait for the whole sentence: "The teddy is jumping."',
  sticker: 'people/kiki-cheer',
};
