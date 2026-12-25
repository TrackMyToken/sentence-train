import { S, an, solo } from '../build';
import type { Card, Day } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 23 - Hetty the hippo's bus: I see a cat and a dog!
const P = host('hetty', 'hippo');
const ART: Record<string, string> = {
  cat: 'do/cat', dog: 'do/dog', duck: 'sticker/duck', bear: 'sticker/bear', bunny: 'sticker/bunny', frog: 'sticker/frog', lion: 'sticker/lion', mouse: 'sticker/mouse',
  zebra: 'sticker/zebra', boy: 'kids/sam-happy', girl: 'kids/zoe-happy', robot: 'sticker/robot', elephant: 'sticker/elephant', chick: 'sticker/chick',
};
const TWO: [string, string][] = [['cat', 'dog'], ['cat', 'duck'], ['bear', 'bunny'], ['bear', 'frog'], ['lion', 'mouse'], ['lion', 'zebra'], ['boy', 'girl'], ['boy', 'robot'], ['elephant', 'mouse'], ['elephant', 'chick']];
const art = (a: string, b: string) => `duo:${ART[a]}|${ART[b]}`;
const see = (a: string, b: string, end: '.' | '!' = '.') => S(`I:who@icon/me see:doing@icon/eyes ${an(a)}_${a}:thing@${ART[a]} and:ask@icon/plus ${an(b)}_${b}:thing@${ART[b]}`, end);

const cards = TWO.map(([a, b]): Card => ({
  id: `and-${a}-${b}`, s: see(a, b), scene: solo(art(a, b), 'meadow', 'bob', 52), ask: 'Who is there? Tell me both!', group: 'and',
  thing: { name: `${a} and ${b}`, art: art(a, b), home: 'middle', value: `${a}+${b}`, pair: a, find: `Where are the ${a} and the ${b}? Tap them!`, fix: `Silly Leo! I see ${an(a)} ${a} and ${an(b)} ${b}!` },
}));

export const d23: Day = {
  id: 'd23', n: 23, unit: 3, title: 'The cat and the dog',
  recipe: [{ t: 'I see', r: 'doing', pic: 'icon/eyes' }, { t: 'a cat', r: 'thing', pic: 'do/cat' }, { t: 'and', r: 'ask', pic: 'icon/plus' }, { t: 'a dog', r: 'thing', pic: 'do/dog' }],
  intro: 'Beep, beep! Here comes the red bus! Who wants a ride?',
  story: [],
  scene: {
    title: 'Hetty’s bus', bg: 'bg/busstop', cast: P.cast,
    actors: P.actors(prop('bus', 'prop/openbus', 48, 28, 98), prop('two', art('cat', 'dog'), 48, 26, 98)),
    beats: [
      ...P.owl('Leo is waiting for the bus. Tick, tock!'),
      ...P.leoComes(),
      ...P.show('bus', 'right'),
      ...P.says('Beep, beep! I am Hetty! I drive the bus! Who is coming?'),
      ...P.hide('bus'),
      ...P.show('two', 'left'),
      ...P.leo(see('cat', 'dog', '!')),
      ...P.says('Hello, cat! Hello, dog! Sit down, please! No fighting!'),
      ...P.turn('two', art('elephant', 'mouse')),
      ...P.ask('Oh! Who is it now?', see('elephant', 'mouse')),
      ...P.says('Oh dear! An elephant! My bus is too small!', 'wow'),
      ...P.leo('The elephant can sit on the mouse!'),
      ...P.owl('Squeak! No, no, no! Says the mouse!'),
      ...P.leo('Sorry! The mouse can sit on the elephant!', 'jump'),
      ...P.says('Clever boy! What a good idea! Everybody, get on!', 'cheer'),
    ],
  },
  chant: [see('cat', 'dog'), see('bear', 'bunny'), see('lion', 'mouse'), see('boy', 'girl')],
  cards,
  chat: [
    { q: 'Where do you want to go on the bus?', art: 'sticker/bus', hint: 'I want to go to the park!', re: 'Beep, beep! Let’s go!',
      ideas: ['bg/park', 'bg/zoo I want to go to the zoo!', 'bg/beach I want to go to the beach!'] },
    { q: 'Who will sit next to you?', art: 'duo:people/mum-stand|people/dad-stand', hint: 'Mama and Papa will sit next to me!', re: 'How nice! Hold on tight!',
      ideas: ['duo:people/mum-stand|people/dad-stand', 'people/nana-stand My grandma will sit next to me!', 'kids/sam-happy My friend will sit next to me!'] },
    { q: 'What do you see from the window?', art: 'bg/street', hint: 'I see a big tree and a red car!', re: 'Good eyes! I see them too!',
      ideas: ['duo:sticker/tree|sticker/car', 'sticker/cow I see a cow!', 'many:2|sticker/bird I see two birds!'] },
  ],
  world: P.world('bg/busstop', ROOMY),
  flow: ['echo', 'bus', 'find', 'build', 'judge', 'talk', 'chat'],
  tip: 'On the way to school play "I see two things": "I see a dog and a bike." Take turns and make it longer each time: "I see a dog and a bike and a bus!" Long lists with "and" are the first step to long sentences.',
  sticker: 'prop/openbus',
};
