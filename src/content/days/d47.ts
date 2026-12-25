import { solo } from '../build';
import { hasIt } from '../together';
import type { Card, Day } from '../types';
import { ROOMY, host } from './kit';

// Day 47 - Poppy the hairdresser has too many ideas: She has long hair. He has a beard.
const P = host('poppy', 'poodle', 27);
type What = Parameters<typeof hasIt>[1];
const LOOKS: [she: boolean, what: What, art: string][] = [
  [true, 'long hair', 'who/w1'], [true, 'short hair', 'who/w6'], [true, 'curly hair', 'who/w4'], [true, 'red hair', 'who/w1'], [true, 'glasses', 'who/w2'], [true, 'a hat', 'who/w3'],
  [false, 'short hair', 'who/m5'], [false, 'curly hair', 'who/m4'], [false, 'red hair', 'who/m2'], [false, 'glasses', 'who/m3'], [false, 'a hat', 'who/m6'], [false, 'a beard', 'who/m1'],
];
const cards = LOOKS.map(([she, what, art]): Card => {
  const name = `${she ? 'she' : 'he'} ${what}`;
  return {
    id: `has-${name.replace(/ /g, '-')}`, s: hasIt(she, what), scene: solo(art, 'room', 'bob', 50), ask: `Look at ${she ? 'her' : 'him'}! What does ${she ? 'she' : 'he'} have?`, group: 'has',
    thing: { name, art, home: 'middle', value: what, pair: what, pronoun: she ? 'She' : 'He' },
  };
});

export const d47: Day = {
  id: 'd47', n: 47, unit: 8, title: 'She has long hair',
  recipe: [{ t: 'She', r: 'who', pic: 'kids/zoe-happy' }, { t: 'has', r: 'doing', pic: 'icon/give' }, { t: 'long hair', r: 'thing', pic: 'who/w1' }],
  intro: 'Snip, snap! Leo’s hair is a little bit too long. Let’s go in!',
  story: [],
  scene: {
    title: 'Only a little haircut, please!', bg: 'bg/salon', cast: P.cast,
    actors: P.actors(),
    beats: [
      ...P.leoComes(),
      ...P.leo('Hello! A small haircut, please!'),
      ...P.says('Hello, my darling! I am Poppy! Sit down! I have a great idea!', 'cheer'),
      { do: 'sound', s: 'whoosh' },
      { do: 'pose', who: 'leo', art: 'leo-as/curls', splash: true },
      ...P.says('Ta-da! Now you have long pink hair!', 'cheer'),
      { do: 'say', who: 'leo', voice: 'kid', text: 'Aaah! Pink curls! I look like a cake!' },
      ...P.says('You don’t like it? No problem! Snip, snap!'),
      { do: 'pose', who: 'leo', art: 'leo-as/spikes', splash: true },
      { do: 'say', who: 'leo', voice: 'kid', text: 'And now I look like a cactus!' },
      ...P.says('Hmm! One more idea! Abracadabra!'),
      { do: 'pose', who: 'leo', art: 'leo-as/blond', splash: true },
      ...P.ask('Oh! How beautiful! Look at him! What does he have?', hasIt(false, 'long hair', '!')),
      { do: 'say', who: 'leo', voice: 'kid', text: 'Ha ha! My mum will say: Who is this girl? Water, please!' },
      { do: 'sound', s: 'flush' },
      { do: 'pose', who: 'leo', art: 'people/leo-stand', splash: true },
      ...P.leo('Phew! It is me again! And now you, Poppy! Sit down!', 'jump'),
      { do: 'sound', s: 'whoosh' },
      { do: 'pose', who: 'poppy', art: 'people/poppy-pink', splash: true },
      ...P.leo('Ta-da! Now she has pink hair!', 'jump'),
      ...P.owl('Ha ha! She looks in the mirror, and she loves it!'),
    ],
  },
  chant: [cards[0].s, cards[4].s, cards[11].s, cards[9].s],
  cards,
  chat: [
    { q: 'I can’t see your mum! What does she look like?', art: 'people/mum-stand', hint: 'She has long black hair, and she has brown eyes!', re: 'Oh! She is beautiful! Please say hello to her!',
      ideas: ['people/mum-stand', 'who/w6 She has short black hair!', 'who/w4 She has red hair, and she has glasses!'] },
    { q: 'And you? What hair do you have?', art: 'people/leo-stand', hint: 'I have short black hair!', re: 'Very nice! And very easy to wash!',
      ideas: ['people/leo-stand', 'who/m4 I have curly hair!', 'leo-as/blond I have long hair!'] },
    { q: 'I can make your hair new! What do you want?', art: 'prop/mirror', hint: 'I want to have green hair!', re: 'Ha ha! Snip, snap! Don’t tell your mum!',
      ideas: ['leo-as/spikes', 'leo-as/curls I want to have pink hair!', 'leo-as/blond I want to have long yellow hair!'] },
  ],
  world: P.world('bg/salon', ROOMY),
  flow: ['echo', 'guess', 'build', 'talk', 'chat'],
  tip: 'Play "Who is it?" with the family photos: "She has long hair. She has glasses. Who is it?" Then he describes and you guess, and please guess wrong a few times. To help you, he has to say more.',
  sticker: 'prop/mirror',
};
