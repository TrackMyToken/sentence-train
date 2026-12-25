import { solo } from '../build';
import type { Card, Day } from '../types';
import { VERBS, now, past } from '../verbs';
import { ROOMY, host, prop } from './kit';

// Day 32 - the attic of Ella the elephant, who never forgets: Yesterday, I danced.
const P = host('ella', 'mammoth', 28);
const DO = ['play', 'dance', 'jump', 'paint', 'cook', 'wash', 'hug', 'watch'];

const cards = DO.flatMap((v): Card[] => {
  const V = VERBS[v], what = V.obj ? ` ${V.obj.replace('my', 'your')}` : '';
  return [
    { id: `now-${v}`, s: now(v), scene: solo(`now:${V.art}`, 'meadow', 'bob', 46), ask: 'This is now! What are you doing?', group: 'when', thing: { name: V.ing, art: `now:${V.art}`, home: 'middle', value: `now ${v}`, pair: v, find: `You are ${V.ing}${what} now! Tap it!`, fix: `Silly Leo! It is now! You are ${V.ing}${what}!` } },
    { id: `past-${v}`, s: past(v), scene: solo(`was:${V.art}`, 'room', 'none', 46), ask: 'This is an old photo! What did you do yesterday?', group: 'when', thing: { name: V.ed, art: `was:${V.art}`, home: 'middle', value: `past ${v}`, pair: v, find: `Yesterday, you ${V.ed}${what}! Tap it!`, fix: `Silly Leo! It was yesterday! You ${V.ed}${what}!` } },
  ];
});

export const d32: Day = {
  id: 'd32', n: 32, unit: 5, title: 'Yesterday, I played',
  recipe: [{ t: 'Yesterday,', r: 'where', pic: 'icon/yesterday' }, { t: 'I', r: 'who', pic: 'icon/me' }, { t: 'danced', r: 'doing', pic: 'was:leo-do/dance' }],
  intro: 'Up the stairs! Under the roof! There is an old, old box!',
  story: [],
  scene: {
    title: 'Ella never forgets', bg: 'bg/attic', cast: P.cast,
    actors: P.actors(prop('photo', 'was:leo-do/dance', 48, 24, 96)),
    beats: [
      ...P.owl('Creak! Creak! Leo is going up to the attic. It is full of old things!'),
      ...P.leoComes(),
      ...P.says('A, a, achoo! So much dust! Hello, Leo! I am Ella!', 'wow'),
      ...P.says('Elephants never forget! I have a photo of everything!'),
      ...P.show('photo'),
      ...P.says('Look! Who is this?'),
      ...P.leo('That is me!', 'jump'),
      ...P.leo(past('dance')),
      ...P.turn('photo', 'was:leo-do/cook'),
      ...P.ask('And this one? What did you do yesterday?', past('cook')),
      ...P.says('Yes! And your soup was blue!'),
      ...P.leo('Ha ha! My paint jumped into the soup!', 'jump'),
      ...P.turn('photo', 'was:act/elephant-dance'),
      ...P.leo('And who is this? Ella! Is it you?'),
      ...P.says('Oh! Hmm! I danced on the table!', 'wow'),
      ...P.leo('And then?'),
      ...P.says('Crack! Boom! Yesterday, I had one table. Today, I have two!', 'cheer'),
      ...P.leo('Ha ha ha! Two small tables!', 'jump'),
      ...P.says('Achoo! Oh no! All my photos are flying! Help me, please!', 'wow'),
    ],
  },
  chant: [now('dance'), past('dance'), now('cook'), past('cook')],
  cards,
  chat: [
    { q: 'What did you play yesterday?', art: 'was:leo-do/play', hint: 'Yesterday, I played with my car!', re: 'I will never forget that!',
      ideas: ['was:sticker/car', 'was:leo-do/kick Yesterday, I played football!', 'was:sticker/blocks Yesterday, I played with my blocks!'] },
    { q: 'Who did you play with?', art: 'duo:kids/sam-happy|kids/zoe-happy', hint: 'I played with my friend!', re: 'How nice! It is always more fun together!',
      ideas: ['kids/sam-happy', 'people/dad-stand I played with Papa!', 'people/nana-stand I played with my grandma!'] },
    { q: 'What did you watch or listen to yesterday? Tell me!', art: 'was:leo-do/watch', hint: 'I watched a film about a dog!', re: 'Oh! I want to do that, too!',
      ideas: ['was:sticker/dog', 'icon/note I listened to music!', 'was:sticker/book I listened to a story!'] },
  ],
  world: P.world('bg/attic', ROOMY),
  flow: ['echo', 'album', 'find', 'judge', 'build', 'talk', 'chat'],
  tip: 'Every evening, look at one photo from the day before and ask "What did we do?" He may say "I play yesterday." Do not correct him, just say it back with a smile: "Yes! We played!" Children learn the -ed by hearing it hundreds of times, not from rules.',
  sticker: 'people/ella-cheer',
};
