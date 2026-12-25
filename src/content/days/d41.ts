import { solo } from '../build';
import { wants } from '../together';
import type { Card, Day } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 41 - Jojo the genie comes out of an old lamp: I want to fly!
const P = host('jojo', 'genie', 27);
const DO: [name: string, words: string, art: string][] = [
  ['fly', 'fly', 'leo-do/fly'], ['swim', 'swim', 'leo-do/swim'], ['sleep', 'sleep', 'leo-do/sleep'], ['dance', 'dance', 'leo-do/dance'], ['draw', 'draw', 'leo-do/draw'], ['read', 'read_a_book', 'leo-do/read'],
  ['climb', 'climb_a_tree', 'leo-do/climb'], ['football', 'play_football', 'leo-do/kick'], ['sing', 'sing', 'leo-do/sing'], ['pizza', 'eat_a_pizza', 'food/pizza'], ['ride', 'ride_a_bike', 'leo-do/bike'], ['drive', 'drive_a_car', 'leo-do/drive'],
];
const want = (n: string, end: '.' | '!' = '.') => { const [, words, art] = DO.find((x) => x[0] === n)!; return wants(words, art, end); };
const cards = DO.map(([name, , art]): Card => ({
  id: `want-${name}`, s: want(name), scene: solo(`want:${art}`, 'room', 'bob', 50), ask: 'What do you want to do?', group: 'want',
  thing: { name, art: `want:${art}`, home: 'middle', value: name },
}));

export const d41: Day = {
  id: 'd41', n: 41, unit: 7, title: 'I want to…',
  recipe: [{ t: 'I', r: 'who', pic: 'icon/me' }, { t: 'want to', r: 'doing', pic: 'icon/want' }, { t: 'fly', r: 'doing', pic: 'leo-do/fly' }],
  intro: 'It is dark in here. But look! Something is shining!',
  story: [],
  scene: {
    title: 'The genie with old ears', bg: 'bg/cave', cast: P.cast,
    actors: P.actors({ ...prop('lamp', 'sticker/lamp', 49, 24, 97), hidden: false }, prop('thing', 'sticker/fly', 50, 22, 52)).map((a) => (a.id === 'jojo' ? { ...a, hidden: true } : a)),
    beats: [
      ...P.owl('Leo is in a dark cave. Gold, gold, gold! And a dirty old lamp!'),
      ...P.leoComes(),
      ...P.leo('It is so dirty! I clean it! Rub, rub, rub!'),
      { do: 'sound', s: 'whoosh' },
      ...P.show('jojo'),
      ...P.says('Aaah! Good morning! I am Jojo! What do you want to do?', 'cheer'),
      ...P.leo(want('fly', '!'), 'jump'),
      ...P.says('A fly? Easy! Abracadabra!'),
      ...P.show('thing'),
      ...P.leo('No, no! Not a fly! I want to fly!'),
      ...P.says('Oh! Sorry! I have very old ears! Abracadabra!', 'wow'),
      ...P.turn('thing', 'sticker/bird'),
      ...P.leo('Ha ha! That is a bird!', 'jump'),
      ...P.ask('Please help Leo! Say it very loud! What do you want to do?', want('fly', '!')),
      ...P.says('Aaah! You want to fly! Abracadabra!', 'cheer'),
      ...P.hide('thing'),
      { do: 'pose', who: 'leo', art: 'leo-do/fly', splash: true },
      { do: 'go', who: 'leo', x: 34, y: 66, size: 30, secs: 1.2 },
      { do: 'say', who: 'leo', voice: 'kid', text: 'Wheee! I am flying! And you, Jojo? What do you want to do?' },
      ...P.says('Me? Oh! Nobody asks me! Never!', 'wow'),
      ...P.says('I want to eat ice cream! With you!', 'cheer'),
      ...P.turn('lamp', 'sticker/ice-cream'),
      ...P.owl('Yummy! That is the best wish of all!'),
    ],
  },
  chant: [want('fly', '!'), want('swim', '!'), want('dance', '!'), want('sing', '!')],
  cards,
  chat: [
    { q: 'What do you want to do today?', art: 'want:leo-do/play', hint: 'I want to play in the park!', re: 'Abracadabra! Ask Mum! Maybe it comes true!',
      ideas: ['bg/park', 'leo-do/kick I want to play football!', 'leo-do/paint I want to paint!'] },
    { q: 'What do you want to eat tonight?', art: 'want:food/pizza', hint: 'I want to eat pizza!', re: 'Mmm! I want to eat with you!',
      ideas: ['want:food/pizza', 'want:food/soup I want to eat soup!', 'want:food/egg I want to eat eggs!'] },
    { q: 'And where do you want to go?', art: 'bg/beach', hint: 'I want to go to the beach!', re: 'Great! My lamp is very small. I can come with you!',
      ideas: ['bg/beach', 'bg/zoo I want to go to the zoo!', 'bg/space I want to go to the moon!'] },
  ],
  world: P.world('bg/cave', ROOMY),
  flow: ['echo', 'wish', 'build', 'talk', 'chat'],
  tip: 'Rub a spoon or a cup: "Puff! I am the genie! What do you want to do?" Every wish with "I want to…" comes true at once: jump, hide, tickle Dad. Then change places: he is the genie and you have the wishes.',
  sticker: 'sticker/lamp',
};
