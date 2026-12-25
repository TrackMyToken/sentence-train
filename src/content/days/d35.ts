import { solo } from '../build';
import type { Card, Day } from '../types';
import { VERBS, will, youWill } from '../verbs';
import { ROOMY, host, prop } from './kit';

// Day 35 - Luna the cat looks into tomorrow: Tomorrow, I will swim.
const P = host('luna', 'cat', 26);
const DO = ['swim', 'fly', 'ride', 'read', 'cook', 'sing', 'climb', 'dance', 'paint', 'sleep'];

const cards = DO.map((v): Card => ({
  id: `will-${v}`, s: will(v), scene: solo(`will:${VERBS[v].art}`, 'night', 'bob', 46), ask: 'Look in the ball! What will you do tomorrow?', group: 'will',
  thing: { name: v, art: `will:${VERBS[v].art}`, home: 'middle', value: v, find: youWill(v), fix: `Silly Leo! ${youWill(v)}` },
}));

export const d35: Day = {
  id: 'd35', n: 35, unit: 5, title: 'Tomorrow, I will…',
  recipe: [{ t: 'Tomorrow,', r: 'where', pic: 'icon/tomorrow' }, { t: 'I will', r: 'doing', pic: 'icon/me' }, { t: 'swim', r: 'doing', pic: 'will:leo-do/swim' }],
  intro: 'It is night. A tent full of stars. And two green eyes!',
  story: [],
  scene: {
    title: 'Luna can see tomorrow', bg: 'bg/nighttent', cast: P.cast,
    actors: P.actors(prop('ball', 'prop/crystal', 48, 23, 97)),
    beats: [
      ...P.owl('Shh! Leo is looking into a dark, blue tent.'),
      ...P.leoComes(),
      ...P.says('Meow! Come in! I am Luna! I can see tomorrow!'),
      ...P.show('ball'),
      ...P.leo('Really? What will I do tomorrow?'),
      ...P.says('Rub the ball! Rub, rub, rub! Oh! I see something!', 'cheer'),
      ...P.turn('ball', 'will:leo-do/swim'),
      ...P.leo(will('swim', '!'), 'jump'),
      ...P.turn('ball', 'will:leo-do/fly'),
      ...P.ask('Rub, rub, rub! And now? What will you do?', will('fly')),
      ...P.leo('Fly? But I can’t fly!', 'wave'),
      ...P.says('Hmm! Maybe in a plane! Or with a very big sneeze!', 'wow'),
      ...P.owl('A, a, achoo! Leo flies over the tent!'),
      ...P.leo('Ha ha! Wheee! And you, Luna? What will you do tomorrow?', 'jump'),
      ...P.turn('ball', 'will:act/cat-sleep'),
      ...P.says('Easy! I will sleep! And then I will eat. And then I will sleep again!'),
      ...P.leo('Ha ha! I can see that without a ball!'),
      ...P.says('Clever boy! Now you look into the magic balls!', 'cheer'),
    ],
  },
  chant: [will('swim'), will('fly'), will('sing'), will('sleep')],
  cards,
  chat: [
    { q: 'What will you do tomorrow?', art: 'icon/tomorrow', hint: 'Tomorrow, I will play in the park!', re: 'Meow! I will watch you from the tree!',
      ideas: ['bg/park', 'leo-do/bike Tomorrow, I will ride my bike!', 'leo-do/school Tomorrow, I will go to school!'] },
    { q: 'What will you be when you are big?', art: 'prop/medal', hint: 'I will be a doctor!', re: 'I see it in my ball! You will be great!',
      ideas: ['duo:people/leo-stand|cure/plaster', 'leo-do/astronaut I will be an astronaut!', 'leo-do/cook I will be a cook!'] },
    { q: 'What will you eat tomorrow morning?', art: 'food/bread', hint: 'I will eat bread and drink milk!', re: 'And I will have a fish, please!',
      ideas: ['duo:food/bread|food/milk', 'food/egg I will eat an egg!', 'sticker/banana I will eat a banana!'] },
  ],
  world: P.world('bg/nighttent', ROOMY),
  flow: ['crystal', 'echo', 'find', 'build', 'judge', 'talk', 'chat'],
  tip: 'At bedtime, make a plan together: "Tomorrow, I will wear my red shirt. I will…" In the morning, ask what he said and do one of the things. When his words about tomorrow come true, "will" gets a real meaning.',
  sticker: 'prop/crystal',
};
