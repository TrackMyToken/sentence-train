import { S, solo } from '../build';
import type { Card, Day } from '../types';
import { THREE, host, prop } from './kit';

// Day 13 - Lolly the bunny's food street: I like pizza! I don't like soup!
const P = host('lolly', 'bunny');
export const FOOD: Record<string, string> = {
  pizza: 'food/pizza', cake: 'food/cake', 'ice cream': 'food/icecream', cookies: 'food/cookies', carrots: 'food/carrot', broccoli: 'food/broccoli',
  soup: 'food/soup', milk: 'food/milk', eggs: 'food/egg', cheese: 'food/cheese', bread: 'food/bread', oranges: 'food/orange',
};
const f_ = (f: string) => `${f.replace(' ', '_')}:thing@${FOOD[f]}`;
const like = (f: string, end: '.' | '!' = '.') => S(`I:who@icon/me like:doing@like;${FOOD[f]} ${f_(f)}`, end);
const dont = (f: string, end: '.' | '!' = '.') => S(`I:who@icon/me don’t:ask like:doing@yuck;${FOOD[f]} ${f_(f)}`, end);
const IN_CARDS = ['pizza', 'cake', 'ice cream', 'broccoli', 'soup', 'milk', 'eggs', 'cheese'];

const cards = IN_CARDS.flatMap((f): Card[] => [
  { id: `like-${f.replace(' ', '')}`, s: like(f), scene: solo(`like:${FOOD[f]}`, 'room', 'bob'), ask: 'Yummy! What does Leo say?', group: 'like',
    thing: { name: `yummy ${f}`, art: `like:${FOOD[f]}`, home: 'middle', value: f, pair: f, find: `I like ${f}! Tap it!`, fix: `Silly Leo! You like ${f}!` } },
  { id: `dont-${f.replace(' ', '')}`, s: dont(f), scene: solo(`yuck:${FOOD[f]}`, 'room', 'bob'), ask: 'Yuck! What does Leo say?', group: 'dont',
    thing: { name: `yucky ${f}`, art: `yuck:${FOOD[f]}`, home: 'middle', value: f, pair: f, find: `I don’t like ${f}! Tap it!`, fix: `Silly Leo! You don’t like ${f}!` } },
]);

export const d13: Day = {
  id: 'd13', n: 13, unit: 2, title: 'I like… / I don’t like…',
  recipe: [{ t: 'I', r: 'who', pic: 'icon/me' }, { t: 'like', r: 'doing', pic: 'like:food/pizza' }, { t: 'I don’t like', r: 'ask', pic: 'yuck:food/soup' }],
  intro: 'So much food today! Is it yummy? Is it yucky? You can tell me!',
  story: [],
  scene: {
    title: 'Lolly’s food street', bg: 'bg/street', cast: P.cast,
    actors: P.actors(prop('ice', 'food/icecream', 50, 24), prop('soup', 'food/soup', 50, 24), prop('mix', 'trio:food/pizza|food/broccoli|food/icecream', 50, 28)),
    beats: [
      ...P.owl('Leo is hungry. Here is a little shop!'),
      ...P.leoComes(),
      ...P.says('Hi, hi, hi! I am Lolly! I have lots of yummy food!'),
      ...P.show('ice', 'top'),
      ...P.says('Ice cream! Do you like it?'),
      ...P.turn('ice', 'like:food/icecream'),
      ...P.leo(like('ice cream', '!'), 'jump'),
      ...P.hide('ice'),
      ...P.show('soup', 'top'),
      ...P.says('And here is hot soup! Do you like it?'),
      ...P.turn('soup', 'yuck:food/soup'),
      ...P.leo(dont('soup', '!')),
      ...P.says('No soup for Leo! Ha ha! That is okay!', 'cheer'),
      ...P.hide('soup'),
      ...P.show('mix'),
      ...P.says('Look! My new ice cream! It has pizza and broccoli in it!'),
      ...P.leo('Pizza and broccoli ice cream? Yuck!', 'wave'),
      ...P.says('Oh! Nobody likes it! Only me! Yum, yum!', 'wow'),
      ...P.hide('mix'),
      ...P.ask('Now you! Say it like Leo! Do you like ice cream?', like('ice cream')),
      ...P.says('Great! Now tell me what you like!', 'cheer'),
    ],
  },
  chant: [like('pizza'), dont('soup'), like('cake'), dont('eggs')],
  cards,
  taste: Object.keys(FOOD).map((f) => ({ art: FOOD[f], ask: `Do you like ${f}?`, like: like(f), dont: dont(f) })),
  world: P.world('bg/street', THREE),
  flow: ['echo', 'taste', 'find', 'build', 'judge', 'talk'],
  tip: 'At meals, let him choose and say why: "I like mangoes." "I don’t like onions." Give your own answer too, and make it funny: "I like socks! No, I don’t like socks!" If he only says "No soup", smile and say the whole sentence for him to copy.',
  sticker: 'food/icecream',
};
