import { solo } from '../build';
import { CANS, LIKES, butArt, canBut, likeBut } from '../explain';
import type { Beat, Card, Day } from '../types';
import { ROOMY, host } from './kit';

// Day 52 - Sid and Sam are one snake with two heads: I like cake, but I don't like soup.
const P = host('sid', 'snake', 31);
const cards: Card[] = [
  ...LIKES.map(([a, b]): Card => ({
    id: `but-${a}`, s: likeBut(a, b), scene: solo(butArt(a, b), 'room', 'bob', 50), ask: 'What do you like? And what don’t you like?', group: 'like',
    thing: { name: a, art: butArt(a, b), home: 'middle', value: a },
  })),
  ...CANS.map((c): Card => ({
    id: `but-${c[0]}`, s: canBut(c), scene: solo(butArt(c[2], c[3]), 'room', 'bob', 50), ask: 'What can you do? And what can’t you do?', group: 'can',
    thing: { name: c[0], art: butArt(c[2], c[3]), home: 'middle', value: c[0] },
  })),
];
/** the head with the red bow */
const sam = (text: string, pose = 'talk'): Beat[] => [{ do: 'pose', who: 'sid', art: `people/sid-${pose}` }, { do: 'say', who: 'sid', voice: 'snake2', text }, { do: 'pose', who: 'sid', art: 'people/sid-stand' }];

export const d52: Day = {
  id: 'd52', n: 52, unit: 9, title: 'I like…, but…',
  recipe: [{ t: 'I like cake,', r: 'who', pic: 'food/cake' }, { t: 'but', r: 'small', pic: 'icon/but' }, { t: 'I don’t like', r: 'doing', pic: 'icon/no' }, { t: 'soup', r: 'thing', pic: 'food/soup' }],
  intro: 'Ssss! There is a snake in the jungle! And another one? No! It is only one!',
  story: [],
  scene: {
    title: 'Left or right?', bg: 'bg/jungle', cast: P.cast,
    actors: P.actors(),
    beats: [
      ...P.leoComes(),
      ...P.leo('Hello, Snake! Oh! You have two heads!'),
      ...P.says('I am Sid! I am so tired! I want to go to bed!'),
      ...sam('And I am Sam! I am not tired! I want to dance! La, la, la!', 'cheer'),
      ...P.says('No! We go left!'),
      ...sam('No! We go right!'),
      { do: 'sound', s: 'crack' },
      ...P.says('Ouch! Now we are a knot!', 'wow'),
      ...P.leo('Oh dear! Two heads, but only one body!'),
      ...sam('He likes books, but I like music! What can we do?'),
      ...P.ask('And you? Do you like everything? Tell us!', likeBut('ice cream', 'cheese', '!')),
      ...P.leo('I have an idea! Do you like stories?', 'jump'),
      ...P.says('Oh yes! I like stories!'),
      ...sam('I like stories, too! Hey! We like the same!', 'cheer'),
      ...P.turn('leo', 'leo-do/read'),
      ...P.me('One day, there was a little snake. It had three heads!'),
      { do: 'light', to: 'night' },
      ...P.says('Zzz!'),
      ...sam('Shh! He is sleeping, but I am not tired! One more story, please!'),
    ],
  },
  chant: [cards[0].s, cards[1].s, cards[6].s, cards[7].s],
  cards,
  chat: [
    { q: 'I like carrots, but Sam likes cookies! And you? What do you like?', art: 'icon/heart', hint: 'I like bananas, but I don’t like carrots!', re: 'Oh! Sam! Did you hear that?',
      ideas: ['but:like:sticker/banana|yuck:food/carrot', 'but:like:food/pizza|yuck:food/broccoli I like pizza, but I don’t like broccoli!', 'but:like:food/milk|yuck:food/soup I like milk, but I don’t like soup!'] },
    { q: 'What can you do, and what can’t you do?', art: 'leo-do/run', hint: 'I can run, but I can’t drive a car!', re: 'I can’t run at all! I have no legs!',
      ideas: ['but:can:leo-do/run|cant:leo-do/drive', 'but:can:leo-do/jump|cant:leo-do/fly I can jump, but I can’t fly!', 'but:can:leo-do/draw|cant:leo-do/cook I can draw, but I can’t cook!'] },
    { q: 'I want to sleep, but Sam wants to play! What can we do?', art: 'icon/idea', hint: 'First you play, and then you sleep!', re: 'What a good idea! You are clever! Good night!',
      ideas: ['duo:leo-do/play|leo-do/sleep', 'duo:leo-do/sleep|leo-do/play First you sleep, and then you play!', 'leo-do/read You can read a book together!'] },
  ],
  world: P.world('bg/jungle', ROOMY),
  flow: ['heads', 'echo', 'build', 'talk', 'chat'],
  tip: 'Pull a sock over each hand: one is Sid, one is Sam, and they never want the same. "I like rice, but I don’t like beans!" Give him one of the socks and argue about everything. With one little "but", two short sentences become a long one.',
  sticker: 'people/sid-cheer',
};
