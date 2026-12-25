import type { Card, Day } from '../types';
import { d26 } from './d26';
import { d27 } from './d27';
import { d29 } from './d29';
import { d30 } from './d30';
import { ROOMY, host, prop } from './kit';

// Day 31 - review of Unit 4, high in the sky with Gigi the giraffe: what do you say back?
const P = host('gigi', 'giraffe', 27);
const A = d29.cards, B = d30.cards, C = d26.cards, D = d27.cards;
const by = (l: Card[], id: string) => l.find((c) => c.id === id)!;

export const d31: Day = {
  id: 'd31', n: 31, unit: 4, title: 'Up in the balloon',
  recipe: [{ t: 'Good morning!', r: 'ask', pic: 'owl/happy' }, { t: 'Here you are!', r: 'doing', pic: 'icon/give' }, { t: 'You’re welcome!', r: 'desc', pic: 'icon/please' }],
  intro: 'Look up! A big balloon in the sky! Who is in it?',
  story: [],
  scene: {
    title: 'Gigi can see everything', bg: 'bg/sky', cast: P.cast,
    actors: P.actors(prop('thing', 'prop/airballoon', 48, 27, 98)),
    beats: [
      ...P.owl('Leo is on a hill. A big balloon is coming down. Slowly, slowly!'),
      ...P.show('thing', 'top'),
      ...P.leoComes(),
      ...P.says('Hello down there! I am Gigi! I am very tall! And now I can fly too!'),
      ...P.leo('Can I have a ride, please?', 'jump'),
      ...P.says('Yes, you can! You asked so nicely! Get in!', 'cheer'),
      ...P.owl('Up, up, up! The houses are so small now!'),
      ...P.turn('thing', 'shadow:sticker/duck'),
      ...P.says('Oh! Something is flying next to us!', 'wow'),
      ...P.ask('It has two wings! What do you ask me?', by(B, 'isit-duck').s),
      ...P.turn('thing', 'people/dilly-cheer'),
      ...P.says('Yes, it is! It is Dilly!'),
      ...P.leo('Good morning, Dilly!', 'wave'),
      ...P.owl('Dilly says: Good morning! Your balloon is eating my cloud!'),
      ...P.leo('Oops! Sorry, Dilly!'),
      ...P.says('Ha ha! It is not a cloud! It is my lunch! Look, more friends are coming!', 'cheer'),
    ],
  },
  chant: [by(A, 'please-apple').s, by(B, 'isit-cat').s, by(C, 'own-my-hat').s, by(D, 'far-crown').s],
  cards: [...A.slice(0, 5), ...B.slice(0, 5)],
  review: [A, B, C, D],
  chat: [
    { q: 'We are in the sky! What do you see down there?', art: 'prop/airballoon', hint: 'I see a small house and a red car!', re: 'Wow! Everything is so small!',
      ideas: ['duo:paint/house-yellow|sticker/car', 'many:3|sticker/tree I see three trees!', 'sticker/boat I see a boat on the water!'] },
    { q: 'A friend is sad. What do you say?', art: 'kids/zoe-sad', hint: 'Don’t cry! Do you want to play?', re: 'You are a very good friend!',
      ideas: ['leo-do/play', 'leo-do/hug Here is a hug!', 'sticker/cookie Do you want a cookie?'] },
    { q: 'Where do you want to fly?', art: 'bg/castle', hint: 'I want to fly to a castle!', re: 'Hold on tight! Here we go!',
      ideas: ['bg/castle', 'prop/island I want to fly to an island!', 'bg/space I want to fly to the moon!'] },
  ],
  world: P.world('bg/sky', ROOMY),
  flow: ['reply', 'echo', 'build', 'talk', 'chat'],
  tip: 'Fluent talk is mostly small answers that come fast. Pick three for this week and use them all day: "Here you are!", "You’re welcome!", "It’s okay!" Say your part and wait. Count to five in your head before you help: he often needs just that long.',
  sticker: 'prop/airballoon',
};
