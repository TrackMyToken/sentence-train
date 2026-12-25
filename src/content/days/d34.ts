import type { Day } from '../types';
import { past } from '../verbs';
import { d32 } from './d32';
import { d33, saw, went } from './d33';
import { ROOMY, host, prop } from './kit';

// Day 34 - review of Days 32-33: Leo reads the news with Olive the ostrich.
const P = host('olive', 'ostrich', 27);
const A = d32.cards.filter((c) => c.id.startsWith('past-')), B = d33.cards;
const pairs = d32.cards.filter((c) => ['dance', 'cook', 'paint'].includes(c.thing!.pair!));

export const d34: Day = {
  id: 'd34', n: 34, unit: 5, title: 'Leo is on TV',
  recipe: [{ t: 'Yesterday,', r: 'where', pic: 'icon/yesterday' }, { t: 'I cooked', r: 'doing', pic: 'was:leo-do/cook' }, { t: 'I went', r: 'doing', pic: 'icon/walk' }, { t: 'I saw', r: 'doing', pic: 'icon/eyes' }],
  intro: 'Quick, quick, quick! The TV is waiting for you!',
  story: [],
  scene: {
    title: 'The frog king wants his crown', bg: 'bg/studio', cast: P.cast,
    actors: P.actors(prop('pic', 'was:leo-do/cook', 48, 25, 97)),
    beats: [
      ...P.owl('Big lights! Big cameras! Today Leo is on TV!'),
      ...P.leoComes(),
      ...P.says('There you are! I am Olive! Quick! We start in three, two, one! Smile!'),
      ...P.leo('Er! Um! Hello, everybody!', 'wave'),
      ...P.says('This is the news! Leo! What did you do yesterday?'),
      ...P.show('pic'),
      ...P.leo(past('cook')),
      ...P.says('Big news! Leo cooked soup! And it was blue!', 'cheer'),
      ...P.turn('pic', 'went:bg/castle|people/leo-wave'),
      ...P.ask('And then? Where did you go?', went('castle')),
      ...P.turn('pic', 'saw:sticker/frog'),
      ...P.leo(saw('frog')),
      ...P.leo('He was the king! And I wore his crown!', 'jump'),
      ...P.owl('Ring, ring! Ring, ring! The telephone!'),
      ...P.says('Hello? Yes? Oh! It is the frog king! He wants his crown back!', 'wow'),
      ...P.leo('Oops! It is on my cat!'),
      ...P.says('And now the weather! Tomorrow, it will rain bananas!', 'cheer'),
      ...P.leo('Ha ha! I will bring a big bag!', 'jump'),
      ...P.says('Now you are the news reader! Sit down, please! Three, two, one!'),
    ],
  },
  chant: [past('dance'), past('cook'), went('beach'), saw('lion')],
  cards: [...A, ...B.slice(0, 5)].map((c) => ({ ...c, group: 'news', thing: { ...c.thing!, pair: undefined } })),
  review: [pairs, B],
  chat: [
    { q: 'This is the news! What is your name, and how old are you?', art: 'icon/me', hint: 'My name is Leo! I am four years old!', re: 'Thank you! What a big star!',
      ideas: ['duo:people/leo-stand|num:4', 'duo:kids/sam-happy|num:5 My name is Sam! I am five years old!', 'duo:kids/zoe-happy|num:3 My name is Zoe! I am three years old!'] },
    { q: 'What did you do in the morning?', art: 'food/milk', hint: 'I washed my face and drank milk!', re: 'Good news! Very good news!',
      ideas: ['duo:leo-do/wash|food/milk', 'leo-do/brush I brushed my teeth!', 'leo-do/breakfast I ate my breakfast!'] },
    { q: 'Tell the people something funny! What happened?', art: 'face/silly', hint: 'My papa fell off the chair!', re: 'Ha ha ha! That is the best news today!',
      ideas: ['duo:people/dad-laugh|home/chair', 'duo:sticker/cat|food/cake The cat ate the cake!', 'leo-do/puddle I jumped into a puddle, and I was wet!'] },
  ],
  world: P.world('bg/studio', ROOMY),
  flow: ['echo', 'pop', 'judge', 'build', 'news', 'chat'],
  tip: 'Make a TV from a cardboard box with a hole. He puts his head in and tells the evening news: what everybody did today. Film it for Grandma. Children who are shy in a talk often speak much longer when they play a role.',
  sticker: 'people/olive-cheer',
};
