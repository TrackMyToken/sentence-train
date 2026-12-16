import type { Card, Day } from '../types';
import { itIs, pos, thingIs, whereIs } from '../places';
import { cards as A0 } from './d17';
import { cards as B0 } from './d18';
import { d19, answers } from './d19';
import { ROOMY, host, prop } from './kit';

// Day 20 - review of Days 17-19: Zib the alien's rocket needs words for fuel.
const P = host('zib', 'alien', 23);
const C0 = d19.cards;
const by = (l: Card[], id: string) => l.find((c) => c.id === id)!;
/** both cards of a pair, so "on" always meets "under" */
const pairs = (l: Card[], keys: string[]) => l.filter((c) => keys.includes(c.thing!.pair ?? ''));

export const d20: Day = {
  id: 'd20', n: 20, unit: 3, title: 'The alien’s rocket',
  recipe: [{ t: 'Where is', r: 'ask', pic: 'owl/think' }, { t: 'the rocket?', r: 'who', pic: 'sticker/rocket' }, { t: 'It is behind', r: 'where', pic: pos('behind', 'sticker/rocket', 'home/rock') }, { t: 'the rock', r: 'thing', pic: 'home/rock' }],
  intro: 'Three, two, one! Today we fly to the moon! Who lives there?',
  story: [],
  scene: {
    title: 'Zib on the moon', bg: 'bg/space', cast: P.cast,
    actors: P.actors(prop('rock', 'home/rock', 48, 27, 98), prop('box', 'home/box', 48, 27, 98)),
    beats: [
      ...P.owl('Leo is on the moon! It is so quiet here.'),
      ...P.leoComes(),
      ...P.says('Beep, boop! Hello! I am Zib! I have three eyes! How many do you have?', 'cheer'),
      ...P.leo('I have two eyes!'),
      ...P.says('Only two? Oh, poor you!', 'wow'),
      ...P.says('Please help me! I can’t find my rocket!'),
      ...P.leo(whereIs('rocket', 'sticker/rocket')),
      ...P.show('rock'),
      ...P.turn('rock', pos('behind', 'sticker/rocket', 'home/rock')),
      ...P.ask('Look! Where is my rocket?', itIs('behind', 'home/rock')),
      ...P.hide('rock'),
      ...P.says('You found it! And where is my lunch?', 'cheer'),
      ...P.show('box', 'top'),
      ...P.turn('box', pos('in', 'do/cat', 'home/box')),
      ...P.leo(thingIs('cat', 'do/cat', 'in', 'home/box', '!'), 'jump'),
      ...P.says('Is a cat lunch?', 'wow'),
      ...P.leo('No, Zib! A cat is a friend!', 'wave'),
      ...P.says('Oh! Hello, friend! Meow!', 'cheer'),
      ...P.hide('box'),
      ...P.says('Let’s fly! But the rocket has no fuel! It eats words! Can you help?'),
    ],
  },
  chant: [by(A0, 'cat-in-box').s, by(B0, 'bear-behind-tree').s, by(C0, 'where-crown').s, by(C0, 'it-under-table').s],
  cards: [...pairs(A0, ['catbed', 'balltable']), by(A0, 'cat-in-box'), by(A0, 'teddy-in-box'), ...pairs(B0, ['beartree', 'frogrock', 'dogtent']), ...pairs(C0, ['table', 'throne']), by(C0, 'where-crown'), by(C0, 'where-key')],
  review: [A0, B0, answers],
  world: P.world('bg/space', ROOMY),
  flow: ['blank', 'echo', 'find', 'judge', 'build', 'talk'],
  tip: 'Play "I am an alien" at home: you know nothing! Hold a spoon and ask "Is this a hat?" Ask "Where is the fridge? Is it in the bed?" He will love to correct you: "No! It is next to the door!" Correcting a silly grown-up is the best speaking practice there is.',
  sticker: 'sticker/rocket',
};
