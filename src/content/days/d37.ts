import { S, solo } from '../build';
import type { Card, Day, Sentence } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 37 - Doctor Zuri the zebra asks why: I am sad because my kite is gone.
const P = host('zuri', 'zebra', 27);
/** feeling, reason, picture of the reason, the reason said to Leo */
const WHY: [string, string, string, string][] = [
  ['happy', 'I have a balloon', 'sticker/balloon-red', 'you have a balloon'], ['happy', 'it is my birthday', 'food/cake', 'it is your birthday'],
  ['sad', 'my kite is gone', 'lost:sticker/kite', 'your kite is gone'], ['sad', 'my teddy is gone', 'lost:sticker/teddy', 'your teddy is gone'],
  ['cold', 'it is snowing', 'prop/snowman', 'it is snowing'], ['cold', 'my hat is wet', 'sticker/hat', 'your hat is wet'],
  ['tired', 'I ran fast', 'leo-do/run', 'you ran fast'], ['tired', 'I danced all day', 'leo-do/dance', 'you danced all day'],
  ['scared', 'I see a lion', 'sticker/lion', 'you see a lion'], ['scared', 'it is dark', 'bg/forest', 'it is dark'],
  ['sick', 'I ate ten cookies', 'sticker/cookie', 'you ate ten cookies'], ['sick', 'I ate too much cake', 'food/cake', 'you ate too much cake'],
];
const why = (f: string, r: string, art: string, end: Sentence['end'] = '.') => S(`I_am_${f}:desc@leo-is/${f} because:ask@icon/because ${r.replace(/ /g, '_')}:thing@${art.replace(':', ';')}`, end);
const cards = WHY.map(([f, r, a, you]): Card => ({
  id: `why-${f}-${r.split(' ').pop()}`, s: why(f, r, a), scene: solo(`why:leo-is/${f}|${a}`, 'room', 'bob', 50), ask: `Why are you ${f}?`, group: 'why',
  thing: { name: `${f} ${r}`, art: `why:leo-is/${f}|${a}`, home: 'middle', value: `${f} ${r}`, pair: f, find: `You are ${f} because ${you}! Tap it!`, fix: `Silly Leo! You are ${f} because ${you}!` },
}));
const by = (id: string) => cards.find((c) => c.id === id)!.s;

export const d37: Day = {
  id: 'd37', n: 37, unit: 6, title: 'Because…',
  recipe: [{ t: 'I am sad', r: 'desc', pic: 'leo-is/sad' }, { t: 'because', r: 'ask', pic: 'icon/because' }, { t: 'my kite is gone', r: 'thing', pic: 'lost:sticker/kite' }],
  intro: 'Knock, knock! This is the doctor’s house! Who is sick today?',
  story: [],
  scene: {
    title: 'The teddy who can’t talk', bg: 'bg/clinic', cast: P.cast,
    actors: P.actors(prop('pic', 'sticker/teddy', 48, 23, 97)),
    beats: [
      ...P.owl('Leo is running to the doctor! Is he sick?'),
      ...P.leoComes(),
      ...P.says('Hello, Leo! I am Doctor Zuri! Who is sick?'),
      ...P.show('pic'),
      ...P.leo('My teddy is sick! Very, very sick!'),
      ...P.says('Oh no! Why is he sick?', 'wow'),
      ...P.leo('Because he ate my lunch!'),
      ...P.says('Hmm! Open your mouth, Teddy! Say: aaah!'),
      ...P.owl('Teddy says nothing.'),
      ...P.says('Oh dear! This is bad! He can’t talk!', 'wow'),
      ...P.leo('Ha ha! He is a teddy! Teddies can’t talk!', 'jump'),
      ...P.says('Oh! Of course! And you? You look sad, Leo!'),
      ...P.turn('pic', 'why:leo-is/sad|lost:sticker/kite'),
      ...P.ask('Tell me! Why are you sad?', by('why-sad-gone')),
      ...P.says('I know what helps! One big hug, three times a day!', 'cheer'),
      ...P.leo(why('happy', 'I have a friend', 'people/zuri-stand', '!'), 'jump'),
      ...P.owl('Knock, knock, knock! So many friends are at the door!'),
      ...P.says('A, a, achoo! Oh no! Now I am sick! Leo, you are the doctor today!', 'wow'),
    ],
  },
  chant: [by('why-happy-balloon'), by('why-sad-gone'), by('why-tired-fast'), by('why-scared-lion')],
  cards,
  chat: [
    { q: 'How are you today? Why?', art: 'leo-is/happy', hint: 'I am happy because I played outside!', re: 'That is very good for you!',
      ideas: ['why:leo-is/happy|leo-do/kick', 'why:leo-is/tired|leo-do/run I am tired because I ran a lot!', 'why:leo-is/happy|food/icecream I am happy because I ate ice cream!'] },
    { q: 'What makes you sad? Why?', art: 'leo-is/sad', hint: 'I am sad because my teddy is gone!', re: 'Oh, I understand! Here is a hug!',
      ideas: ['why:leo-is/sad|lost:sticker/teddy', 'why:leo-is/sad|icon/rain I am sad because it is raining!', 'why:leo-is/sad|cant:leo-do/play I am sad because I can’t play!'] },
    { q: 'Why do we brush our teeth?', art: 'cure/toothbrush', hint: 'Because I eat cookies!', re: 'Yes! You are a very clever doctor!',
      ideas: ['sticker/cookie', 'prop/teeth Because I want white teeth!', 'icon/choc Because I eat chocolate!'] },
  ],
  world: P.world('bg/clinic', ROOMY),
  flow: ['echo', 'doctor', 'find', 'judge', 'build', 'talk', 'chat'],
  tip: 'Play doctor with all his toys: "Why are you sick, Bear?" He invents the reason: "Because he ate a shoe!" The word "because" makes a short sentence long, so ask "Why?" kindly many times a day, and when he asks you "Why?", always answer with "Because…".',
  sticker: 'people/zuri-cheer',
};
