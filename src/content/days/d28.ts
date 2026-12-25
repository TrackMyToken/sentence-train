import { S } from '../build';
import type { Card, Day } from '../types';
import { d25 } from './d25';
import { d26 } from './d26';
import { d27 } from './d27';
import { ROOMY, host, prop } from './kit';

// Day 28 - review of Days 25-27 in the snow with Pingo the penguin.
const P = host('pingo', 'penguin', 24);
const A = d25.cards, B = d26.cards, C = d27.cards;
const by = (l: Card[], id: string) => l.find((c) => c.id === id)!;
const myHat = S('This:small is:doing my:who@icon/me hat:thing@sticker/hat');

export const d28: Day = {
  id: 'd28', n: 28, unit: 4, title: 'A hat in the snow',
  recipe: [{ t: 'I have', r: 'doing', pic: 'have:people/leo-stand|school/bag' }, { t: 'my / your', r: 'who', pic: 'icon/me' }, { t: 'this / that', r: 'who', pic: 'near:icon/dot' }],
  intro: 'Brr! Everything is white! It is snowing! Put on your hat!',
  story: [],
  scene: {
    title: 'Pingo’s cold head', bg: 'bg/snow', cast: P.cast,
    actors: P.actors(prop('snowman', 'prop/snowman', 48, 26, 98), { ...prop('hat', 'sticker/hat', 48, 15, 55), z: 7 }),
    beats: [
      ...P.owl('Whoosh! Snow, snow, snow! Somebody is dancing on the ice!'),
      ...P.leoComes(),
      ...P.says('Wheee! Hello! I am Pingo! I can dance! But my head is so cold!'),
      ...P.show('hat'),
      ...P.leo('I have a hat!'),
      ...P.leo('Now it is your hat, Pingo!', 'wave'),
      ...P.says('My hat? Really? Thank you! I am so warm! Wheee!', 'cheer'),
      ...P.owl('Whoosh! Here comes the wind!'),
      ...P.hide('hat'),
      ...P.says('Oh no! My hat! It can fly!', 'wow'),
      ...P.show('snowman', 'left'),
      ...P.show('hat', 'top'),
      ...P.leo('Look, Pingo! That is your hat! Over there!', 'jump'),
      ...P.says('Mister Snowman! This is my hat! Give it back, please!'),
      ...P.owl('The snowman says nothing.'),
      ...P.ask('Leo! Are you sure? Whose hat is it?', S('This:small is:doing your:who@people/pingo-stand hat:thing@sticker/hat')),
      ...P.leo('I think he is cold too, Pingo!'),
      ...P.says('Oh! Poor snowman! Okay! You can have it! Let’s make him a friend!', 'cheer'),
    ],
  },
  chant: [by(A, 'have-pencil').s, myHat, by(C, 'near-crown').s, by(C, 'far-crown').s],
  cards: [...['pencil', 'bag', 'kite', 'drum', 'bell', 'clock'].map((n) => by(A, `have-${n}`)), ...B.slice(0, 6), ...C.slice(0, 6)],
  review: [A, B, C],
  chat: [
    { q: 'What do you wear when it is cold?', art: 'sticker/hat', hint: 'I wear my hat and my big coat!', re: 'Good! Then you are warm like me!',
      ideas: ['leo-do/cocoa', 'leo-too/sweater-right I wear my red sweater!', 'wash/sock I wear my warm socks!'] },
    { q: 'We made a snowman! What is his name?', art: 'prop/snowman', hint: 'His name is Mister Cold!', re: 'Ha ha! What a super name!',
      ideas: ['prop/snowman', 'duo:prop/snowman|food/carrot His name is Carrot Nose!', 'duo:prop/snowman|sticker/hat His name is Mister Hat!'] },
    { q: 'What do you like: hot days or cold days? Why?', art: 'bg/beach', hint: 'I like hot days! I can swim!', re: 'Oh! Hot days are not for penguins! I melt!',
      ideas: ['leo-do/swim', 'leo-do/snowman I like cold days! I can make a snowman!', 'leo-do/icecream I like hot days! I can eat ice cream!'] },
  ],
  world: P.world('bg/snow', ROOMY),
  flow: ['snow', 'echo', 'judge', 'build', 'talk', 'chat'],
  tip: 'Today is a review, so let him be the boss. He gives you orders with what he knows: "Give me my cup. That is your chair!" Follow the words exactly, even when they are wrong or silly. When his words really move a grown-up, he wants to say more.',
  sticker: 'prop/snowman',
};
