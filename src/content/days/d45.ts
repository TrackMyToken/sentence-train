import type { Card, Day } from '../types';
import { d41 } from './d41';
import { d42, lets } from './d42';
import { d43, doYou, yesIDo } from './d43';
import { d44, every } from './d44';
import { ROOMY, host, prop } from './kit';

// Day 45 - review of Unit 7 on the telephone, with Otto the octopus.
const P = host('otto', 'octopus', 30);
const A = d41.cards, B = d42.cards, C = d43.cards, D = d44.cards;
const by = (l: Card[], id: string) => l.find((c) => c.id === id)!;

export const d45: Day = {
  id: 'd45', n: 45, unit: 7, title: 'Hello? Who is it?',
  recipe: [{ t: 'I want to…', r: 'who', pic: 'icon/want' }, { t: 'Let’s…!', r: 'who', pic: 'icon/idea' }, { t: 'Do you…?', r: 'ask', pic: 'icon/ask' }, { t: 'Every day, I…', r: 'where', pic: 'icon/sun' }],
  intro: 'Blub, blub! Down, down, down we go! Can you hear the telephones?',
  story: [],
  scene: {
    title: 'Eight arms and nine telephones', bg: 'bg/reef', cast: P.cast,
    actors: P.actors({ ...prop('phone', 'prop/phone', 50, 23, 97), hidden: false }),
    beats: [
      ...P.owl('Ring, ring! Ring, ring! It is so loud under the sea!'),
      ...P.leoComes(),
      ...P.says('Hello? Hello? Hello? Help! I have eight arms, and nine telephones!', 'wow'),
      ...P.leo('I can help you! Hello! It is me, Leo!', 'jump'),
      { do: 'say', who: 'phone', voice: 'gorilla', text: 'It is me, Gogo. I am so bored.' },
      ...P.leo(lets('dance')),
      { do: 'say', who: 'phone', voice: 'gorilla', text: 'Oh yes! Boom, boom, boom! Bye!' },
      { do: 'sound', s: 'bell' },
      { do: 'say', who: 'phone', voice: 'monster', text: 'Hello! Muffin here! I have a question. Do you like monsters?' },
      ...P.ask('Quick! What do you say to Muffin?', yesIDo),
      { do: 'sound', s: 'bell' },
      { do: 'say', who: 'phone', voice: 'rooster', text: 'Cock-a-doodle-doo! Is it morning?' },
      ...P.leo('No, Rudi! It is night! Go to bed!'),
      { do: 'sound', s: 'bell' },
      { do: 'say', who: 'phone', voice: 'genie', text: 'Jojo here! I want to go out! Please rub my lamp!' },
      ...P.leo('Rub, rub, rub! Okay?', 'jump'),
      { do: 'say', who: 'phone', voice: 'genie', text: 'Aaah! Thank you!' },
      ...P.says('Phew! It is quiet! You are my ninth arm!', 'cheer'),
      ...P.owl('Ring, ring! Oh no! One more!'),
    ],
  },
  chant: [by(A, 'want-swim').s, lets('football', '!'), doYou('milk'), every('sleep', '!')],
  cards: [...A.slice(0, 5), ...B.slice(0, 5), ...C.slice(0, 5), ...D.slice(3, 8)],
  review: [A, B, C, D],
  chat: [
    { q: 'I am swimming all day! And you? What do you do every day?', art: 'icon/sun', hint: 'Every day, I play with my blocks!', re: 'Nice! I can do that with eight arms!',
      ideas: ['leo-do/play', 'leo-do/draw Every day, I draw a picture!', 'leo-do/bike Every day, I ride my bike!'] },
    { q: 'I have time now! What can we do?', art: 'icon/idea', hint: 'Let’s play hide and seek!', re: 'Great! Let’s go! But watch out! I have eight arms!',
      ideas: ['leo-do/hide', 'leo-do/kick Let’s play football!', 'leo-do/dance Let’s dance!'] },
    { q: 'And now you ask me! What do you want to know?', art: 'icon/ask', hint: 'Do you have a pet?', re: 'Good question! Hmm! I have eight arms, and every arm has a name!',
      ideas: ['quest:sticker/dog', 'quest:kids/sam-happy Do you have a friend?', 'quest:sticker/ball Do you have a ball?'] },
  ],
  world: P.world('bg/reef', ROOMY),
  flow: ['phone', 'echo', 'build', 'talk', 'chat'],
  tip: 'Take two bananas and call him from the next room: "Ring, ring! Hello! Who is it?" On the telephone there are no hands and no faces, only words, so he really has to talk. Later, let him call Grandpa for real and ask one question in English.',
  sticker: 'prop/phone',
};
