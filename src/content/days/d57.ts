import { solo } from '../build';
import { FILMS, goingTo } from '../explain';
import type { Card, Day, Sentence } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 57 - Lala the llama makes a film, and everything goes wrong: It is going to fall!
const P = host('lala', 'llama', 27);
const card = (name: string, s: Sentence, art: string, ask: string): Card => ({ id: `soon-${name}`, s, scene: solo(`soon:${art}`, 'room', 'bob', 50), ask, group: 'soon', thing: { name, art: `soon:${art}`, home: 'middle', value: name } });
const cards: Card[] = [
  ...FILMS.map((f) => card(f.name, f.s, f.before, 'Look! What is going to happen?')),
  card('jump', goingTo('I:who@icon/me', 'jump', 'leo-do/jump'), 'leo-do/jump', 'What are you going to do?'),
  card('sleep', goingTo('I:who@icon/me', 'sleep', 'leo-do/sleep'), 'leo-do/sleep', 'You are tired! What are you going to do?'),
  card('dance', goingTo('We:who@icon/we', 'dance', 'leo-do/dance'), 'leo-do/dance', 'Music! What are we going to do?'),
];

export const d57: Day = {
  id: 'd57', n: 57, unit: 10, title: 'It is going to fall!',
  recipe: [{ t: 'It', r: 'who', pic: 'film/tower' }, { t: 'is going to', r: 'ask', pic: 'icon/soon' }, { t: 'fall!', r: 'doing', pic: 'film/tower2' }],
  intro: 'Lights! Camera! Shh! Somebody is making a film here!',
  story: [],
  scene: {
    title: 'The best film in the world', bg: 'bg/filmset', cast: P.cast,
    actors: P.actors(prop('clap', 'prop/clapper', 50, 22, 96), prop('cow', 'sticker/cow', 45, 26, 97), { ...prop('cake', 'prop/bigcake', 68, 24, 97), z: 6 }),
    beats: [
      ...P.leoComes(),
      ...P.says('Darling! I am Lala! I am going to make the best film in the world!', 'cheer'),
      ...P.leo('Cool! And what am I going to do?', 'jump'),
      ...P.says('You are the star! Ready? Camera! Action!'),
      ...P.show('clap', 'top'),
      { do: 'sound', s: 'drum' },
      ...P.hide('clap'),
      ...P.show('cow', 'left'),
      ...P.other('cow', 'hippo', 'Moo! Excuse me! Where is the toilet?'),
      ...P.says('Cut! No cows in my film! One more time! Action!', 'wow'),
      ...P.hide('cow'),
      ...P.show('cake', 'left'),
      ...P.leo('Lala! The big cake! Look out!'),
      ...P.ask('Darling, I am busy! What is going to happen?', goingTo('It:who@prop/bigcake', 'fall', 'film/tower2')),
      { do: 'go', who: 'cake', x: 87, y: 62, secs: 0.6 },
      { do: 'sound', s: 'crack' },
      ...P.says('Splash! My hat! My hair! Cake, cake, everywhere!', 'wow'),
      ...P.leo('Oh no! Are you angry?'),
      ...P.says('Angry? No! That was so funny! This is my best film!', 'cheer'),
      { do: 'sound', s: 'yay' },
      ...P.show('cow', 'left'),
      ...P.owl('And the cow? She is going to eat the cake!'),
    ],
  },
  chant: [cards[0].s, cards[1].s, cards[5].s, cards[10].s],
  cards,
  chat: [
    { q: 'Hello, darling! What are you going to do tomorrow?', art: 'icon/soon', hint: 'I am going to play football!', re: 'Wonderful! I am going to bring my camera!',
      ideas: ['soon:leo-do/kick', 'soon:leo-do/swim I am going to swim!', 'soon:leo-do/bike I am going to ride my bike!'] },
    { q: 'I need a story for my new film! What happens in it?', art: 'prop/clapper', hint: 'A dinosaur eats the school!', re: 'Bravo! What a story! I love it!',
      ideas: ['duo:people/dina-stand|bg/classroom', 'duo:sticker/cat|sticker/rocket A cat flies to the moon!', 'duo:sticker/elephant|sticker/car An elephant drives a car!'] },
    { q: 'And who is the star of my film?', art: 'leo-is/happy', hint: 'Me! I am the star!', re: 'Of course! Put on your sunglasses, darling!',
      ideas: ['leo-is/happy', 'people/mum-stand Mama is the star!', 'sticker/teddy My teddy is the star!'] },
  ],
  world: P.world('bg/filmset', ROOMY),
  flow: ['film', 'echo', 'build', 'talk', 'chat'],
  tip: 'Be the film director today and shout "Cut!" in the middle of everything: the ball is in the air, the spoon is in front of the mouth, the last block is on the tower. "What is going to happen?" In a picture book, stop just before you turn the page.',
  sticker: 'prop/clapper',
};
