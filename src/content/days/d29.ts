import { S, an, solo } from '../build';
import type { Card, Day, Stop } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 29 - Bao the panda's shop: Can I have an apple, please?
const P = host('bao', 'panda', 27);
/** name, how it is asked for, picture, price in coins */
const SHELF: [string, string, string, number][] = [
  ['apple', 'an apple', 'sticker/apple', 1], ['banana', 'a banana', 'sticker/banana', 1], ['cake', 'a cake', 'food/cake', 3], ['cookie', 'a cookie', 'sticker/cookie', 1],
  ['juice', 'some juice', 'sticker/juice', 2], ['milk', 'some milk', 'food/milk', 2], ['bread', 'some bread', 'food/bread', 2], ['ice cream', 'an ice cream', 'food/icecream', 2],
  ['balloon', 'a balloon', 'sticker/balloon-red', 1], ['kite', 'a kite', 'sticker/kite', 3],
];
const please = (what: string, art: string) => S(`Can_I_have:ask@icon/give ${what.replace(/ /g, '_')},:thing@${art} please:desc@icon/please`, '?');

const cards = SHELF.map(([n, what, art]): Card => ({
  id: `please-${n}`, s: please(what, art), scene: solo(art, 'room', 'bob', 40), ask: `You want ${what}! How do you ask nicely?`, group: 'please',
  thing: { name: n, art, home: 'middle', value: n, find: `Can I have the ${n}, please?`, fix: `Silly Leo! That is ${an(n)} ${n}!` },
}));
const shelf = SHELF.map(([n, , art, price], i): Stop & { price: number } => ({ name: n, art, price, s: cards[i].s, card: cards[i].id }));

export const d29: Day = {
  id: 'd29', n: 29, unit: 4, title: 'Can I have…? Please!',
  recipe: [{ t: 'Can I have', r: 'ask', pic: 'icon/give' }, { t: 'an apple', r: 'thing', pic: 'sticker/apple' }, { t: 'please?', r: 'desc', pic: 'icon/please' }],
  intro: 'Ding, dong! A shop! And here you need a magic word!',
  story: [],
  scene: {
    title: 'The magic word', bg: 'bg/shop', cast: P.cast,
    actors: P.actors(prop('cake', 'food/cake', 48, 23, 97)),
    beats: [
      ...P.owl('Leo is very, very hungry. Look! A shop!'),
      ...P.leoComes(),
      ...P.show('cake'),
      ...P.leo('Give me the cake!', 'jump'),
      ...P.says('No!', 'wow'),
      ...P.leo('I want the cake!'),
      ...P.says('No, no, no! You must say the magic word!'),
      ...P.leo('Abracadabra!', 'wave'),
      ...P.owl('Puff! Nothing!'),
      ...P.leo('Hmm! Open, sesame! Hocus pocus! Please?'),
      ...P.says('Yes! Please! That is the magic word!', 'cheer'),
      ...P.ask('Now ask me nicely! What do you say?', please('a cake', 'food/cake')),
      ...P.says('Here you are!'),
      ...P.leo('Thank you, Bao!', 'jump'),
      ...P.says('You’re welcome! Can I have one bite, please?'),
      ...P.leo('Here you are!'),
      ...P.hide('cake'),
      ...P.owl('Chomp! One bite! And the cake is gone!'),
      ...P.leo('Bao! That was a very big bite!', 'wave'),
      ...P.says('Oops! Sorry! I have a big mouth! Come, let’s buy more!', 'wow'),
    ],
  },
  chant: [cards[0].s, cards[2].s, cards[5].s, cards[8].s],
  cards,
  shelf,
  chat: [
    { q: 'You are very thirsty. What do you ask me?', art: 'sticker/juice', hint: 'Can I have some juice, please?', re: 'Of course! Here you are!',
      ideas: ['sticker/juice', 'cure/water Can I have some water, please?', 'food/milk Can I have some milk, please?'] },
    { q: 'What do you buy with your mama?', art: 'prop/shopbag', hint: 'We buy milk and apples!', re: 'Good! That makes you strong!',
      ideas: ['duo:food/milk|sticker/apple', 'duo:food/bread|food/egg We buy bread and eggs!', 'sticker/banana We buy bananas!'] },
    { q: 'I want a toy. Can you be the shop? What do you have?', art: 'sticker/teddy', hint: 'I have a car and a teddy!', re: 'Wow! Can I have them all, please? Thank you!',
      ideas: ['duo:sticker/car|sticker/teddy', 'duo:sticker/ball|sticker/robot I have a ball and a robot!', 'duo:sticker/doll|sticker/kite I have a doll and a kite!'] },
  ],
  world: P.world('bg/shop', ROOMY),
  flow: ['echo', 'shop', 'find', 'build', 'judge', 'talk', 'chat'],
  tip: 'Open a shop at the kitchen table with real food and real coins. First you sell, then he sells. Sell only when he says the whole line: "Can I have an apple, please?" "Here you are!" "Thank you!" "You’re welcome!" From today, use the same four lines at every snack.',
  sticker: 'prop/shopbag',
};
