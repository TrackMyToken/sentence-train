import { S, solo } from '../build';
import type { Card, Day, Sentence } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 44 - Rudi the rooster is late: Every morning, I brush my teeth. Every night, I read a book.
const P = host('rudi', 'rooster', 27);
type When = 'morning' | 'day' | 'night';
const FRAME: Record<When, string> = { morning: 'morn', day: 'noon', night: 'night' };
const ICON: Record<When, string> = { morning: 'icon/morning', day: 'icon/sun', night: 'icon/night' };
const DO: [name: string, when: When, words: string, art: string][] = [
  ['wake up', 'morning', 'wake_up:doing@leo-do/wakeup', 'leo-do/wakeup'], ['teeth', 'morning', 'brush:doing@leo-do/brush my:small teeth:thing@cure/toothbrush', 'leo-do/brush'], ['breakfast', 'morning', 'eat:doing@leo-do/breakfast my:small breakfast:thing@food/bread', 'leo-do/breakfast'],
  ['dress', 'morning', 'get_dressed:doing@leo-do/dress', 'leo-do/dress'], ['school', 'day', 'go:doing@leo-do/school to:small school:where@school/bag', 'leo-do/school'], ['play', 'day', 'play:doing@leo-do/kick outside:where@sticker/tree', 'leo-do/kick'],
  ['lunch', 'day', 'eat:doing@leo-do/eat my:small lunch:thing@food/soup', 'leo-do/eat'], ['bath', 'night', 'take:doing a_bath:thing@leo-do/bath', 'leo-do/bath'], ['book', 'night', 'read:doing@leo-do/read a_book:thing@book', 'leo-do/read'],
  ['teddy', 'night', 'hug:doing@leo-do/hug my:small teddy:thing@teddy', 'leo-do/hug'], ['sleep', 'night', 'sleep:doing@leo-do/sleep', 'leo-do/sleep'],
];
export const every = (n: string, end: Sentence['end'] = '.') => { const [, when, words] = DO.find((x) => x[0] === n)!; return S(`Every_${when},:where@${ICON[when]} I:who@icon/me ${words}`, end); };
const cards = DO.map(([name, when, , art]): Card => ({
  id: `every-${name}`, s: every(name), scene: solo(`${FRAME[when]}:${art}`, 'room', 'bob', 50), ask: `What do you do every ${when}?`, group: 'every',
  thing: { name, art: `${FRAME[when]}:${art}`, home: 'middle', value: when },
}));

export const d44: Day = {
  id: 'd44', n: 44, unit: 7, title: 'Every morning, I…',
  recipe: [{ t: 'Every morning,', r: 'where', pic: 'icon/morning' }, { t: 'I', r: 'who', pic: 'icon/me' }, { t: 'brush', r: 'doing', pic: 'leo-do/brush' }, { t: 'my teeth', r: 'thing', pic: 'cure/toothbrush' }],
  intro: 'Shh! The sun is up, but the whole town is sleeping! Why?',
  story: [],
  scene: {
    title: 'The rooster is late', bg: 'bg/clocktower', cast: P.cast,
    actors: P.actors({ ...prop('thing', 'train/clock', 50, 25, 97), hidden: false }, { ...prop('z', 'icon/zzz', 80, 11, 52), hidden: false, z: 8 }),
    beats: [
      ...P.owl('Every morning, Rudi says: Cock-a-doodle-doo! But not today!'),
      { do: 'sound', s: 'snore' },
      ...P.leoComes(),
      ...P.leo('Rudi! Wake up! It is morning!', 'jump'),
      ...P.hide('z'),
      ...P.says('What? Morning? Oh no! I am late! My clock is broken!', 'wow'),
      ...P.leo('Don’t worry! What do you do every morning?'),
      ...P.says('Every morning, I brush my teeth! Quick, quick, quick!'),
      ...P.turn('thing', 'food/bread'),
      ...P.leo('Stop, Rudi! That is your bread!', 'jump'),
      ...P.says('Oops! And then I eat my breakfast! Crunch! Yuck! It is so hard!'),
      ...P.turn('thing', 'cure/toothbrush'),
      ...P.leo('Ha ha ha! That is your toothbrush!', 'jump'),
      ...P.ask('Oh dear! Please help me! What do you do every morning?', every('teeth')),
      ...P.says('Aha! First the brush, then the bread! Thank you!', 'cheer'),
      ...P.turn('thing', 'train/clock'),
      { do: 'sound', s: 'bell' },
      ...P.says('And now, all together! Cock-a-doodle-doo!', 'cheer'),
      ...P.leo('Cock-a-doodle-doo!', 'jump'),
      ...P.owl('Cock-a-doodle… hoo, hoo! Oh well. Good morning, everybody!'),
    ],
  },
  chant: [every('wake up'), every('teeth'), every('book'), every('sleep')],
  cards,
  chat: [
    { q: 'When do you wake up? Early, like me?', art: 'leo-do/wakeup', hint: 'I wake up at seven!', re: 'Very good! And I wake up at four!',
      ideas: ['duo:leo-do/wakeup|num:7', 'duo:leo-do/wakeup|num:6 I wake up at six!', 'duo:leo-do/wakeup|num:8 I wake up at eight!'] },
    { q: 'What do you eat every morning?', art: 'food/bread', hint: 'Every morning, I eat bread and I drink milk!', re: 'Mmm! And I eat ten worms!',
      ideas: ['duo:food/bread|food/milk', 'food/egg Every morning, I eat an egg!', 'sticker/banana Every morning, I eat a banana!'] },
    { q: 'And what do you do every night?', art: 'night:leo-do/read', hint: 'Every night, Mama reads a book to me!', re: 'How nice! And I sleep! I must wake up at four!',
      ideas: ['night:leo-do/read', 'night:leo-do/brush Every night, I brush my teeth!', 'night:leo-do/hug Every night, I hug my teddy!'] },
  ],
  world: P.world('bg/clocktower', ROOMY),
  flow: ['echo', 'clock', 'build', 'talk', 'chat'],
  tip: 'Let your day tell itself: at the sink "Every morning, we…", at the bed "Every night, we…" and wait for his ending. Then do one thing in the wrong order, like Rudi, and let him stop you.',
  sticker: 'train/clock',
};
