import { solo } from '../build';
import type { Card, Day } from '../types';
import { VERBS, now, past, will, youWill } from '../verbs';
import { d32 } from './d32';
import { d35 } from './d35';
import { ROOMY, host, prop } from './kit';

// Day 36 - review of Unit 5 in Professor Spike's lab: yesterday, now, tomorrow.
const P = host('spike', 'hedgehog', 25);
const DO = ['dance', 'cook', 'paint', 'jump', 'wash', 'play'];
const willCard = (v: string): Card => d35.cards.find((c) => c.id === `will-${v}`) ?? {
  id: `will-${v}`, s: will(v), scene: solo(`will:${VERBS[v].art}`, 'night', 'bob', 46), ask: 'Look in the ball! What will you do tomorrow?', group: 'will',
  thing: { name: v, art: `will:${VERBS[v].art}`, home: 'middle', value: v, find: youWill(v), fix: `Silly Leo! ${youWill(v)}` },
};
const old = (id: string) => d32.cards.find((c) => c.id === id)!;
const times = DO.map((v) => ({ art: VERBS[v].art, all: [old(`past-${v}`), old(`now-${v}`), willCard(v)] as [Card, Card, Card] }));

export const d36: Day = {
  id: 'd36', n: 36, unit: 5, title: 'The time machine',
  recipe: [{ t: 'Yesterday, I danced', r: 'where', pic: 'was:leo-do/dance' }, { t: 'I am dancing', r: 'doing', pic: 'now:leo-do/dance' }, { t: 'Tomorrow, I will dance', r: 'where', pic: 'will:leo-do/dance' }],
  intro: 'Boom! What was that? A crazy professor has a new machine!',
  story: [],
  scene: {
    title: 'Too far back!', bg: 'bg/lab', cast: P.cast,
    actors: P.actors(prop('pic', 'prop/timemachine', 48, 26, 97)),
    beats: [
      ...P.owl('Boom! Bang! Smoke is coming out of the door!'),
      ...P.leoComes(),
      ...P.says('Hello, hello! I am Professor Spike! Look! It is finished! My time machine!', 'cheer'),
      ...P.show('pic'),
      ...P.leo('Wow! Can we go to yesterday?', 'jump'),
      ...P.says('Hold on to your hat! Zzzip!'),
      ...P.turn('pic', 'was:leo-do/cook'),
      ...P.leo(past('cook')),
      ...P.says('It works! And now, tomorrow! Zzzip!', 'cheer'),
      ...P.turn('pic', 'will:leo-do/dance'),
      ...P.ask('Look! It is tomorrow! What will you do?', will('dance')),
      ...P.says('One more time! Zzzip! Oh no! Too far! Too far!', 'wow'),
      ...P.turn('pic', 'people/dina-cheer'),
      ...P.leo('A dinosaur! We are in the old, old days!', 'jump'),
      ...P.owl('Dina says: Hello, Leo! Do you have a banana?'),
      ...P.says('Oops! I sat on the button! With my spikes!', 'wow'),
      ...P.leo('Ha ha! Home, please, Professor! It is time for dinner!'),
      ...P.turn('pic', 'prop/timemachine'),
      ...P.says('Zzzip! Phew! We are back! Now you are the driver!', 'cheer'),
    ],
  },
  chant: [past('dance'), now('dance'), past('cook'), now('cook')],
  cards: times.flatMap((t) => t.all),
  times,
  chat: [
    { q: 'What did you do yesterday?', art: 'was:leo-do/play', hint: 'Yesterday, I played with Mama!', re: 'Zzzip! I can see it!',
      ideas: ['was:people/mum-stand', 'was:leo-do/paint Yesterday, I painted a picture!', 'was:leo-do/watch Yesterday, I watched TV!'] },
    { q: 'What are you doing now?', art: 'now:leo-do/play', hint: 'I am talking to you!', re: 'Ha ha! Yes, you are!',
      ideas: ['now:prop/mic', 'now:leo-do/sit I am sitting!', 'now:leo-do/play I am playing with you!'] },
    { q: 'And what will you do after this lesson?', art: 'will:leo-do/play', hint: 'I will eat a banana!', re: 'Good! Take one for Dina, please!',
      ideas: ['sticker/banana', 'sticker/cookie I will eat a cookie!', 'sticker/apple I will eat an apple!'] },
  ],
  world: P.world('bg/lab', ROOMY),
  flow: ['time', 'echo', 'judge', 'find', 'build', 'talk', 'chat'],
  tip: 'Put three cushions in a row: yesterday, now, tomorrow. He jumps on one and says a sentence for it. Then you jump and he checks you: stand on "yesterday" and say "I will swim!" Let him catch your mistake. He feels like the teacher, and he hears the difference.',
  sticker: 'prop/timemachine',
};
