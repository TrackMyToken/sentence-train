import { S, solo } from '../build';
import type { Card, Day, Sentence, Stop } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 38 - Benny the beaver does everything too fast: First, then, last.
const P = host('benny', 'beaver', 25);
/** what Leo does, said to him, and the picture; always in the right order */
const DAYS: [string, string, string][][] = [
  [['I dig a hole', 'you dig a hole', 'leo-do/dig'], ['I plant a seed', 'you plant a seed', 'leo-do/seed'], ['I water the flower', 'you water the flower', 'leo-do/water']],
  [['I wake up', 'you wake up', 'leo-do/wakeup'], ['I get dressed', 'you get dressed', 'leo-do/dress'], ['I eat breakfast', 'you eat breakfast', 'leo-do/breakfast']],
  [['I wash my hands', 'you wash your hands', 'leo-do/wash'], ['I cook soup', 'you cook soup', 'leo-do/cook'], ['I eat the soup', 'you eat the soup', 'food/soup']],
  [['I brush my teeth', 'you brush your teeth', 'leo-do/brush'], ['I read a book', 'you read a book', 'leo-do/read'], ['I sleep', 'you sleep', 'leo-do/sleep']],
];
const ORD = [['First,', 'icon/first'], ['Then,', 'icon/then'], ['Last,', 'icon/last']];
const ASK = ['What do you do first?', 'And then? What do you do?', 'And last? What do you do?'];
const step = (i: number, line: string, art: string, end: Sentence['end'] = '.') => { const [me, ...rest] = line.split(' '); return S(`${ORD[i][0]}:where@${ORD[i][1]} ${me}:who@icon/me ${rest.join('_')}:doing@${art}`, end); };
const slug = (s: string) => s.replace('I ', '').replace(/ /g, '-');
const cards = DAYS.flatMap((d) => d.map(([line, you, art], i): Card => ({
  id: `step-${i + 1}-${slug(line)}`, s: step(i, line, art), scene: solo(`step:${i + 1}|${art}`, 'room', 'bob', 46), ask: ASK[i], group: 'step',
  thing: { name: slug(line), art: `step:${i + 1}|${art}`, home: 'middle', value: slug(line), find: `${ORD[i][0]} ${you}! Tap it!`, fix: `Silly Leo! ${ORD[i][0]} ${you}!` },
})));
const stop = (c: Card): Stop => ({ name: c.thing!.name, art: c.thing!.art, s: c.s, card: c.id });

export const d38: Day = {
  id: 'd38', n: 38, unit: 6, title: 'First, then, last',
  recipe: [{ t: 'First,', r: 'where', pic: 'icon/first' }, { t: 'Then,', r: 'where', pic: 'icon/then' }, { t: 'Last,', r: 'where', pic: 'icon/last' }],
  intro: 'Zoom! What was that? Somebody in this garden is much too fast!',
  story: [],
  scene: {
    title: 'Benny can’t wait', bg: 'bg/garden', cast: P.cast,
    actors: P.actors(prop('pic', 'leo-do/water', 48, 24, 97)),
    beats: [
      ...P.owl('This is Benny’s garden. But there are no flowers. Not one!'),
      ...P.leoComes(),
      ...P.says('Hi, hi, hi! I am Benny! I have no time! I must water my flower!'),
      ...P.leo('But Benny! There is no flower!', 'wave'),
      ...P.says('Oh! Then I will sleep! No! Then I will eat! No! Help!', 'wow'),
      ...P.leo('Stop, Benny! Slowly! One, two, three!'),
      ...P.show('pic'),
      ...P.turn('pic', 'step:1|leo-do/dig'),
      ...P.leo(step(0, 'I dig a hole', 'leo-do/dig')),
      ...P.turn('pic', 'step:2|leo-do/seed'),
      ...P.ask('Okay, okay! And then?', step(1, 'I plant a seed', 'leo-do/seed')),
      ...P.turn('pic', 'step:3|leo-do/water'),
      ...P.leo(step(2, 'I water the flower', 'leo-do/water')),
      ...P.says('Grow! Grow! Grow! Why is it so slow?', 'wow'),
      ...P.owl('Flowers need time, Benny. Good night! One night. Two nights. Three nights!'),
      ...P.turn('pic', 'big:paint/flower-pink'),
      ...P.leo('Benny! Wake up! Look!', 'jump'),
      ...P.says('A flower! A big pink flower! I waited! I can wait!', 'cheer'),
      ...P.leo('Yes, you can! What do we do now?'),
      ...P.says('Everything! But slowly! First, then, last!', 'cheer'),
    ],
  },
  chant: [cards[0].s, cards[1].s, cards[2].s, cards[9].s],
  cards,
  orders: DAYS.map((_, i) => cards.slice(i * 3, i * 3 + 3).map(stop)),
  chat: [
    { q: 'What do you do first in the morning? And then?', art: 'leo-do/wakeup', hint: 'First, I wake up. Then, I brush my teeth!', re: 'Very good! And not too fast!',
      ideas: ['duo:leo-do/wakeup|leo-do/brush', 'duo:leo-do/wash|leo-do/breakfast First, I wash my face. Then, I eat!', 'duo:leo-do/dress|leo-do/school First, I get dressed. Then, I go to school!'] },
    { q: 'How do you make a sandwich? Tell me!', art: 'food/bread', hint: 'First, I take bread. Then, I put cheese on it. Last, I eat it!', re: 'Yum, yum! Now I am hungry!',
      ideas: ['trio:food/bread|food/cheese|leo-too/sandwich', 'trio:food/bread|food/egg|leo-do/eat First, I take bread. Then, I put an egg on it. Last, I eat it!', 'trio:food/bread|sticker/banana|leo-do/eat First, I take bread. Then, I put a banana on it. Last, I eat it!'] },
    { q: 'What do you do last, before you sleep?', art: 'leo-do/sleep', hint: 'Last, I hug my mama!', re: 'That is the best last thing!',
      ideas: ['people/mum-stand', 'leo-do/brush Last, I brush my teeth!', 'leo-do/read Last, I read a book!'] },
  ],
  world: P.world('bg/garden', ROOMY),
  flow: ['echo', 'order', 'find', 'judge', 'build', 'talk', 'chat'],
  tip: 'Cook something simple together and let him be the TV cook: "First, I wash the apple. Then, I cut it. Last, I eat it!" Do one step wrong on purpose, for example put the lid on first. Telling things in order is what turns single sentences into real talking.',
  sticker: 'people/benny-cheer',
};
