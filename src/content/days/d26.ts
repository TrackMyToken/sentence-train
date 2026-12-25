import { S, solo } from '../build';
import type { Card, Day } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 26 - washing day at Kobi the koala's house: my hat, your hat.
const P = host('kobi', 'koala');
const ART: Record<string, string> = { hat: 'sticker/hat', ball: 'sticker/ball', cup: 'paint/cup-blue', sock: 'wash/sock', pillow: 'wash/pillow', shirt: 'wash/shirt', teddy: 'sticker/teddy' };
const mineArt = (who: 'my' | 'your', n: string) => `have:people/${who === 'my' ? 'leo' : 'kobi'}-stand|${ART[n]}`;
const own = (who: 'my' | 'your', n: string, end: '.' | '!' = '.') => S(`This:small is:doing ${who}:who@${who === 'my' ? 'icon/me' : 'people/kobi-stand'} ${n}:thing@${ART[n]}`, end);

const cards = Object.keys(ART).flatMap((n) => (['my', 'your'] as const).map((who): Card => ({
  id: `own-${who}-${n}`, s: own(who, n), scene: solo(mineArt(who, n), 'room', 'bob', 50), ask: `Whose ${n} is it?`, group: 'own',
  // Kobi asks, so his "my" is Leo's "your"
  thing: { name: `${who} ${n}`, art: mineArt(who, n), home: 'middle', value: `${who} ${n}`, pair: n, find: who === 'my' ? `Where is your ${n}, Leo?` : `Where is my ${n}?`, fix: who === 'my' ? `Silly Leo! It is your ${n}!` : `Silly Leo! It is my ${n}!` },
})));

export const d26: Day = {
  id: 'd26', n: 26, unit: 4, title: 'My hat, your hat',
  recipe: [{ t: 'This is', r: 'doing', pic: 'icon/this' }, { t: 'my', r: 'who', pic: 'icon/me' }, { t: 'hat', r: 'thing', pic: 'sticker/hat' }],
  intro: 'Yaaawn! Today we visit a very sleepy friend! It is washing day!',
  story: [],
  scene: {
    title: 'Sleepy Kobi’s washing day', bg: 'bg/livingroom', cast: P.cast,
    actors: P.actors(prop('thing', 'prop/basket', 48, 25, 97)),
    beats: [
      ...P.owl('Leo is at Kobi’s house. Shh! Is he sleeping?'),
      ...P.leoComes(),
      ...P.leo('Wake up, Kobi! It is washing day!', 'wave'),
      ...P.says('Yaaawn! Hello, Leo! I was sleeping! I love sleeping!'),
      ...P.show('thing'),
      ...P.says('Look! Your clothes and my clothes! All in one basket!', 'wow'),
      ...P.turn('thing', 'sticker/hat'),
      ...P.leo(own('my', 'hat', '!')),
      ...P.turn('thing', 'wash/shirt'),
      ...P.says('Good! And this is my shirt! Oh! It is so small! Help! I can’t get out!', 'wow'),
      ...P.leo('Ha ha! No, Kobi! That is a shirt for a boy!', 'jump'),
      ...P.ask('Oops! Then whose shirt is it?', own('my', 'shirt')),
      ...P.turn('thing', 'wash/pillow'),
      ...P.leo('And this is your pillow, Kobi! Kobi?'),
      ...P.owl('Oh no! He is sleeping again! Zzz! Zzz!'),
      ...P.leo('Kobi! Cookies!', 'jump'),
      ...P.says('Cookies? Where? I am awake! Quick, let’s finish the washing!', 'cheer'),
    ],
  },
  chant: [own('my', 'hat'), own('your', 'hat'), own('my', 'sock'), own('your', 'sock')],
  cards,
  chat: [
    { q: 'What is your favourite T-shirt?', art: 'wash/shirt', hint: 'My favourite shirt is yellow! It has a car!', re: 'I like it! Can I sleep in it?',
      ideas: ['wash/shirt', 'paint/shirt-blue My favourite shirt is blue!', 'paint/shirt-red My favourite shirt is red!'] },
    { q: 'Who sleeps next to you at night?', art: 'sticker/teddy', hint: 'My teddy sleeps next to me!', re: 'Yaaawn! How lovely! I am tired now!',
      ideas: ['sticker/teddy', 'people/mum-stand Mama sleeps next to me!', 'sticker/cat My cat sleeps next to me!'] },
    { q: 'How do you help at home?', art: 'prop/basket', hint: 'I put my toys in the box!', re: 'You are a big helper! Come to my house, please!',
      ideas: ['duo:sticker/blocks|home/box', 'leo-do/water I water the flowers!', 'leo-do/carry I carry the bags!'] },
  ],
  world: P.world('bg/livingroom', ROOMY),
  flow: ['echo', 'mine', 'find', 'judge', 'build', 'talk', 'chat'],
  tip: 'Fold the washing together. Hold up each thing and get it wrong: "This is my sock!" with his tiny sock. He will shout "No! It is MY sock!" My and your swap when the speaker changes, which is hard at this age, so play it often and act surprised.',
  sticker: 'people/kobi-cheer',
};
