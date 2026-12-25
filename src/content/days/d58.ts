import { solo } from '../build';
import { DOS, youDo } from '../explain';
import type { Card, Day } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 58 - Wilma the witch explains her magic soup: First, you take an egg. Then you mix it!
const P = host('wilma', 'witch', 28);
const cards = Object.values(DOS).map((d): Card => ({
  id: `make-${d.name}`, s: youDo(d), scene: solo(d.art, 'room', 'bob', 50), ask: 'I forgot it! What do you do now?', group: 'make',
  thing: { name: d.name, art: d.art, home: 'middle', value: d.name },
}));

export const d58: Day = {
  id: 'd58', n: 58, unit: 10, title: 'How do you make it?',
  recipe: [{ t: 'First,', r: 'where', pic: 'icon/first' }, { t: 'you', r: 'who', pic: 'icon/you' }, { t: 'take', r: 'doing', pic: 'leo-do/egg' }, { t: 'an egg', r: 'thing', pic: 'food/egg' }],
  intro: 'Bubble, bubble, bubble! What is that smell? Somebody is cooking!',
  story: [],
  scene: {
    title: 'One egg too many', bg: 'bg/witchkitchen', cast: P.cast,
    actors: P.actors({ ...prop('pot', 'prop/pot', 50, 30, 98), hidden: false }, { ...prop('egg', 'food/egg', 46, 12, 52), z: 7 }, { ...prop('egg2', 'food/egg', 55, 12, 52), z: 7 }),
    beats: [
      ...P.leoComes(),
      ...P.says('Hee, hee, hee! I am Wilma! Do you want to fly? I have a magic soup!', 'cheer'),
      ...P.leo('Oh yes! How do you make it?', 'jump'),
      ...P.says('It is easy! First, you take an egg!'),
      ...P.show('egg', 'top'),
      ...P.leo('One egg? I take two! Two is better!'),
      ...P.show('egg2', 'top'),
      { do: 'go', who: 'egg', y: 78, size: 6, secs: 0.5, together: true },
      { do: 'go', who: 'egg2', y: 78, size: 6, secs: 0.5 },
      ...P.hide('egg'),
      ...P.hide('egg2'),
      ...P.ask('And then? Oh dear! I forgot it! What do you do with the eggs?', youDo(DOS.mix, 1, '!')),
      ...P.says('Yes! Round and round! And last, you say: Abracadabra!', 'cheer'),
      { do: 'sound', s: 'whoosh' },
      ...P.turn('leo', 'leo-as/frog'),
      ...P.me('Ribbit! Ribbit! Hey! I am not flying! I am a frog!'),
      ...P.says('Oops! Two eggs! That makes a frog soup!', 'wow'),
      ...P.me('Ribbit! Help! And what do I do now?'),
      ...P.says('It is easy! You say the magic word: Please!'),
      ...P.me('Please! Ribbit! Please!'),
      { do: 'sound', s: 'yay' },
      ...P.turn('leo', 'people/leo-stand'),
      ...P.turn('pot', 'food/pudding'),
      ...P.leo('Phew! And what is this? Mmm! Chocolate pudding!', 'jump'),
      ...P.owl('Nobody is flying today! But chocolate pudding is magic, too!'),
    ],
  },
  chant: [youDo(DOS.egg, 0, '!'), youDo(DOS.milk, 1, '!'), youDo(DOS.mix, 1, '!'), youDo(DOS.wait, 2, '!')],
  cards,
  chat: [
    { q: 'Hee, hee! I can only cook soup! What can you make?', art: 'leo-do/cook', hint: 'I can make a sandwich!', re: 'Oh! With frogs? No? Okay!',
      ideas: ['leo-do/butter', 'leo-do/play I can make a big tower!', 'leo-do/snowman I can make a snowman!'] },
    { q: 'And how do you make it? Tell me! First?', art: 'leo-do/butter', hint: 'First, you take the bread. Then, you take the cheese!', re: 'And last, you eat it? That is magic!',
      ideas: ['duo:food/bread|food/cheese', 'sticker/blocks First, you take a big block. Then, you take a small block!', 'duo:prop/snowball|prop/snowman First, you make a big snowball. Then, you make a small one!'] },
    { q: 'I have green teeth! How do you brush your teeth?', art: 'leo-do/brush', hint: 'You take the brush, and you go up and down!', re: 'Oh! I must try that! Thank you!',
      ideas: ['leo-do/brush', 'duo:cure/toothbrush|icon/clock You brush them slowly, for two minutes!', 'duo:icon/morning|icon/night You brush them every morning and every night!'] },
  ],
  world: P.world('bg/witchkitchen', ROOMY),
  flow: ['pot', 'echo', 'build', 'talk', 'chat'],
  tip: 'He is the cook, and you are only the hands: make his sandwich, but do exactly what he says and nothing more. "Take the bread!" You take the whole loaf. "Put the butter on it!" You put the box on it. Funny mistakes are the best reason to explain it well.',
  sticker: 'food/pudding',
};
