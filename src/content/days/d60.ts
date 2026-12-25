import { S, solo } from '../build';
import { ASKS, askIt } from '../explain';
import type { Card, Day } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 60 - Hoot stands on the big stage and can't say a word. Now the child helps him: Who, what, where, when, why?
const P = host('hootie', 'hoot', 25);
const WANT: Record<string, string> = {
  friend: 'You want to know my best friend! What do you ask me?', like: 'You want to know my favourite things! What do you ask me?', live: 'You want to come to my house! What do you ask me?',
  sleep: 'You want to know my bedtime! What do you ask me?', happy: 'I am smiling all day! What do you ask me?', name: 'You want to know my name! What do you ask me?', play: 'I am going to play with my friends! What do you ask me?',
  eat: 'I am so hungry! What do you ask me?', mic: 'I have your microphone! What do you ask me?', up: 'You want to come in the morning! What do you ask me?', laugh: 'Ha ha ha! Ha ha ha! What do you ask me?',
};
const cards = ASKS.map((a): Card => ({
  id: `show-${a.name}`, s: askIt(a), scene: solo(`did:${a.art}`, 'room', 'bob', 50), ask: WANT[a.name], group: 'ask',
  thing: { name: a.name, art: `did:${a.art}`, home: 'middle', value: a.name },
}));
const welcome = S('Hello,:ask@people/leo-wave everybody!:who@icon/we Welcome:doing@prop/balloons to:small the:small show:thing@bg/bigstage', '!');

export const d60: Day = {
  id: 'd60', n: 60, unit: 10, title: 'Your big show',
  recipe: [{ t: 'Who?', r: 'ask', pic: 'icon/who' }, { t: 'What?', r: 'ask', pic: 'icon/what' }, { t: 'Where?', r: 'ask', pic: 'icon/where' }, { t: 'Why?', r: 'ask', pic: 'icon/why' }],
  intro: 'Sixty days! Oh, my feathers! Today I am on a real stage! Come with me!',
  story: [],
  scene: {
    title: 'Hoot on the big stage', bg: 'bg/bigstage', cast: P.cast,
    actors: P.actors(prop('stars', 'prop/balloons', 50, 24, 96)),
    beats: [
      { do: 'sound', s: 'drum' },
      ...P.says('Ladies and gentlemen! Welcome to! Welcome to! Oh!', 'cheer'),
      ...P.leoComes(),
      ...P.leo('Hoot! What is it?'),
      ...P.says('So many people! I can’t say a word! My legs are like jelly!', 'wow'),
      ...P.leo('You? But you talk every day! You never stop!'),
      ...P.says('Yes! In the telephone! But not on a big stage!', 'wow'),
      ...P.leo('Don’t worry! We are going to help you!', 'jump'),
      ...P.turn('leo', 'leo-do/host'),
      { do: 'ask', voice: 'kid', look: 'leo', text: 'You are the star today! Take the microphone! Say hello to everybody!', s: welcome },
      { do: 'sound', s: 'yay' },
      ...P.show('stars'),
      ...P.says('Listen! They are clapping! For you!', 'cheer'),
      ...P.me('That was great! Were you scared?'),
      ...P.says('On your first day you said: I see a dog! And listen to you now!'),
      ...P.says('You ask, you explain, you tell stories! In English!', 'cheer'),
      ...P.me('And you, Hoot? Can you do it now?'),
      ...P.says('With you? Yes! Ladies and gentlemen! The big show!', 'cheer'),
      { do: 'sound', s: 'drum' },
    ],
  },
  chant: [cards[0].s, cards[2].s, cards[4].s, cards[10].s],
  cards,
  chat: [
    { q: 'We played together for sixty days! What did you like best?', art: 'icon/heart', hint: 'I liked the dinosaur and the rocket!', re: 'Me too! And I liked your voice best!',
      ideas: ['duo:people/dina-stand|sticker/rocket', 'leo-do/dance I liked the dancing!', 'people/muffin-stand I liked the funny monster!'] },
    { q: 'You can speak English! Who are you going to talk to?', art: 'icon/who', hint: 'I am going to talk to my teacher and my friends!', re: 'Yes! Talk, ask, and laugh! Then it grows and grows!',
      ideas: ['duo:people/rosie-stand|kids/sam-happy', 'duo:people/mum-stand|people/dad-stand I am going to talk to Mama and Papa!', 'people/nana-stand I am going to talk to Grandma!'] },
    { q: 'And now you ask me, my friend!', art: 'icon/ask', hint: 'Hoot, can we play again tomorrow?', re: 'Of course! Every day! I am always here for you!',
      ideas: ['quest:leo-do/play', 'quest:leo-do/dance Hoot, can we dance again?', 'quest:people/momo-stand Hoot, can I see my friends again?'] },
  ],
  world: P.world('bg/bigstage', ROOMY),
  flow: ['show', 'echo', 'build', 'talk', 'chat'],
  tip: 'Make a real show at home: a blanket is the curtain, a spoon is the microphone, and the grandparents are the guests, on the phone if they live far away. He asks everybody five questions. He did sixty days! Now let him pick any day again, and talk English with him for ten minutes every day. That is all it needs.',
  sticker: 'prop/mic',
};
