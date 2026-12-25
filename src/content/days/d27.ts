import { S, an, solo } from '../build';
import type { Card, Day } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 27 - at night in the museum with Dina the dinosaur: this is near, that is far.
const P = host('dina', 'dino', 28);
const ART: Record<string, string> = { crown: 'sticker/crown', bone: 'museum/bone', egg: 'museum/egg', vase: 'museum/vase', helmet: 'museum/helmet', clock: 'train/clock', shell: 'museum/shell' };
const near = (n: string, end: '.' | '!' = '.') => S(`This:who@near;icon/dot is:doing ${an(n)}:small ${n}:thing@${ART[n]}`, end);
const far = (n: string, end: '.' | '!' = '.') => S(`That:who@far;icon/dot is:doing ${an(n)}:small ${n}:thing@${ART[n]}`, end);

const cards = Object.keys(ART).flatMap((n): Card[] => [
  { id: `near-${n}`, s: near(n), scene: solo(`near:${ART[n]}`, 'room', 'bob', 50), ask: 'Look, it is here! What does Leo say?', group: 'far', thing: { name: `this ${n}`, art: `near:${ART[n]}`, home: 'middle', value: `near ${n}`, pair: n, find: `This is ${an(n)} ${n}! Tap it!`, fix: `Silly Leo! It is here! This is ${an(n)} ${n}!` } },
  { id: `far-${n}`, s: far(n), scene: solo(`far:${ART[n]}`, 'room', 'bob', 50), ask: 'Look, it is over there! What does Leo say?', group: 'far', thing: { name: `that ${n}`, art: `far:${ART[n]}`, home: 'middle', value: `far ${n}`, pair: n, find: `That is ${an(n)} ${n}! Tap it!`, fix: `Silly Leo! It is far away! That is ${an(n)} ${n}!` } },
]);

export const d27: Day = {
  id: 'd27', n: 27, unit: 4, title: 'This and that',
  recipe: [{ t: 'This is', r: 'who', pic: 'near:icon/dot' }, { t: 'That is', r: 'who', pic: 'far:icon/dot' }, { t: 'a crown', r: 'thing', pic: 'sticker/crown' }],
  intro: 'Shh! It is night. The museum is dark. But somebody is awake!',
  story: [],
  scene: {
    title: 'The dinosaur who can talk', bg: 'bg/museum', cast: P.cast,
    actors: P.actors(prop('thing', 'near:museum/bone', 48, 24, 97)),
    beats: [
      ...P.owl('Leo is in the museum at night. Tick, tock! Nobody is here. Or are they?'),
      ...P.leoComes(),
      ...P.show('thing'),
      ...P.turn('thing', 'museum/bone'),
      ...P.leo(near('bone', '!')),
      ...P.leo('And that is a big, old dinosaur! Is it real?'),
      ...P.says('Boo!', 'cheer'),
      ...P.leo('Aaah! It can talk!', 'jump'),
      ...P.says('Ha ha ha! I am Dina! In the day I sleep. At night I walk! Come, I show you my things!'),
      ...P.turn('thing', 'museum/egg'),
      ...P.says(near('egg', '!')),
      ...P.turn('thing', 'far:sticker/crown'),
      ...P.ask('And look, over there! What is that?', far('crown')),
      ...P.turn('thing', 'sticker/banana'),
      ...P.says('And this is a very, very old banana! One hundred years old!'),
      ...P.leo('Yuck! Why is it here?', 'wave'),
      ...P.says('It is my breakfast! Crunch! Mmm! Lovely!', 'cheer'),
      ...P.hide('thing'),
      ...P.leo('Ha ha! Dina! You ate the museum!', 'jump'),
      ...P.says('Oops! Don’t tell anybody! Now you show me the things!', 'wow'),
    ],
  },
  chant: [near('crown'), far('crown'), near('egg'), far('egg')],
  cards,
  chat: [
    { q: 'I am a dinosaur! What do you want to ask me?', art: 'museum/bone', hint: 'Do you eat bananas?', re: 'Good question! Yes! Old ones!',
      ideas: ['quest:sticker/banana', 'quest:food/egg Do you like eggs?', 'quest:museum/bone Do you have bones?'] },
    { q: 'Look around! What is near you?', art: 'near:sticker/cookie', hint: 'This is my chair! This is my cup!', re: 'I see! You have nice things!',
      ideas: ['near:home/chair', 'near:sticker/teddy This is my teddy!', 'near:home/table This is a table!'] },
    { q: 'Now look far away! What is over there?', art: 'far:sticker/tree', hint: 'That is a tree! That is a bird!', re: 'Oh yes! Your eyes are very good!',
      ideas: ['far:sticker/tree', 'far:home/bed That is my bed!', 'far:sticker/car That is a car!'] },
  ],
  world: P.world('bg/museum', ROOMY),
  flow: ['museum', 'echo', 'find', 'judge', 'build', 'talk', 'chat'],
  tip: 'Make a museum on the sofa: five toys near, five far away. He is the guide with a stick: "This is my car. That is my bear." You are the visitor and ask silly questions: "Is that a cow?" Being the guide makes him speak in whole sentences, one after the other.',
  sticker: 'people/dina-cheer',
};
