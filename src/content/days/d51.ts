import { S, solo } from '../build';
import { TOO, tooMuch } from '../explain';
import type { Card, Day } from '../types';
import { ROOMY, host } from './kit';

// Day 51 - Sissi the spider sews a sweater for Leo: The sweater is too big!
const P = host('sissi', 'spider', 27);
const cards = TOO.map(([thing, how, art]): Card => ({
  id: `too-${thing}`, s: tooMuch(thing, how), scene: solo(art, 'room', 'bob', 50), ask: 'Oh dear! What is wrong?', group: 'too',
  thing: { name: thing, art, home: 'middle', value: thing },
}));
const tooBig = S('The:small sweater:thing@leo-too/sweater-right is:doing too:small@icon/much big:desc@sticker/elephant', '!');

export const d51: Day = {
  id: 'd51', n: 51, unit: 9, title: 'Too big, too small',
  recipe: [{ t: 'The soup', r: 'thing', pic: 'food/soup' }, { t: 'is', r: 'doing' }, { t: 'too', r: 'small', pic: 'icon/much' }, { t: 'hot', r: 'desc', pic: 'kids/sam-hot' }],
  intro: 'Snip, snap, snip! Who is sewing there? She has eight hands!',
  story: [],
  scene: {
    title: 'A sweater for Leo', bg: 'bg/tailor', cast: P.cast,
    actors: P.actors(),
    beats: [
      ...P.leoComes(),
      ...P.leo('Hello! It is so cold today, and I have no sweater!'),
      ...P.says('No sweater? I am Sissi! I have eight hands! One moment, please!', 'cheer'),
      { do: 'sound', s: 'whoosh' },
      ...P.turn('leo', 'leo-too/sweater-big'),
      ...P.me('Hello? Where are my hands? I can’t find them!'),
      ...P.ask('Hmm! Something is wrong here! What is it?', tooBig),
      ...P.says('No problem! Snip, snap, snip!'),
      { do: 'sound', s: 'crack' },
      ...P.turn('leo', 'leo-too/sweater-small'),
      ...P.me('Pop, pop, pop! My buttons! Now it is too small!'),
      ...P.says('Oh dear! One more time! Snip, snap!', 'wow'),
      ...P.turn('leo', 'leo-too/sweater-arms'),
      ...P.says('Ta-da! Not too big, and not too small!', 'cheer'),
      ...P.me('But Sissi! It has eight arms!'),
      ...P.says('Of course! Don’t you have eight?'),
      ...P.me('No! I only have two!'),
      ...P.says('Only two? Oh, you poor boy! How do you eat?', 'wow'),
      { do: 'sound', s: 'whoosh' },
      ...P.turn('leo', 'leo-too/sweater-right'),
      ...P.me('Now it is just right! Thank you, Sissi!'),
      { do: 'sound', s: 'yay' },
      ...P.owl('And Leo has a present for her: gloves! Eight gloves!'),
    ],
  },
  chant: [cards[0].s, cards[3].s, cards[4].s, cards[7].s],
  cards,
  chat: [
    { q: 'Look at your T-shirt! Is it too big, too small, or just right?', art: 'wash/shirt', hint: 'My T-shirt is just right!', re: 'Okay! But look! It has only two arms!',
      ideas: ['leo-too/sweater-right', 'leo-too/sweater-big My T-shirt is too big!', 'leo-too/sweater-small My T-shirt is too small!'] },
    { q: 'Tell me! What is too loud for you?', art: 'icon/loud', hint: 'The music is too loud!', re: 'Oh yes! Take my gloves, and put them on your ears!',
      ideas: ['leo-too/music', 'sticker/drum The drum is too loud!', 'sticker/dog The dog is too loud!'] },
    { q: 'I have time! What can I make for you?', art: 'icon/scarf', hint: 'Can I have a red hat for my teddy, please?', re: 'Of course! Snip, snap! Come back tomorrow!',
      ideas: ['duo:paint/hat-red|sticker/teddy', 'paint/shirt-blue Can I have a blue shirt, please?', 'icon/scarf Can I have a long scarf, please?'] },
  ],
  world: P.world('bg/tailor', ROOMY),
  flow: ['fit', 'echo', 'build', 'talk', 'chat'],
  tip: 'Open the wardrobe and be a silly model: put on his little cap, give him your big shirt. "Oh no! What is wrong?" "The hat is too small!" At the table it goes on by itself: the soup is too hot, the glass is too full, the chair is too high.',
  sticker: 'leo-too/sweater-right',
};
