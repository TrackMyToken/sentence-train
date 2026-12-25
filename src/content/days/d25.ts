import { S, an, solo } from '../build';
import type { Card, Day } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 25 - Miss Toto the turtle's magic school: I have a pencil!
const P = host('toto', 'turtle');
const ART: Record<string, string> = {
  pencil: 'school/pencil', bag: 'school/bag', book: 'sticker/book', ruler: 'school/ruler', crayon: 'school/crayon', bottle: 'school/bottle', brush: 'school/brush',
  bell: 'school/bell', clock: 'train/clock', eraser: 'school/eraser', kite: 'sticker/kite', drum: 'sticker/drum',
};
const art = (n: string) => `have:people/leo-stand|${ART[n]}`;
const have = (n: string, end: '.' | '!' = '.') => S(`I:who@icon/me have:doing@have;people/leo-stand|school/bag ${an(n)}:small ${n}:thing@${ART[n]}`, end);

const cards = Object.keys(ART).map((n): Card => ({
  id: `have-${n}`, s: have(n), scene: solo(art(n), 'room', 'bob', 50), ask: 'What does Leo say?', group: 'have',
  thing: { name: n, art: art(n), home: 'middle', value: n, find: `I have ${an(n)} ${n}! Tap it!`, fix: `Silly Leo! You have ${an(n)} ${n}!` },
}));

export const d25: Day = {
  id: 'd25', n: 25, unit: 4, title: 'I have a…',
  recipe: [{ t: 'I', r: 'who', pic: 'icon/me' }, { t: 'have', r: 'doing', pic: 'have:people/leo-stand|school/bag' }, { t: 'a pencil', r: 'thing', pic: 'school/pencil' }],
  intro: 'Ding, dong! School time! But this teacher can do magic!',
  story: [],
  scene: {
    title: 'Miss Toto’s magic', bg: 'bg/classroom', cast: P.cast,
    actors: P.actors(prop('thing', 'school/bag', 48, 23, 97)),
    beats: [
      ...P.owl('Leo has a new teacher today. She is very, very slow!'),
      ...P.leoComes(),
      ...P.says('Good, morning, Leo! I am, Miss, Toto!'),
      ...P.show('thing'),
      ...P.says('What is in your bag today?'),
      ...P.turn('thing', 'school/pencil'),
      ...P.leo(have('pencil', '!')),
      ...P.turn('thing', 'sticker/book'),
      ...P.ask('Very good! And now? What do you have?', have('book')),
      ...P.says('Look! Now I do magic! Abra, ca, dabra!'),
      ...P.hide('thing'),
      ...P.leo('My book! It is gone!', 'wave'),
      ...P.owl('Hmm! Miss Toto’s shell looks very big today!'),
      ...P.leo('Miss Toto! You have my book! It is in your shell!', 'jump'),
      ...P.says('Oops! And my lunch! And your shoe! I have everything in here!', 'wow'),
      ...P.leo('Ha ha! It is a turtle bag!', 'jump'),
      ...P.says('Clever boy! Let’s play the magic game!', 'cheer'),
    ],
  },
  chant: [have('pencil'), have('book'), have('bag'), have('kite')],
  cards,
  chat: [
    { q: 'What do you have in your school bag?', art: 'school/bag', hint: 'I have a book and a bottle!', re: 'Very good! You are ready for school!',
      ideas: ['duo:sticker/book|school/bottle', 'duo:school/pencil|school/eraser I have a pencil and an eraser!', 'prop/lunch-green I have my lunch box!'] },
    { q: 'What do you like to do at school?', art: 'leo-do/read', hint: 'I like to draw and play!', re: 'I like that too! But I draw very slowly!',
      ideas: ['duo:leo-do/draw|leo-do/play', 'leo-do/sing I like to sing!', 'leo-do/read I like to read books!'] },
    { q: 'Who is your friend?', art: 'duo:kids/sam-happy|kids/zoe-happy', hint: 'My friend is Sam. We play together!', re: 'A good friend is the best thing in the world!',
      ideas: ['kids/sam-happy', 'kids/zoe-happy My friend is Zoe. She is funny!', 'sticker/dog My friend is my dog!'] },
  ],
  world: P.world('bg/classroom', ROOMY),
  flow: ['echo', 'missing', 'find', 'judge', 'build', 'talk', 'chat'],
  tip: 'Put four things on the table, cover them, take one away: "What is missing?" When he guesses, open your hand and say "I have the spoon!" Then swap. While packing his school bag, let him name each thing: "I have a book. I have a bottle."',
  sticker: 'school/bell',
};
