import { S, solo } from '../build';
import type { Card, Day, Sentence, Stop } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 39 - Drago the little dragon burned the last page: tell me a story!
const P = host('drago', 'dragon', 26);
const HERO: [string, string][] = [['frog', 'sticker/frog'], ['robot', 'sticker/robot'], ['mouse', 'sticker/mouse'], ['bear', 'sticker/bear']];
const HOME: [string, string][] = [['in a castle', 'bg/castle'], ['in a forest', 'bg/forest'], ['on a farm', 'bg/farm'], ['on the moon', 'bg/space']];
const MET: [string, string][] = [['a lion', 'sticker/lion'], ['a dragon', 'people/drago-stand'], ['an elephant', 'sticker/elephant'], ['an alien', 'people/zib-stand']];
const END: [string, string, string][] = [['danced together', 'prop/speaker', 'duo:act/cat-dance|act/dog-dance'], ['ate a big cake', 'food/cake', 'food/cake'], ['flew away', 'prop/airballoon', 'prop/airballoon'], ['were best friends', 'icon/star', 'duo:sticker/frog|sticker/lion']];
const u = (s: string) => s.replace(/ /g, '_');
const once = (h: string, a: string, end: Sentence['end'] = '.') => S(`Once_upon_a_time,:where@sticker/book there_was:doing a_${h}:who@${a}`, end);
const lived = (h: string, a: string, end: Sentence['end'] = '.') => S(`It:who@sticker/frog lived:doing ${u(h)}:where@${a}`, end);
const met = (m: string, a: string, end: Sentence['end'] = '.') => S(`One_day,:where@icon/first it_saw:doing@icon/eyes ${u(m)}:thing@${a}`, end);
const did = (d: string, a: string, end: Sentence['end'] = '.') => S(`They:who@duo;sticker/frog|sticker/lion ${u(d)}:doing@${a.replace(':', ';')}`, end);

const card = (id: string, s: Sentence, art: string, name: string, ask: string): Card => ({
  id, s, scene: solo(art, 'meadow', 'bob', 48), ask, group: 'tale',
  thing: { name, art, home: 'middle', value: name, find: `${s.words.map((w) => w.t).join(' ')}! Tap it!`, fix: `Silly Leo! ${s.words.map((w) => w.t).join(' ')}!` },
});
const A = HERO.map(([h, a]) => card(`once-${h}`, once(h, a), a, h, 'How does the story start?'));
const B = HOME.map(([h, a]) => card(`lived-${h.split(' ').pop()}`, lived(h, a), `went:${a}|sticker/frog`, h, 'Where did the frog live?'));
const C = MET.map(([m, a]) => card(`met-${m.split(' ').pop()}`, met(m, a), `duo:sticker/frog|${a}`, m, 'What did the frog see one day?'));
const D = END.map(([d, , a]) => card(`they-${d.split(' ')[0]}-${d.split(' ').pop()}`, did(d, a), a, d, 'And what did they do?'));
/** the book draws the hero itself, so its pages use the bare pictures */
const page = (cs: Card[], arts: string[]): Stop[] => cs.map((c, i) => ({ name: arts[i], art: arts[i], s: c.s, card: c.id }));

export const d39: Day = {
  id: 'd39', n: 39, unit: 6, title: 'Tell me a story',
  recipe: [{ t: 'Once upon a time,', r: 'where', pic: 'sticker/book' }, { t: 'there was', r: 'doing', pic: 'owl/talk' }, { t: 'a frog', r: 'who', pic: 'sticker/frog' }],
  intro: 'Shh! We are in the library. Can you smell smoke?',
  story: [],
  scene: {
    title: 'The dragon who must not laugh', bg: 'bg/library', cast: P.cast,
    actors: P.actors(prop('pic', 'sticker/book', 48, 23, 97)),
    beats: [
      ...P.owl('So many books! And somebody is hiding behind them.'),
      ...P.leoComes(),
      ...P.says('Hello! I am Drago! I love books! But I have a little problem!'),
      ...P.leo('What is your problem, Drago?'),
      ...P.says('When I laugh, fire comes out! Ha ha! Puff! Oops!', 'wow'),
      ...P.show('pic'),
      ...P.owl('Oh no! The last page is black!'),
      ...P.leo('Don’t laugh, Drago! Read to me, please!', 'wave'),
      ...P.turn('pic', 'sticker/frog'),
      ...P.says(once('frog', 'sticker/frog')),
      ...P.turn('pic', 'went:bg/castle|sticker/frog'),
      ...P.ask('Look at the picture! Where did it live?', lived('in a castle', 'bg/castle')),
      ...P.says('And then? I don’t know! The page is gone!', 'wow'),
      ...P.turn('pic', 'duo:sticker/frog|sticker/elephant'),
      ...P.leo(met('an elephant', 'sticker/elephant')),
      ...P.leo('And the elephant sat on the castle! Crunch! Now it was a very flat castle!', 'jump'),
      ...P.says('A flat castle? Ha ha ha! Puff!', 'cheer'),
      ...P.owl('Puff! There goes another page!'),
      ...P.leo('Drago! We need a new book! Let’s make one!', 'jump'),
      ...P.says('Yes! You tell the story! I will not laugh! I promise!'),
    ],
  },
  chant: [A[0].s, B[0].s, C[0].s, D[0].s],
  cards: [...A, ...B, ...C, ...D],
  stops: [page(A, HERO.map((x) => x[1])), page(B, HOME.map((x) => x[1])), page(C, MET.map((x) => x[1])), page(D, END.map((x) => x[1]))],
  chat: [
    { q: 'What is your favourite story? Who is in it?', art: 'sticker/book', hint: 'I like the story of the lion and the mouse!', re: 'Oh, I love it! I will read it tonight!',
      ideas: ['duo:sticker/lion|sticker/mouse', 'duo:sticker/frog|sticker/crown I like the story of the frog king!', 'went:bg/castle|people/drago-stand I like the story of the dragon in the castle!'] },
    { q: 'Once upon a time, there was a boy. What was his name?', art: 'people/leo-stand', hint: 'His name was Leo!', re: 'A very good name for a hero!',
      ideas: ['people/leo-stand', 'kids/sam-happy His name was Sam!', 'who/m6 His name was Tom!'] },
    { q: 'One day, he found a big box. What was in it?', art: 'home/box', hint: 'There was a baby dragon in the box!', re: 'In the box? Really? Ha ha! Puff! Oops!',
      ideas: ['people/drago-stand', 'sticker/frog There was a frog in the box!', 'prop/chest-open There was gold in the box!'] },
  ],
  world: P.world('bg/library', ROOMY),
  flow: ['echo', 'find', 'tale', 'judge', 'build', 'talk', 'chat'],
  tip: 'Tell a bedtime story in turns: you say one sentence, he says the next. Start with "Once upon a time, there was a…" and stop. Take every idea he has, however strange. If he mixes in words from your home language, that is fine: say the English word and go on.',
  sticker: 'people/drago-cheer',
};
