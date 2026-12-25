import { MY_MUMMY, RULES, WHENS, likeBut, rule, tooMuch, whenI } from '../explain';
import type { Day } from '../types';
import { d51 } from './d51';
import { d52 } from './d52';
import { d53 } from './d53';
import { d54 } from './d54';
import { ROOMY, host, prop } from './kit';

// Day 55 - review of Unit 9 in the pyramid: Tut is a mummy, and he is looking for his mummy.
const P = host('tut', 'mummy', 25);
const A = d51.cards, B = d52.cards, C = d53.cards, D = d54.cards;

export const d55: Day = {
  id: 'd55', n: 55, unit: 9, title: 'The secret of the pyramid',
  recipe: [{ t: 'too big', r: 'desc', pic: 'icon/much' }, { t: 'but', r: 'small', pic: 'icon/but' }, { t: 'Don’t…!', r: 'ask', pic: 'icon/dont' }, { t: 'When…', r: 'where', pic: 'icon/when' }],
  intro: 'It is hot, and there is sand everywhere! Look! A pyramid! Come in!',
  story: [],
  scene: {
    title: 'A mummy is looking for his mummy', bg: 'bg/pyramid', cast: P.cast,
    actors: P.actors(prop('roll', 'prop/roll', 50, 20, 97)),
    beats: [
      ...P.leoComes(),
      ...P.owl('Step. Step. Step. Somebody is coming!'),
      ...P.leo('Aaah! A mummy!', 'jump'),
      ...P.says('A mummy? Where? Where is my mummy?', 'wow'),
      ...P.leo('You! You are a mummy!'),
      ...P.says('Me? No! I am Tut! I am a little boy! And I want my mummy!'),
      ...P.leo('Oh! When I want my mummy, I shout!'),
      ...P.says('I shout every day, but the doors are too big!'),
      { do: 'sound', s: 'whoosh' },
      ...P.show('roll', 'right'),
      ...P.says('Oh no! My shirt! It is falling off!', 'wow'),
      ...P.leo('Don’t move! I can help you! Round and round and round!'),
      ...P.turn('leo', 'leo-do/mummy'),
      ...P.me('Oops! Now I am a mummy, too!'),
      ...P.says('Ha ha ha! Now we are two! But where is my mummy?', 'cheer'),
      ...P.ask('Can you help me? Tell everybody! I am a mummy, but…', MY_MUMMY),
      ...P.owl('Five doors! And behind one of them, somebody is waiting!'),
    ],
  },
  chant: [tooMuch('shoes', 'big'), likeBut('apples', 'carrots', '!'), rule(RULES[0]), whenI(WHENS[0], '!')],
  cards: [...A.slice(0, 5), ...B.slice(0, 5), ...C.slice(4, 9), ...D.slice(0, 5)],
  review: [A, B, C, D],
  chat: [
    { q: 'I found my mummy! And where is your mummy now?', art: 'people/mum-stand', hint: 'My mama is in the kitchen!', re: 'Run, and give her a hug! From me, too!',
      ideas: ['went:bg/kitchen|people/mum-stand', 'duo:people/leo-stand|people/mum-stand My mama is here!', 'went:bg/bedroom|people/mum-stand My mama is in the bedroom!'] },
    { q: 'I can walk, but I can’t run! What can you do?', art: 'leo-do/run', hint: 'I can run, but I can’t fly!', re: 'Wow! Show me, please! I will clap for you!',
      ideas: ['but:can:leo-do/run|cant:leo-do/fly', 'leo-do/jump I can jump very high!', 'leo-do/climb I can climb a tree!'] },
    { q: 'My soup is one thousand years old! Is it too cold?', art: 'food/soup', hint: 'Yes! It is too cold! Don’t eat it!', re: 'Oh! Thank you! Then I will eat your sandwich!',
      ideas: ['no:food/soup', 'leo-do/cook Yes! You must cook new soup!', 'yuck:food/soup Yes! It is very bad! Don’t eat it!'] },
  ],
  world: P.world('bg/pyramid', ROOMY),
  flow: ['lock', 'echo', 'build', 'talk', 'chat'],
  tip: 'One roll of toilet paper, and he is the mummy: he tells you what to do. "Don’t stop! You must go round and round! It is too long!" Then hide behind the door: he has to say a whole sentence, and only then does the door open.',
  sticker: 'people/mummy-mum',
};
