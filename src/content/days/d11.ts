import { S, solo } from '../build';
import type { Card, Day } from '../types';
import { THREE, host, prop } from './kit';

// Day 11 - Chef Pippo's kitchen: who is eating what?
const P = host('pippo', 'pig');
export const FOOD11: Record<string, string> = { apple: 'sticker/apple', banana: 'sticker/banana', cake: 'food/cake', pizza: 'food/pizza', 'ice cream': 'food/icecream', milk: 'food/milk' };
const KIDS = [{ name: 'boy', art: 'kids/sam-happy', file: 'sam' }, { name: 'girl', art: 'kids/zoe-happy', file: 'zoe' }];
const artOf = (who: string, f: string) => `eat/${KIDS.find((k) => k.name === who)!.file}-${f.replace(' ', '')}`;
const eats = (who: string, f: string, end: '.' | '!' = '.') => {
  const a = { apple: 'an:small ', banana: 'a:small ' }[f] ?? '';
  return S(`The_${who}:who@${KIDS.find((k) => k.name === who)!.art} is:doing ${f === 'milk' ? 'drinking:doing@eat/sam-milk' : 'eating:doing@leo-do/eat'} ${a}${f.replace(' ', '_')}:thing@${FOOD11[f]}`, end);
};
const plain = (who: string, f: string) => eats(who, f).words.map((w) => w.t).join(' ');

const cards = KIDS.flatMap((k) => Object.keys(FOOD11).map((f): Card => ({
  id: `eat-${k.name}-${f.replace(' ', '')}`, s: eats(k.name, f), scene: solo(artOf(k.name, f), 'room', 'bob'),
  ask: `What is the ${k.name} doing?`, group: k.name,
  thing: { name: `${k.name} with ${f}`, art: artOf(k.name, f), home: 'middle', value: f, pair: f, find: `Who is it? ${plain(k.name, f)}!`, fix: `Silly Leo! ${plain(k.name, f)}.` },
})));

export const d11: Day = {
  id: 'd11', n: 11, unit: 2, title: 'The boy is eating an apple',
  recipe: [{ t: 'The boy', r: 'who', pic: 'kids/sam-happy' }, { t: 'is eating', r: 'doing', pic: 'leo-do/eat' }, { t: 'an apple', r: 'thing', pic: 'sticker/apple' }],
  intro: 'Mmm, what smells so good? Today we help in the kitchen!',
  story: [],
  scene: {
    title: 'Chef Pippo’s kitchen', bg: 'bg/kitchen', cast: P.cast,
    actors: P.actors(prop('boy', 'kids/sam-sad', 38, 22), prop('girl', 'kids/zoe-happy', 62, 22), prop('cake', 'food/cake', 50, 20)),
    beats: [
      ...P.owl('Leo goes to a very busy kitchen!'),
      ...P.leoComes(),
      ...P.says('Hello, Leo! I am Chef Pippo! We have hungry children here!'),
      ...P.show('boy', 'left'),
      ...P.says('This boy is so hungry! Here is an apple!'),
      ...P.turn('boy', artOf('boy', 'apple')),
      ...P.leo(eats('boy', 'apple', '!')),
      ...P.show('girl', 'right'),
      ...P.says('And here is ice cream for the girl!'),
      ...P.turn('girl', artOf('girl', 'ice cream')),
      ...P.leo(eats('girl', 'ice cream', '!'), 'jump'),
      ...P.hide('girl'),
      ...P.says('Now, where is my cake? My big pink cake is gone!', 'wow'),
      ...P.turn('boy', artOf('boy', 'cake')),
      ...P.owl('Ha ha! Look at the boy!'),
      ...P.ask('What is the boy doing?', eats('boy', 'cake')),
      ...P.says('Ho ho ho! He likes my cake! Now you can be the cook!', 'cheer'),
    ],
  },
  chant: [eats('boy', 'apple'), eats('girl', 'banana'), eats('boy', 'pizza'), eats('girl', 'milk')],
  cards,
  foods: FOOD11,
  kids: KIDS.map(({ name, art }) => ({ name, art })),
  world: P.world('bg/kitchen', THREE),
  flow: ['echo', 'serve', 'judge', 'build', 'find', 'talk'],
  tip: 'Talk about the food at every meal: "What are you eating?" "I am eating a banana." Then look around the table: "What is Papa eating?" Play kitchen with toys: the teddy is drinking milk, the doll is eating cake.',
  sticker: 'people/pippo-cheer',
};
