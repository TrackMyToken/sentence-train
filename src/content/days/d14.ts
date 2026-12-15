import { S, solo } from '../build';
import type { Card, Day } from '../types';
import { FOOD } from './d13';
import { THREE, host, prop } from './kit';

// Day 14 - Farmer Gus's farm: he likes carrots, she likes cheese.
const P = host('gus', 'goat');
const KIDS = [{ name: 'He', art: 'kids/sam-happy' }, { name: 'She', art: 'kids/zoe-happy' }];
const EAT = ['carrots', 'cheese', 'milk', 'bread', 'oranges', 'eggs', 'cake', 'cookies'];
const foods = Object.fromEntries(EAT.map((f) => [f, FOOD[f]]));
const art = (who: string, f: string) => `likes:${KIDS.find((k) => k.name === who)!.art}|${FOOD[f]}`;
const likes = (who: string, f: string, end: '.' | '!' = '.') => S(`${who}:who@${KIDS.find((k) => k.name === who)!.art} likes:doing@like;${FOOD[f]} ${f.replace(' ', '_')}:thing@${FOOD[f]}`, end);

const cards = KIDS.flatMap((k) => EAT.map((f): Card => ({
  id: `likes-${k.name.toLowerCase()}-${f}`, s: likes(k.name, f), scene: solo(art(k.name, f), 'meadow', 'bob'),
  ask: k.name === 'He' ? 'What does he like?' : 'What does she like?', group: k.name,
  thing: { name: `${k.name === 'He' ? 'boy' : 'girl'} with ${f}`, art: art(k.name, f), home: 'middle', value: f, pair: f, pronoun: k.name as 'He' | 'She', find: `${k.name} likes ${f}! Who is it?`, fix: `Silly Leo! ${k.name} likes ${f}.` },
})));

export const d14: Day = {
  id: 'd14', n: 14, unit: 2, title: 'He likes…',
  recipe: [{ t: 'He', r: 'who', pic: 'kids/sam-happy' }, { t: 'likes', r: 'doing', pic: 'like:food/carrot' }, { t: 'carrots', r: 'thing', pic: 'food/carrot' }],
  intro: 'We are going to a farm! What do our friends like to eat? Let’s find out!',
  story: [],
  scene: {
    title: 'Farmer Gus', bg: 'bg/farm', cast: P.cast,
    actors: P.actors(prop('boy', 'kids/sam-happy', 36, 22), prop('girl', 'kids/zoe-happy', 62, 22), prop('hat', 'sticker/hat', 50, 18)),
    beats: [
      ...P.owl('Leo and his friends visit a farm!'),
      ...P.leoComes(),
      ...P.says('Good morning! I am Farmer Gus! Are your friends hungry?'),
      ...P.show('boy', 'left'),
      ...P.show('girl', 'right'),
      ...P.says('What does he like?'),
      ...P.turn('boy', art('He', 'carrots')),
      ...P.leo(likes('He', 'carrots', '!')),
      ...P.says('Crunch, crunch! Good boy! And what does she like?'),
      ...P.turn('girl', art('She', 'cheese')),
      ...P.leo(likes('She', 'cheese', '!')),
      ...P.says('I have lots of cheese! And do you know what I like?', 'cheer'),
      ...P.leo('You like grass!', 'jump'),
      ...P.hide('boy'), ...P.hide('girl'),
      ...P.show('hat', 'top'),
      ...P.says('No! I like hats! Munch, munch, munch! Yummy hat!', 'wow'),
      ...P.owl('Oh, Gus! Don’t eat the hat!'),
      ...P.hide('hat'),
      ...P.show('boy'),
      ...P.ask('Ha ha! Now you! What does he like?', likes('He', 'carrots')),
      ...P.says('Well done! Let’s pack some lunch boxes!', 'cheer'),
    ],
  },
  chant: [likes('He', 'carrots'), likes('She', 'cheese'), likes('He', 'milk'), likes('She', 'cake')],
  cards,
  foods,
  kids: KIDS,
  world: P.world('bg/farm', THREE),
  flow: ['lunch', 'echo', 'find', 'judge', 'build', 'talk'],
  tip: 'Talk about the family: "What does Papa like? He likes tea." "What does Nani like? She likes mangoes." Listen for the little "s" in "likes". If he says "He like tea", just say it back correctly: "Yes! He likes tea."',
  sticker: 'people/gus-cheer',
};
