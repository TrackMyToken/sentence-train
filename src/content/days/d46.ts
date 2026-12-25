import { solo } from '../build';
import { thereIs } from '../together';
import type { Card, Day } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 46 - Molly the mole digs to the beach and always comes out somewhere else: There is a cow in the kitchen!
const P = host('molly', 'mole', 25);
const IN: [n: number, one: string, many: string, art: string, where: string, bg: string][] = [
  [1, 'cow', 'cows', 'sticker/cow', 'in the kitchen', 'bg/kitchen'], [5, 'duck', 'ducks', 'sticker/duck', 'in the classroom', 'bg/classroom'], [2, 'lion', 'lions', 'sticker/lion', 'in the library', 'bg/library'],
  [1, 'snowman', 'snowmen', 'prop/snowman', 'on the beach', 'bg/beach'], [3, 'frog', 'frogs', 'sticker/frog', 'in the bedroom', 'bg/bedroom'], [1, 'train', 'trains', 'train/engine', 'in the garden', 'bg/garden'],
  [4, 'bunny', 'bunnies', 'sticker/bunny', 'at the bus stop', 'bg/busstop'], [1, 'zebra', 'zebras', 'sticker/zebra', 'in the shop', 'bg/shop'], [2, 'robot', 'robots', 'sticker/robot', 'at the station', 'bg/station'], [3, 'fish', 'fish', 'day01/fish', 'in the sky', 'bg/sky'],
];
const there = ([n, one, many, art, where, bg]: (typeof IN)[number]) => { const [prep, ...rest] = where.split(' '); return thereIs(n, one, many, art, ` ${prep}:where ${rest.join('_')}:where@${bg}`); };
const pic = ([n, , , art, , bg]: (typeof IN)[number]) => `there:${n}|${art}|${bg}`;
const cards = IN.map((x): Card => ({
  id: `there-${x[1]}`, s: there(x), scene: solo(pic(x), 'room', 'bob', 50), ask: 'I can’t see it! What is there?', group: 'there',
  thing: { name: x[1], art: pic(x), home: 'middle', value: x[1] },
}));
const [cow, ducks, lions] = IN;

export const d46: Day = {
  id: 'd46', n: 46, unit: 8, title: 'There is, there are',
  recipe: [{ t: 'There are', r: 'ask', pic: 'icon/there' }, { t: 'three', r: 'desc', pic: 'many:3|icon/dot' }, { t: 'frogs', r: 'who', pic: 'sticker/frog' }, { t: 'in the bedroom', r: 'where', pic: 'bg/bedroom' }],
  intro: 'Dig, dig, dig! The ground is moving! Who is under there?',
  story: [],
  scene: {
    title: 'The way to the beach', bg: 'bg/tunnel', cast: P.cast,
    actors: P.actors(prop('hole', pic(cow), 50, 34, 95)),
    beats: [
      ...P.leoComes(),
      ...P.says('Hello! I am Molly! I want to go to the beach! But my eyes are so bad!'),
      ...P.leo('No problem! You dig, and I look!', 'jump'),
      { do: 'sound', s: 'whoosh' },
      ...P.show('hole', 'top'),
      ...P.says('Sun? Sand? Is this the beach?', 'cheer'),
      ...P.leo('No! It is a kitchen! And there is a cow in the kitchen!'),
      ...P.says('A cow? Oops! Sorry, cow! Dig, dig, dig!', 'wow'),
      ...P.turn('hole', pic(ducks)),
      ...P.leo('A school! There are five ducks in the classroom!', 'jump'),
      ...P.says('They must learn too! Dig, dig, dig!'),
      ...P.turn('hole', pic(lions)),
      ...P.ask('And now? I can’t see it! What is there?', there(lions)),
      ...P.says('Lions? Help! Dig! Fast, fast, fast!', 'wow'),
      ...P.turn('hole', 'there:4|people/pingo-cheer|bg/snow'),
      ...P.says('Aah! White, soft sand! This is the beach!', 'cheer'),
      ...P.leo('Molly! That is snow! There are four penguins!'),
      ...P.says('Snow? Well, then I make a snowman! With sunglasses!'),
      ...P.owl('Sometimes the wrong place is the best place!'),
    ],
  },
  chant: [cards[0].s, cards[2].s, cards[4].s, cards[9].s],
  cards,
  chat: [
    { q: 'My eyes are bad! What is there in your room?', art: 'bg/bedroom', hint: 'There is a bed, and there is a chair!', re: 'Thank you! Now I can see it in my head!',
      ideas: ['duo:home/bed|home/chair', 'trio:sticker/ball|sticker/car|sticker/teddy There are many toys!', 'home/table There is a table!'] },
    { q: 'How many people are there in your house?', art: 'people/mum-stand', hint: 'There are three people: Mama, Papa and me!', re: 'How nice! In my tunnel there is only me!',
      ideas: ['fam:3', 'fam:4 There are four people!', 'fam:5 There are five people!'] },
    { q: 'And what is there in your kitchen?', art: 'bg/kitchen', hint: 'There is a table, and there are bananas!', re: 'Mmm! And is there a cow, too? No? Good!',
      ideas: ['duo:home/table|sticker/banana', 'duo:sticker/apple|food/orange There are apples and oranges!', 'food/cookies There are cookies!'] },
  ],
  world: P.world('bg/tunnel', ROOMY),
  flow: ['scope', 'echo', 'build', 'talk', 'chat'],
  tip: 'Put on a blindfold: "I can’t see! What is there?" He leads you through the flat and tells you everything: "There is a chair! There are two shoes!" Walk only when he has told you. He is your eyes, so he needs whole sentences.',
  sticker: 'prop/periscope',
};
