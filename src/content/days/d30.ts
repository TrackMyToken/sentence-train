import { S, an, solo } from '../build';
import type { Card, Day } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 30 - the shadow theatre of Taro the Great: Is it a cat? Yes, it is! No, it isn't!
const P = host('taro', 'tiger', 27);
const ART: Record<string, string> = {
  cat: 'sticker/cat', dog: 'sticker/dog', duck: 'sticker/duck', elephant: 'sticker/elephant', giraffe: 'sticker/giraffe', bunny: 'sticker/bunny', mouse: 'sticker/mouse',
  snail: 'sticker/snail', bus: 'sticker/bus', teddy: 'sticker/teddy', tree: 'sticker/tree', crown: 'sticker/crown',
};
const isIt = (n: string) => S(`Is:doing it:who@owl/think ${an(n)}:small ${n}:thing@${ART[n]}`, '?');

const cards = Object.keys(ART).map((n): Card => ({
  id: `isit-${n}`, s: isIt(n), scene: solo(`shadow:${ART[n]}`, 'night', 'none', 46), ask: 'Look at the shadow! What do you ask me?', group: 'isit',
  thing: { name: n, art: `shadow:${ART[n]}`, home: 'middle', value: n, find: `Which shadow is the ${n}?`, fix: `No, it isn’t! It is ${an(n)} ${n}!` },
}));

export const d30: Day = {
  id: 'd30', n: 30, unit: 4, title: 'Is it…? Yes, it is!',
  recipe: [{ t: 'Is it', r: 'doing', pic: 'owl/think' }, { t: 'a cat?', r: 'thing', pic: 'shadow:sticker/cat' }, { t: 'Yes, it is!', r: 'desc', pic: 'icon/yes' }],
  intro: 'Ladies and gentlemen! The lights go out! The magic show begins!',
  story: [],
  scene: {
    title: 'The big scary shadow', bg: 'bg/theatre', cast: P.cast,
    actors: P.actors(prop('shadow', 'shadow:sticker/mouse', 48, 27, 98)),
    beats: [
      ...P.owl('Shh! Sit down! The show is starting. It is very dark in here.'),
      ...P.leoComes(),
      ...P.says('I am Taro the Great! Look at my magic wall!', 'cheer'),
      ...P.show('shadow'),
      ...P.leo('Oh! It is so big! Is it a monster?', 'jump'),
      ...P.says('No, it isn’t! Ask again!'),
      ...P.ask('It has big, big ears! What do you ask me?', isIt('elephant')),
      ...P.says('No, it isn’t! Brr! Are you scared?'),
      ...P.leo('A little bit! Is it a bear?'),
      ...P.says('No, it isn’t!'),
      ...P.owl('Squeak! Squeak!'),
      ...P.leo('Wait! I know this sound!'),
      ...P.leo(isIt('mouse')),
      ...P.says('Yes, it is! Lights on, please!', 'cheer'),
      ...P.turn('shadow', 'small:sticker/mouse'),
      ...P.leo('Ha ha! It is so small! Hello, little mouse!', 'jump'),
      ...P.says('A little mouse can have a very big shadow! Now you play my game!'),
    ],
  },
  chant: [isIt('cat'), isIt('dog'), isIt('bus'), isIt('mouse')],
  cards,
  chat: [
    { q: 'I am thinking of an animal! It is small and soft! Can you guess?', art: 'icon/animal', hint: 'Is it a cat?', re: 'Yes, it is! You are magic!',
      ideas: ['sticker/cat', 'sticker/bunny Is it a bunny?', 'sticker/mouse Is it a mouse?'] },
    { q: 'Now you think of an animal! What does it say?', art: 'owl/think', hint: 'It says moo!', re: 'Is it my brother? Ha ha! I love this game!',
      ideas: ['sticker/cow', 'sticker/dog It says woof!', 'sticker/duck It says quack!'] },
    { q: 'What are you scared of? What helps you?', art: 'prop/torch', hint: 'I am scared of the dark. My light helps me!', re: 'You are brave! I sleep with a light too!',
      ideas: ['prop/torch', 'duo:sticker/spider|people/dad-stand I am scared of spiders. Papa helps me!', 'duo:sticker/dog|people/mum-stand I am scared of big dogs. Mama helps me!'] },
  ],
  world: P.world('bg/theatre', ROOMY),
  flow: ['shadow', 'echo', 'find', 'build', 'judge', 'talk', 'chat'],
  tip: 'Tonight, switch off the lamp and make shadows with toys and a phone light. He asks: "Is it a car?" You answer only "Yes, it is!" or "No, it isn’t!" Then swap. Asking questions is the skill children practise least, and a real talk needs it.',
  sticker: 'people/taro-cheer',
};
