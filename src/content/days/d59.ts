import { S, solo } from '../build';
import { RIDDLES, itIsThat } from '../explain';
import type { Card, Day } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 59 - Boris the troll sits under his bridge and loves riddles: It is an animal that can fly.
const P = host('boris', 'troll', 30);
const cards = RIDDLES.map((r): Card => ({
  id: `that-${r.name}`, s: itIsThat(r), scene: solo(r.art, 'room', 'bob', 50), ask: `What is ${/^[aeiou]/.test(r.name) ? 'an' : 'a'} ${r.name}? Tell me!`, group: r.animal ? 'animal' : 'thing',
  thing: { name: r.name, art: r.art, home: 'middle', value: r.name },
}));
const aCow = S('I:who@icon/me think:doing@icon/think it_is:small a:small cow:thing@cow', '!');

export const d59: Day = {
  id: 'd59', n: 59, unit: 10, title: 'It is a thing that…',
  recipe: [{ t: 'It is', r: 'who', pic: 'icon/this' }, { t: 'an animal', r: 'thing', pic: 'icon/animal' }, { t: 'that', r: 'small', pic: 'icon/that' }, { t: 'can fly', r: 'doing', pic: 'leo-as/bird' }],
  intro: 'Careful! There is a bridge. And under the bridge? Two green feet!',
  story: [],
  scene: {
    title: 'The riddle bridge', bg: 'bg/bridge', cast: P.cast,
    actors: P.actors(prop('cow', 'sticker/cow', 56, 25, 97)),
    beats: [
      ...P.leoComes(),
      ...P.leo('A bridge! I want to go to the other side!'),
      ...P.says('Stop! I am Boris! Nobody walks over my bridge without a riddle!'),
      ...P.leo('I like riddles! Go on!', 'jump'),
      ...P.ask('Ha! It is an animal that says moo! What do you think?', aCow),
      ...P.show('cow', 'left'),
      ...P.other('cow', 'hippo', 'Moo! Yes! It is me!'),
      ...P.says('Oh! How did you know that?', 'wow'),
      ...P.hide('cow'),
      ...P.leo('And now me! It is big, it is funny, and it sits under a bridge!'),
      ...P.says('Hmm! Is it a fish?'),
      ...P.leo('No!'),
      ...P.says('Is it a shoe?'),
      ...P.leo('No!'),
      ...P.says('Is it a wet elephant? I don’t know it! Tell me!', 'wow'),
      ...P.leo('It is you, Boris!', 'jump'),
      ...P.says('Me? Ha ha ha! That is the best riddle in the world!', 'cheer'),
      { do: 'sound', s: 'yay' },
      ...P.owl('Now Boris asks himself this riddle every day. And he always laughs!'),
    ],
  },
  chant: [cards[0].s, cards[1].s, cards[6].s, cards[8].s],
  cards,
  chat: [
    { q: 'Tell me about an animal! But don’t say the name!', art: 'icon/animal', hint: 'It is an animal that has a long nose!', re: 'Hmm! I think it is my uncle! Ha ha!',
      ideas: ['sticker/elephant', 'sticker/bird It is an animal that can fly!', 'sticker/cow It is an animal that says moo!'] },
    { q: 'I love my bridge! What is a thing that you love?', art: 'icon/heart', hint: 'My teddy! It is a thing that is very soft!', re: 'Oh! That is so nice! I want one, too!',
      ideas: ['sticker/teddy', 'sticker/ball My ball! It is a thing that can jump!', 'sticker/book My book! It is a thing that has many pictures!'] },
    { q: 'Look! There is something under my hat! What do you think?', art: 'sticker/hat', hint: 'I think it is a frog!', re: 'Oh! Yes! How did you know that?',
      ideas: ['sticker/frog', 'sticker/mouse I think it is a mouse!', 'food/egg I think it is an egg!'] },
  ],
  world: P.world('bg/bridge', ROOMY),
  flow: ['riddle', 'echo', 'build', 'talk', 'chat'],
  tip: 'Riddles need no toys, only words: in the car, in bed, in the queue. "It is a thing that has four wheels!" Guess wrong on purpose, and very silly: "Is it a banana?" Then let him give the riddles. To explain a thing without its name is the hardest talking of all, and he can do it.',
  sticker: 'people/boris-cheer',
};
