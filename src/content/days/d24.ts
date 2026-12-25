import type { Card, Day } from '../types';
import { d21 } from './d21';
import { d22 } from './d22';
import { d23 } from './d23';
import { ROOMY, host, prop } from './kit';

// Day 24 - review of Days 21-23: fishing with Ollie the otter. The fish can talk!
const P = host('ollie', 'otter');
const A = d21.cards, B = d22.cards, C = d23.cards;
const by = (l: Card[], id: string) => l.find((c) => c.id === id)!;

export const d24: Day = {
  id: 'd24', n: 24, unit: 3, title: 'The talking fish',
  recipe: [{ t: 'three ducks', r: 'thing', pic: 'many:3|sticker/duck' }, { t: 'a big red ball', r: 'desc', pic: 'big:paint/ball-red' }, { t: 'a cat and a dog', r: 'thing', pic: 'duo:do/cat|do/dog' }],
  intro: 'Shh! Quiet, please! We are going fishing! But these fish are very special!',
  story: [],
  scene: {
    title: 'Ollie goes fishing', bg: 'bg/lake', cast: P.cast,
    actors: P.actors(prop('catch', 'home/shoe', 49, 23, 97)),
    beats: [
      ...P.owl('Leo is at the lake with a new friend!'),
      ...P.leoComes(),
      ...P.says('Hi! I am Ollie! I love fish! Let’s catch one!'),
      ...P.leo('I have something! It is very heavy!', 'jump'),
      ...P.show('catch', 'top'),
      ...P.says('Hmm! That is not a fish! That is a shoe!', 'wow'),
      ...P.leo('Try again! Oh! It is moving!'),
      ...P.turn('catch', 'big:paint/fish-blue'),
      ...P.ask('Wow! What is it?', by(B, 'toy-big-blue-fish').s),
      ...P.owl('And then, the fish opens its mouth, and it talks!'),
      ...P.leo('Hello, Mister Fish!', 'wave'),
      ...P.says('A talking fish! It says: Please don’t eat me! I can tell you stories!', 'wow'),
      ...P.leo('We don’t eat friends! Go home, little fish!', 'wave'),
      ...P.hide('catch'),
      ...P.says('Splash! Look! He is bringing his friends! They can all talk!', 'cheer'),
    ],
  },
  chant: [by(A, 'count-3-duck').s, by(B, 'toy-big-red-ball').s, by(C, 'and-cat-dog').s, by(A, 'count-2-frog').s],
  cards: [...A.slice(0, 6), ...B.slice(0, 6), ...C.slice(0, 6)],
  review: [A, B, C],
  chat: [
    { q: 'Can you swim? Do you like water?', art: 'leo-do/swim', hint: 'Yes! I like water, but I can’t swim!', re: 'Splash, splash! Water is fun!',
      ideas: ['cant:leo-do/swim', 'can:leo-do/swim Yes! I can swim!', 'leo-too/water No! The water is too cold!'] },
    { q: 'The fish can talk! What do you ask the fish?', art: 'paint/fish-orange', hint: 'Where is your mummy, little fish?', re: 'Ha ha! Good question!',
      ideas: ['quest:paint/fish-blue', 'quest:food/cookies Do you like cookies, little fish?', 'quest:leo-do/play Do you want to play with me?'] },
    { q: 'Tell me about today. What did you do?', art: 'leo-do/draw', hint: 'I played with my car!', re: 'What a good day! Tell me more tomorrow!',
      ideas: ['sticker/car', 'leo-do/draw I drew a picture!', 'leo-do/school I went to school!'] },
  ],
  world: P.world('bg/lake', ROOMY),
  flow: ['fish', 'echo', 'judge', 'build', 'talk', 'chat'],
  tip: 'Be the talking fish: hold up a toy and say one silly sentence and one right one: "I see two spoons. I see a spoon and a cup." He says which one is right, then he becomes the fish. Making the silly sentence himself is the hard and useful part.',
  sticker: 'paint/fish-blue',
};
