import { S, solo } from '../build';
import { NUM } from '../games';
import type { Card, Day } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 21 - Dilly the duck lost her ducklings at the pond: one duck, two ducks.
const P = host('dilly', 'duck');
const ART: Record<string, string> = { duck: 'sticker/duck', frog: 'sticker/frog', cat: 'do/cat', snail: 'sticker/snail', bird: 'sticker/bird', ladybird: 'sticker/ladybird', chick: 'sticker/chick' };
/** one of them, and many of them */
const HOW: [string, number][] = [['duck', 3], ['frog', 2], ['cat', 4], ['snail', 5], ['bird', 2], ['ladybird', 3], ['chick', 5]];
const pic = (n: number, a: string) => `many:${n}|${ART[a]}`;
const see = (n: number, a: string, end: '.' | '!' = '.') => S(`I:who@icon/me see:doing@icon/eyes ${NUM[n]}:desc@many;${n}|icon/dot ${a}${n > 1 ? 's' : ''}:thing@${ART[a]}`, end);

const cards = HOW.flatMap(([a, k]) => [1, k].map((n): Card => {
  const what = `${NUM[n]} ${a}${n > 1 ? 's' : ''}`;
  return {
    id: `count-${n}-${a}`, s: see(n, a), scene: solo(pic(n, a), 'meadow', 'bob', 50), ask: 'What do you see? Count!', group: 'count',
    thing: { name: what, art: pic(n, a), home: 'middle', value: what, pair: a, find: `Tap ${what}!`, fix: `Silly Leo! Look! It is ${what}!` },
  };
}));

export const d21: Day = {
  id: 'd21', n: 21, unit: 3, title: 'One duck, two ducks',
  recipe: [{ t: 'I see', r: 'doing', pic: 'icon/eyes' }, { t: 'three', r: 'desc', pic: 'many:3|icon/dot' }, { t: 'ducks', r: 'thing', pic: 'sticker/duck' }],
  intro: 'Quack, quack! Can you count? A mummy duck needs our help!',
  story: [],
  scene: {
    title: 'Where are my ducklings?', bg: 'bg/pond', cast: P.cast,
    actors: P.actors(prop('babies', 'sticker/chick', 48, 25, 98)),
    beats: [
      ...P.owl('Leo is at the pond. A mummy duck is crying!'),
      ...P.leoComes(),
      ...P.says('Quack! I am Dilly! I had five babies! Now I see no babies!', 'wow'),
      ...P.leo('Don’t cry, Dilly! I can help!', 'jump'),
      ...P.show('babies'),
      ...P.turn('babies', 'many:1|sticker/chick'),
      ...P.leo(see(1, 'chick', '!')),
      ...P.says('One baby! Good! Where are the others?'),
      ...P.turn('babies', 'many:3|sticker/chick'),
      ...P.ask('Peep, peep! How many now?', see(3, 'chick')),
      ...P.turn('babies', 'many:4|sticker/chick'),
      ...P.leo('One, two, three, four! But where is number five?'),
      ...P.owl('Look at Leo’s head! Peep, peep!'),
      ...P.leo('Oh! It is in my hair! Ha ha! It tickles!', 'jump'),
      ...P.turn('babies', 'many:5|sticker/chick'),
      ...P.leo(see(5, 'chick', '!'), 'jump'),
      ...P.says('All my babies! Thank you, Leo! Now they are hungry! Help me count the snacks!', 'cheer'),
    ],
  },
  chant: [see(1, 'duck'), see(3, 'duck'), see(1, 'frog'), see(2, 'frog')],
  cards,
  snacks: [['apple', 'apples', 'sticker/apple'], ['banana', 'bananas', 'sticker/banana'], ['cookie', 'cookies', 'sticker/cookie'], ['carrot', 'carrots', 'food/carrot'], ['egg', 'eggs', 'food/egg'], ['orange', 'oranges', 'food/orange']],
  chat: [
    { q: 'How old are you?', art: 'food/cake', hint: 'I am four years old!', re: 'Wow! You are so big!',
      ideas: ['num:4', 'num:5 I am five years old!', 'num:3 I am three years old!'] },
    { q: 'How many people live in your house?', art: 'paint/house-yellow', hint: 'Four people live in my house!', re: 'That is a lovely family!',
      ideas: ['fam:4', 'fam:3 Three people live in my house!', 'fam:5 Five people live in my house!'] },
    { q: 'What animals do you like?', art: 'do/dog', hint: 'I like dogs and cats!', re: 'Me too! And I like ducks!',
      ideas: ['duo:sticker/dog|sticker/cat', 'sticker/elephant I like elephants!', 'sticker/lion I like lions!'] },
  ],
  world: P.world('bg/pond', ROOMY),
  flow: ['echo', 'count', 'find', 'judge', 'build', 'talk', 'chat'],
  tip: 'Count everything today: stairs, spoons, cars. Say the whole sentence and make the "s" loud: "One spoon. Two spoonsss!" In the chat he answers with his own words and hears himself. One word is a fine start: say it back as a full sentence and let him try again.',
  sticker: 'people/dilly-cheer',
};
