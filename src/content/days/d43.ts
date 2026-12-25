import { S, solo } from '../build';
import type { Card, Day } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 43 - Muffin the monster has a hotel: Do you…? Yes, I do! No, I don't!
const P = host('muffin', 'monster', 25);
const ASK: [name: string, words: string, art: string][] = [
  ['socks', 'eat:doing@icon/plus socks:thing@wash/sock', 'wash/sock'], ['milk', 'drink:doing@leo-do/water milk:thing@food/milk', 'food/milk'], ['snore', 'snore:doing@icon/zzz', 'leo-do/sleep'], ['spiders', 'like:doing@icon/heart spiders:thing@sticker/spider', 'sticker/spider'],
  ['football', 'play:doing@leo-do/kick football:thing@ball', 'sticker/ball'], ['dog', 'have:doing a_dog:thing@dog', 'sticker/dog'], ['English', 'speak:doing@owl/talk English:thing@book', 'owl/talk'], ['bath', 'sing:doing@leo-do/sing in_the_bath:where@leo-do/bath', 'leo-do/bath'],
  ['teeth', 'brush:doing@leo-do/brush your:small teeth:thing@cure/toothbrush', 'cure/toothbrush'], ['broccoli', 'like:doing@icon/heart broccoli:thing@food/broccoli', 'food/broccoli'],
];
export const doYou = (n: string) => S(`Do_you:ask@icon/ask ${ASK.find((x) => x[0] === n)![1]}`, '?');
export const yesIDo = S('Yes,:ask@icon/yes I:who@icon/me do:doing', '!');
export const noIDont = S('No,:ask@icon/no I:who@icon/me don’t:doing', '!');
const cards: Card[] = [
  ...ASK.map(([name, , art]): Card => ({
    id: `do-${name}`, s: doYou(name), scene: solo(`ask:${art}`, 'room', 'bob', 50), ask: 'Do you want to know it? Ask me!', group: 'ask',
    thing: { name, art: `ask:${art}`, home: 'middle', value: name },
  })),
  { id: 'do-yes', s: yesIDo, scene: solo('can:people/leo-jump', 'room', 'bob', 50), ask: 'Do you like ice cream?', group: 'answer', thing: { name: 'yes', art: 'can:people/leo-jump', home: 'middle', value: 'yes' } },
  { id: 'do-no', s: noIDont, scene: solo('cant:home/shoe', 'room', 'bob', 50), ask: 'Do you eat shoes?', group: 'answer', thing: { name: 'no', art: 'cant:home/shoe', home: 'middle', value: 'no' } },
];

export const d43: Day = {
  id: 'd43', n: 43, unit: 7, title: 'Do you…? Yes, I do!',
  recipe: [{ t: 'Do you', r: 'ask', pic: 'icon/ask' }, { t: 'eat', r: 'doing', pic: 'icon/plus' }, { t: 'socks', r: 'thing', pic: 'wash/sock' }],
  intro: 'It is late, and Leo is tired. Look! A hotel! But who lives in there?',
  story: [],
  scene: {
    title: 'A night in the monster hotel', bg: 'bg/hotel', cast: P.cast,
    actors: P.actors(prop('thing', 'wash/sock', 50, 20, 97), { ...prop('owl', 'owl/think', 50, 21, 62), z: 7 }, { ...prop('z', 'icon/zzz', 62, 10, 34), z: 8 }),
    beats: [
      ...P.owl('Ding, dong! Is anybody here?'),
      ...P.leoComes(),
      ...P.leo('Hello! Can I have a bed, please?'),
      ...P.says('Yes! Room number three! You sleep with me! I am Muffin!', 'cheer'),
      ...P.leo('A monster! Do you bite?', 'jump'),
      ...P.says('No, I don’t! Look! I have no teeth!'),
      ...P.leo('And do you eat socks?'),
      ...P.show('thing'),
      ...P.says('No, I don’t! I love socks! They are so warm!', 'wow'),
      ...P.ask('Now I ask you! Do you like monsters?', yesIDo),
      ...P.leo('One more question! Do you snore?'),
      ...P.says('Me? No, I don’t! Never! Good night!', 'cheer'),
      ...P.hide('thing'),
      { do: 'light', to: 'night' },
      ...P.show('z', 'top'),
      { do: 'sound', s: 'snore' },
      { do: 'wait', ms: 1500 },
      ...P.leo('Muffin! You snore!'),
      ...P.says('No, I don’t! It is not me! Listen!', 'wow'),
      { do: 'sound', s: 'snore' },
      { do: 'light', to: 'day' },
      ...P.show('owl', 'top'),
      ...P.owl('Oh! Sorry! It was me! I was so tired!'),
    ],
  },
  chant: [doYou('socks'), noIDont, doYou('milk'), yesIDo],
  cards,
  chat: [
    { q: 'Do you have a pet?', art: 'sticker/dog', hint: 'No, I don’t! But I have a teddy!', re: 'Sweet! He can sleep in my hotel!',
      ideas: ['sticker/teddy', 'sticker/dog Yes, I do! I have a dog!', 'sticker/fish Yes, I do! I have a fish!'] },
    { q: 'Do you snore at night?', art: 'leo-do/sleep', hint: 'No, I don’t! But Dad snores!', re: 'Ha ha ha! Like a big, big monster!',
      ideas: ['duo:people/dad-stand|icon/zzz', 'duo:leo-do/sleep|icon/zzz Yes, I do! A little bit!', 'duo:sticker/dog|icon/zzz No, I don’t! But my dog snores!'] },
    { q: 'And now you! Ask me something!', art: 'icon/ask', hint: 'Do you like ice cream?', re: 'What a good question! Yes, I do! Very much!',
      ideas: ['quest:food/icecream', 'quest:sticker/dog Do you like dogs?', 'quest:leo-do/dance Do you like to dance?'] },
  ],
  world: P.world('bg/hotel', ROOMY),
  flow: ['echo', 'hotel', 'build', 'talk', 'chat'],
  tip: 'Play "silly questions" in the car: "Do you eat shoes?" – "No, I don’t!" – "Do you like cake?" – "Yes, I do!" After three of yours he asks three. The questions may be as silly as he likes; a child who asks questions keeps every talk going.',
  sticker: 'monster/green',
};
