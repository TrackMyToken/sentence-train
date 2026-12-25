import { S, solo } from '../build';
import type { Card, Day, Sentence } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 42 - Gogo the gorilla is so bored: Let's play football!
const P = host('gogo', 'gorilla', 29);
const DO: [name: string, words: string, art: string][] = [
  ['football', 'play:doing@leo-do/kick football:thing@ball', 'leo-do/kick'], ['house', 'build:doing@leo-do/play a_house:thing@sticker/blocks', 'leo-do/play'], ['cake', 'make:doing@leo-do/mix a_cake:thing@food/cake', 'leo-do/mix'],
  ['tree', 'climb:doing@leo-do/climb a_tree:thing@tree', 'leo-do/climb'], ['dance', 'dance:doing@leo-do/dance', 'leo-do/dance'], ['picture', 'draw:doing@leo-do/draw a_picture:thing@school/crayon', 'leo-do/draw'],
  ['book', 'read:doing@leo-do/read a_book:thing@book', 'leo-do/read'], ['picnic', 'have:doing a_picnic:thing@prop/picnic', 'prop/picnic'], ['song', 'sing:doing@leo-do/sing a_song:thing@icon/note', 'leo-do/sing'],
  ['beach', 'go:doing@icon/walk to:small the_beach:where@prop/island', 'prop/island'], ['bikes', 'ride:doing@leo-do/bike our_bikes:thing@leo-do/bike', 'leo-do/bike'],
];
export const lets = (n: string, end: Sentence['end'] = '!') => S(`Let’s:who@icon/idea ${DO.find((x) => x[0] === n)![1]}`, end);
const cards = DO.map(([name, , art]): Card => ({
  id: `lets-${name}`, s: lets(name), scene: solo(`lets:${art}`, 'room', 'bob', 50), ask: 'I am bored! What can we do?', group: 'lets',
  thing: { name, art: `lets:${art}`, home: 'middle', value: name },
}));

export const d42: Day = {
  id: 'd42', n: 42, unit: 7, title: 'Let’s…!',
  recipe: [{ t: 'Let’s', r: 'who', pic: 'icon/idea' }, { t: 'play', r: 'doing', pic: 'leo-do/kick' }, { t: 'football', r: 'thing', pic: 'sticker/ball' }],
  intro: 'Can you hear it? Up in the tree? Somebody is so bored!',
  story: [],
  scene: {
    title: 'The best idea of all', bg: 'bg/treehouse', cast: P.cast,
    actors: P.actors(prop('thing', 'sticker/ball', 50, 21, 97)),
    beats: [
      ...P.owl('Yaaawn! A big gorilla is sitting in his tree house. He does nothing.'),
      ...P.leoComes(),
      ...P.says('Oh. Hello. I am Gogo. I am so, so bored.'),
      ...P.leo('Bored? I have an idea! Let’s play football!', 'jump'),
      ...P.show('thing'),
      ...P.says('Football? Yes! Boom!', 'cheer'),
      { do: 'go', who: 'thing', x: 30, y: -40, size: 8, secs: 0.8 },
      ...P.leo('Oh! The ball is gone! It is on the moon now!'),
      ...P.says('Oops. And now I am bored again.'),
      ...P.ask('What can we do now? Do you have an idea?', lets('cake')),
      { do: 'go', who: 'thing', x: 50, y: 97, size: 21, secs: 0 },
      ...P.turn('thing', 'food/cake'),
      ...P.leo('A beautiful cake! And now, let’s…'),
      ...P.hide('thing'),
      { do: 'sound', s: 'whoosh' },
      ...P.says('Mmm! Yum! It is all gone! And I am bored again!', 'cheer'),
      ...P.leo('Okay! Let’s dance!', 'jump'),
      { do: 'clap', n: 8, gap: 280 },
      ...P.says('Puh! I am so tired! Wait! I have an idea too!', 'wow'),
      ...P.says('Let’s do nothing! Let’s look at the clouds!'),
      ...P.owl('Shh! Two friends, and a blue sky. That is the best idea of all.'),
    ],
  },
  chant: [lets('football'), lets('dance'), lets('song'), lets('beach')],
  cards,
  chat: [
    { q: 'You are at home, and it is raining! What can we do?', art: 'icon/rain', hint: 'Let’s build a house!', re: 'Yes! What a great idea! I love it!',
      ideas: ['leo-do/play', 'leo-do/draw Let’s draw a picture!', 'leo-do/hide Let’s play hide and seek!'] },
    { q: 'And who can play with us?', art: 'kids/sam-happy', hint: 'My friend Sam!', re: 'Great! Three friends are better than two!',
      ideas: ['kids/sam-happy', 'kids/zoe-happy My friend Zoe!', 'people/dad-stand Papa can play with us!'] },
    { q: 'I am hungry! Do you have an idea?', art: 'icon/idea', hint: 'Let’s eat bananas!', re: 'Mmm! Yummy! You are my best friend!',
      ideas: ['sticker/banana', 'food/pizza Let’s eat pizza!', 'leo-do/cook Let’s cook soup!'] },
  ],
  world: P.world('bg/treehouse', ROOMY),
  flow: ['ideas', 'echo', 'build', 'talk', 'chat'],
  tip: 'Be the bored one today. Sit down, yawn: "I am so bored!" and wait. Whatever he says with "Let’s…!", jump up at once and do it for a minute. Then be bored again. This is the sentence that starts every game with other children.',
  sticker: 'prop/picnic',
};
