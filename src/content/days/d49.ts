import { S, solo } from '../build';
import { RIVALS, thanIs } from '../together';
import type { Card, Day } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 49 - Zippy is the fastest snail of the world: A car is faster than a snail.
const P = host('zippy', 'snail', 27);
const cards = RIVALS.map((x): Card => {
  const art = `than:${x.kind}|sticker/${x.win[0]}|sticker/${x.lose[0]}`;
  return {
    id: `than-${x.kind}-${x.win[0]}`, s: thanIs(x), scene: solo(art, 'room', 'bob', 50), ask: `Look at the two! Tell me about the ${x.win[0]}!`, group: 'than',
    thing: { name: `${x.win[0]} ${x.kind}`, art, home: 'middle', value: x.kind },
  };
});
const stone = S('Zippy:who@people/zippy-stand is:doing faster:desc@icon/more than:small a:small stone:thing@home/rock', '!');

export const d49: Day = {
  id: 'd49', n: 49, unit: 8, title: 'Bigger, smaller, faster',
  recipe: [{ t: 'A car', r: 'who', pic: 'sticker/car' }, { t: 'is', r: 'doing' }, { t: 'faster', r: 'desc', pic: 'icon/more' }, { t: 'than a snail', r: 'thing', pic: 'sticker/snail' }],
  intro: 'Brumm, brumm! Today is race day! And here comes the fastest driver!',
  story: [],
  scene: {
    title: 'The race against the stone', bg: 'bg/racetrack', cast: P.cast,
    actors: P.actors(prop('rival', 'home/rock', 68, 20, 97)),
    beats: [
      ...P.owl('Everybody is waiting for him. And waiting. And waiting.'),
      ...P.leoComes(),
      ...P.says('Helloooo! I am Zippy! I am faster than a car!', 'cheer'),
      ...P.leo('You? But you are a snail!'),
      ...P.says('I am faster than a dog! I am faster than a rocket!'),
      ...P.leo('Okay! Let’s have a race! But who runs with you?', 'jump'),
      ...P.show('rival'),
      ...P.says('Him! He looks very strong! And very fast!', 'wow'),
      ...P.leo('Zippy! That is a stone!'),
      ...P.ask('What do you think? Who is faster?', stone),
      ...P.owl('Ready, steady, go!'),
      { do: 'go', who: 'zippy', x: 44, secs: 4.5 },
      ...P.says('I win! I win! I am the champion!', 'cheer'),
      { do: 'sound', s: 'yay' },
      ...P.turn('rival', 'people/toto-stand'),
      { do: 'say', who: 'rival', voice: 'turtle', text: 'Yaaawn! Hello! Did somebody say go?' },
      ...P.leo('Ha ha! Toto! It was you!', 'jump'),
      { do: 'go', who: 'zippy', x: 89, secs: 1 },
      ...P.owl('Zippy is faster than a sleeping turtle! Bravo!'),
    ],
  },
  chant: [cards[0].s, cards[3].s, cards[6].s, cards[10].s],
  cards,
  chat: [
    { q: 'Who is taller, your mum or your dad?', art: 'people/dad-stand', hint: 'Papa is taller than Mama!', re: 'I am smaller than their shoes!',
      ideas: ['than:big|people/dad-stand|people/mum-stand', 'than:big|people/mum-stand|people/dad-stand Mama is taller than Papa!', 'duo:people/mum-stand|people/dad-stand They are both tall!'] },
    { q: 'You look so strong! Are you stronger than your dad?', art: 'leo-do/lift', hint: 'Yes! I am stronger than Papa!', re: 'Wow! And who can carry my house? It is so heavy!',
      ideas: ['leo-do/lift', 'than:big|people/dad-stand|people/leo-stand No! Papa is stronger than me!', 'than:big|people/leo-stand|sticker/snail No! But I am stronger than you!'] },
    { q: 'What is faster than a snail? Tell me three things!', art: 'sticker/snail', hint: 'A dog, a car and a rocket!', re: 'Oh! So many? I must train more!',
      ideas: ['trio:sticker/dog|sticker/car|sticker/rocket', 'trio:sticker/cat|sticker/bus|sticker/train A cat, a bus and a train!', 'trio:sticker/duck|sticker/bunny|sticker/lion A duck, a bunny and a lion!'] },
  ],
  world: P.world('bg/racetrack', ROOMY),
  flow: ['contest', 'echo', 'build', 'talk', 'chat'],
  tip: 'Compare everything on the way home: "Which car is bigger? Who is faster, you or me?" Stand back to back in front of the mirror and measure teddy, too. Lose the race to the door, then he has something to tell: "I am faster than Papa!"',
  sticker: 'sticker/snail',
};
