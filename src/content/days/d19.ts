import { solo } from '../build';
import { itIs, pos, whereIs, type Prep } from '../places';
import type { Card, Day } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 19 - Detective Hopper at the castle: the child learns to ask. Where is the crown?
const P = host('hopper', 'frog');
const LOST: Record<string, string> = { crown: 'sticker/crown', key: 'home/key', shoe: 'home/shoe', teddy: 'sticker/teddy', book: 'sticker/book', hat: 'sticker/hat', cake: 'food/cake', ball: 'sticker/ball' };
const ROOM: { art: string; preps: Prep[]; things: string[] }[] = [
  { art: 'home/table', preps: ['on', 'under'], things: ['cake', 'cake'] },
  { art: 'home/bed', preps: ['on', 'under'], things: ['shoe', 'shoe'] },
  { art: 'home/throne', preps: ['on', 'behind'], things: ['hat', 'hat'] },
  { art: 'home/box', preps: ['in', 'behind'], things: ['key', 'key'] },
];
const ask = (n: string) => whereIs(n, LOST[n]);

const asking = Object.keys(LOST).map((n): Card => ({
  id: `where-${n}`, s: ask(n), scene: solo(`lost:${LOST[n]}`, 'room', 'bob'), ask: `Oh no! The ${n} is gone! What do you ask?`, group: 'ask',
  thing: { name: `lost ${n}`, art: `lost:${LOST[n]}`, home: 'middle', value: n, find: `The ${n} is lost! Tap it!`, fix: `Silly Leo! We lost the ${n}! Where is the ${n}?` },
}));
export const answers = ROOM.flatMap((r) => r.preps.map((p, i): Card => {
  const n = r.things[i], place = r.art.split('/')[1], art = pos(p, LOST[n], r.art);
  return {
    id: `it-${p}-${place}`, s: itIs(p, r.art), scene: solo(art, 'room', 'bob', 52), ask: `Where is the ${n}?`, group: 'it',
    thing: { name: `${n} ${p} the ${place}`, art, home: 'middle', value: `${p}${place}`, pair: place, find: `Where is the ${n}? It is ${p} the ${place}! Tap it!`, fix: `Silly Leo! It is ${p} the ${place}!` },
  };
}));

export const d19: Day = {
  id: 'd19', n: 19, unit: 3, title: 'Where is the crown?',
  recipe: [{ t: 'Where', r: 'ask', pic: 'owl/think' }, { t: 'is', r: 'doing' }, { t: 'the crown?', r: 'who', pic: 'lost:sticker/crown' }],
  intro: 'A castle! And a detective! Something is lost. Let’s ask where it is!',
  story: [],
  scene: {
    title: 'The lost crown', bg: 'bg/castle', cast: P.cast,
    actors: P.actors(prop('lost', 'lost:sticker/crown', 48, 24), prop('throne', 'home/throne', 48, 27, 98), prop('box', 'home/box', 48, 27, 98), prop('crown', 'sticker/crown', 89, 14, 64)),
    beats: [
      ...P.owl('Leo is in a castle! But the king is sad. His crown is lost!'),
      ...P.leoComes(),
      ...P.says('Ribbit! Detective Hopper is here! I can find anything!'),
      ...P.show('lost', 'top'),
      ...P.leo(ask('crown')),
      ...P.says('Good question, Leo! Let’s look!'),
      ...P.hide('lost'),
      ...P.show('throne'),
      ...P.says('Is it on the throne? No! Is it behind the throne?'),
      ...P.turn('throne', pos('behind', LOST.hat, 'home/throne')),
      ...P.leo('No! That is only a hat!', 'wave'),
      ...P.hide('throne'),
      ...P.show('box', 'left'),
      ...P.turn('box', pos('in', LOST.key, 'home/box')),
      ...P.says('A box! I can see a key! But no crown! Hmm!'),
      ...P.hide('box'),
      ...P.ask('Help me, please! Ask everybody!', ask('crown')),
      ...P.show('crown'),
      ...P.leo('Detective Hopper! It is on your head!', 'jump'),
      ...P.says('On my head? Oh! Oops! So that is why my hat is so heavy!', 'wow'),
      ...P.owl('Ha ha ha! What a funny detective!'),
      ...P.says('Case closed! Now you are the detective!', 'cheer'),
    ],
  },
  chant: [ask('crown'), itIs('on', 'home/throne'), ask('key'), itIs('in', 'home/box')],
  cards: [...asking, ...answers],
  lost: Object.keys(LOST).map((n) => ({ name: n, art: LOST[n], q: ask(n), card: `where-${n}` })),
  room: ROOM.map(({ art, preps }) => ({ art, preps })),
  world: P.world('bg/castle', ROOMY),
  flow: ['echo', 'detect', 'find', 'build', 'judge', 'talk'],
  tip: 'Today he learns to ask, not only to answer. Hide his shoe or spoon and wait until he asks "Where is my shoe?" Then answer with a clue: "It is under the table!" Swap, so he hides and you ask. Don’t give the thing for pointing: wait for the question.',
  sticker: 'prop/glass',
};
