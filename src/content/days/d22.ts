import { S, solo } from '../build';
import type { Card, Day, Sentence } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 22 - Bolt the robot's toy factory: It is a big red ball!
const P = host('bolt', 'robot');
const COLOURS = ['red', 'blue', 'yellow', 'green', 'orange', 'pink'];
/** each toy twice: the size or the colour changes, never both */
const TOYS: [string, string, string][] = [
  ['big', 'red', 'ball'], ['small', 'red', 'ball'], ['big', 'blue', 'car'], ['big', 'yellow', 'car'], ['small', 'green', 'boat'], ['big', 'green', 'boat'],
  ['small', 'pink', 'hat'], ['small', 'orange', 'hat'], ['big', 'yellow', 'star'], ['small', 'yellow', 'star'], ['big', 'orange', 'fish'], ['big', 'blue', 'fish'],
  ['small', 'blue', 'cup'], ['small', 'pink', 'cup'],
];
const art = (z: string, c: string, t: string) => `${z}:paint/${t}-${c}`;
const it = (z: string, c: string, t: string, end: '.' | '!' = '.'): Sentence => S(`It:who@owl/think is:doing a:small ${z}:desc@${z};paint/ball ${c}:desc@paint/pot-${c} ${t}:thing@paint/${t}`, end);

const cards = TOYS.map(([z, c, t]): Card => ({
  id: `toy-${z}-${c}-${t}`, s: it(z, c, t), scene: solo(art(z, c, t), 'room', 'bob', 50), ask: 'What is it? Big or small? What colour?', group: 'toy',
  thing: { name: `${z} ${c} ${t}`, art: art(z, c, t), home: 'middle', value: `${z} ${c} ${t}`, pair: t, find: `Find the ${z} ${c} ${t}!`, fix: `Silly Leo! It is a ${z} ${c} ${t}!` },
}));
const free = (t: string) => Object.fromEntries(['big', 'small'].flatMap((z) => COLOURS.map((c) => [`${z} ${c}`, it(z, c, t, '!')])));

export const d22: Day = {
  id: 'd22', n: 22, unit: 3, title: 'A big red ball',
  recipe: [{ t: 'It is a', r: 'doing', pic: 'owl/think' }, { t: 'big', r: 'desc', pic: 'big:paint/ball' }, { t: 'red', r: 'desc', pic: 'paint/pot-red' }, { t: 'ball', r: 'thing', pic: 'paint/ball' }],
  intro: 'Beep, boop! A toy factory! Which toy do you want to make?',
  story: [],
  scene: {
    title: 'The toy machine', bg: 'bg/factory', cast: P.cast,
    actors: P.actors(prop('machine', 'prop/machine', 35, 22, 96), prop('toy', 'big:paint/ball-red', 60, 22, 97)),
    beats: [
      ...P.owl('What a noisy place! It is a toy factory!'),
      ...P.leoComes(),
      ...P.says('Hello, Leo! I am Bolt! This is my toy machine! What do you want?'),
      ...P.show('machine'),
      ...P.leo('A big red ball, please!', 'jump'),
      ...P.show('toy', 'top'),
      ...P.turn('toy', art('small', 'red', 'ball')),
      ...P.leo(it('small', 'red', 'ball')),
      ...P.says('Oops! Small! Beep! Try again!', 'wow'),
      ...P.turn('toy', art('big', 'blue', 'fish')),
      ...P.ask('Boop! Is this right? What is it?', it('big', 'blue', 'fish')),
      ...P.leo('Ha ha! No, Bolt! I don’t want a fish!', 'wave'),
      ...P.says('Sorry! I pressed the wrong button! With my nose! One more time!'),
      ...P.turn('toy', art('big', 'red', 'ball')),
      ...P.leo(it('big', 'red', 'ball', '!'), 'jump'),
      ...P.says('Hooray! Robots are clever! Now you make the toys!', 'cheer'),
    ],
  },
  chant: [it('big', 'red', 'ball'), it('small', 'red', 'ball'), it('big', 'blue', 'car'), it('big', 'yellow', 'car')],
  cards,
  toy: { thing: 'car', colours: COLOURS, make: free('car') },
  chat: [
    { q: 'What is your favourite toy?', art: 'sticker/teddy', hint: 'My favourite toy is my teddy bear!', re: 'That sounds fun! I want to play too!',
      ideas: ['sticker/teddy', 'sticker/car My favourite toy is my car!', 'sticker/ball My favourite toy is my ball!'] },
    { q: 'What colour is it? Is it big or small?', art: 'paint/pot-orange', hint: 'It is brown and it is small!', re: 'Beep, boop! I can see it in my head!',
      ideas: ['small:sticker/teddy', 'small:paint/car-red It is red, and it is small!', 'big:paint/ball-blue It is blue, and it is big!'] },
    { q: 'I can make a new toy! What do you want?', art: 'sticker/gift-closed', hint: 'I want a big blue robot!', re: 'Good idea! I will make it today!',
      ideas: ['big:sticker/robot', 'small:paint/boat-red I want a small red boat!', 'big:sticker/rocket I want a big rocket!'] },
  ],
  world: P.world('bg/factory', ROOMY),
  flow: ['machine', 'echo', 'find', 'build', 'judge', 'talk', 'chat'],
  tip: 'Play "Which one do I want?" with two things that are nearly the same: "Give me the big blue cup." Then he gives you the orders. The order is always size, colour, thing. If he says "red big car", just answer "Here is your big red car!"',
  sticker: 'people/bolt-cheer',
};
