import { S, solo } from '../build';
import type { Card, Day } from '../types';
import { d09 } from './d09';
import { THREE, host, prop } from './kit';

// Day 10 - the jungle disco with Polly the parrot DJ: one animal or many? They are dancing!
const P = host('polly', 'parrot');
const ACTS: [string, string][] = [['running', 'run'], ['jumping', 'jump'], ['sleeping', 'sleep'], ['eating', 'eat'], ['dancing', 'dance'], ['swimming', 'swim']];
const all = (a: string) => `trio:act/dog-${a}|act/cat-${a}|act/elephant-${a}`;
const same = (n: string, a: string) => `trio:act/${n}-${a}|act/${n}-${a}|act/${n}-${a}`;
const they = (v: string, a: string, end: '.' | '!' = '.') => S(`They:who@${all('jump')} are:doing ${v}:doing@leo-do/${a}`, end);
const plural = (n: string, v: string, a: string, end: '.' | '!' = '.') => S(`The:small ${n}s:who@trio:do/${n}|do/${n}|do/${n} are:doing ${v}:doing@leo-do/${a}`, end);

const theyCards = ACTS.map(([v, a]): Card => ({
  id: `they-${v}`, s: they(v, a), scene: solo(all(a), 'meadow', 'none'), ask: 'Look at the friends! What are they doing?', group: 'they',
  thing: { name: `${v} friends`, art: all(a), home: 'middle', value: v, find: `Who is ${v}?`, fix: `Silly Leo! They are ${v}.` },
}));
const manyCards = ACTS.map(([v, a], i): Card => {
  const n = ['dog', 'cat', 'elephant'][i % 3];
  return {
    id: `many-${n}s-${v}`, s: plural(n, v, a), scene: solo(same(n, a), 'meadow', 'none'), ask: `What are the ${n}s doing?`, group: 'many',
    thing: { name: `${v} ${n}s`, art: same(n, a), home: 'middle', value: v, find: `Who is ${v}?`, fix: `Silly Leo! The ${n}s are ${v}.` },
  };
});
/** the same animal alone, from Day 9 */
const alone = (c: Card) => { const v = c.thing!.value!; const n = c.id.split('-')[1]; return d09.cards.find((x) => x.id === `do-${c.group === 'many' ? n.slice(0, -1) : 'dog'}-${v}`)!; };

export const d10: Day = {
  id: 'd10', n: 10, unit: 2, title: 'They are dancing',
  recipe: [{ t: 'They', r: 'who', pic: all('jump') }, { t: 'are', r: 'doing' }, { t: 'dancing', r: 'doing', pic: all('dance') }],
  intro: 'Listen! Music in the jungle! Today we dance with lots of friends!',
  story: [],
  scene: {
    title: 'The jungle disco', bg: 'bg/disco', cast: P.cast,
    actors: P.actors(prop('cat', 'act/cat-dance', 50, 22), prop('dogs', same('dog', 'jump'), 50, 27), prop('friends', all('sleep'), 50, 30)),
    beats: [
      ...P.owl('Boom, boom, boom! What is that music?'),
      ...P.leoComes(),
      ...P.says('Hello, hello! I am DJ Polly! Welcome to the jungle disco!'),
      ...P.show('cat'),
      ...P.leo(S('The:small cat:who@do/cat is:doing dancing:doing@leo-do/dance', '!')),
      ...P.says('One cat! But I want lots of dancers! Louder music!'),
      ...P.hide('cat'),
      ...P.show('dogs', 'top'),
      ...P.leo(plural('dog', 'jumping', 'jump', '!'), 'jump'),
      ...P.says('Boing, boing, boing! Come on, everybody!', 'cheer'),
      ...P.hide('dogs'),
      ...P.show('friends'),
      ...P.says('Oh no! The music is too slow! Look at my friends!', 'wow'),
      ...P.ask('What are they doing?', they('sleeping', 'sleep')),
      ...P.leo('Wake up! Wake up! It is party time!', 'wave'),
      ...P.turn('friends', all('dance')),
      ...P.leo(they('dancing', 'dance', '!'), 'jump'),
      ...P.says('Hooray! What a party! Now let’s play with the lights!', 'cheer'),
    ],
  },
  chant: [theyCards[4].s, theyCards[1].s, manyCards[0].s, theyCards[2].s],
  cards: [...theyCards, ...manyCards],
  twins: [...theyCards, ...manyCards].map((c) => [alone(c), c] as [Card, Card]),
  world: P.world('bg/disco', THREE),
  flow: ['echo', 'spot', 'find', 'build', 'judge', 'talk'],
  tip: 'Line up some toys and make them all do the same thing: "What are they doing? They are jumping!" Then move just one: "The teddy is jumping." Swap between one and many, so he hears "is" and "are". A freeze dance is great too: "We are dancing!"',
  sticker: 'people/polly-cheer',
};
