import { solo } from '../build';
import { RULES, rule } from '../explain';
import type { Card, Day } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 53 - the ball is in the house of Hugo the giant, and he is sleeping: Don't run! You must be quiet!
const P = host('hugo', 'giant', 38);
const sign = (r: (typeof RULES)[number]) => `${r.must ? 'must' : 'no'}:${r.art}`;
const cards = RULES.map((r): Card => ({
  id: `rule-${r.name}`, s: rule(r), scene: solo(sign(r), 'room', 'bob', 50), ask: 'Look at the sign! What does it say?', group: r.must ? 'must' : 'dont',
  thing: { name: r.name, art: sign(r), home: 'middle', value: r.name },
}));
const shout = RULES.find((r) => r.name === 'shout')!;
const tilly = (text: string) => P.other('tilly', 'mouse', text);
const hugo = (text: string) => P.other('hugo', 'giant', text);

export const d53: Day = {
  id: 'd53', n: 53, unit: 9, title: 'Don’t run! You must…',
  recipe: [{ t: 'Don’t', r: 'ask', pic: 'icon/dont' }, { t: 'run!', r: 'doing', pic: 'leo-do/run' }, { t: 'You must', r: 'small', pic: 'icon/must' }, { t: 'be quiet!', r: 'desc', pic: 'leo-do/quiet' }],
  intro: 'Shh! Very quiet now! We are in a very, very big house!',
  story: [],
  scene: {
    title: 'The giant and the mouse', bg: 'bg/gianthouse', cast: P.cast,
    actors: [
      ...P.actors({ ...prop('ball', 'sticker/ball', 56, 9, 97), hidden: false }, { ...prop('tilly', 'people/tilly-stand', 38, 15, 97), z: 6 }).map((a) => (a.id === 'hugo' ? { ...a, art: 'people/hugo-sleep', x: 81, size: 42 } : a)),
    ],
    beats: [
      { do: 'sound', s: 'snore' },
      ...P.owl('Boing, boing! Leo’s ball is in the house of a giant!'),
      ...P.leoComes(),
      ...P.leo('There is my ball! I run, and I take it!'),
      ...P.show('tilly'),
      ...tilly('Stop! Don’t run! Look! He is sleeping!'),
      ...P.turn('leo', 'leo-do/quiet'),
      ...P.me('Oh! A giant! What must I do?'),
      ...tilly('You must walk slowly! And don’t touch his cookies!'),
      ...hugo('Mmm! My cookies! One hundred little cookies!'),
      ...P.me('Is he dangerous?'),
      ...tilly('Hugo? No! He is scared of me! Look! Squeak!'),
      { do: 'sound', s: 'crack' },
      ...P.turn('hugo', 'people/hugo-chair'),
      ...hugo('Aaah! A mouse! Help! Don’t bite me!'),
      ...tilly('Hugo! You must go to bed!'),
      ...hugo('Yes, Tilly! Good night, Tilly!'),
      ...P.turn('hugo', 'people/hugo-sleep'),
      { do: 'sound', s: 'snore' },
      { do: 'ask', voice: 'mouse', look: 'tilly', text: 'Leo wants to laugh and shout! Quick! What do you say?', s: rule(shout) },
      ...P.owl('A big giant, and a little mouse! And who is the boss?'),
    ],
  },
  chant: [cards[0].s, cards[1].s, cards[2].s, cards[6].s],
  cards,
  chat: [
    { q: 'I have rules in my house! What are the rules in your house?', art: 'icon/dont', hint: 'Don’t jump on the bed!', re: 'Oh! In my house, too! But I always forget!',
      ideas: ['no:home/bed', 'no:leo-do/shout Don’t shout!', 'no:leo-do/kick Don’t play football in the house!'] },
    { q: 'What must you do before you go to sleep?', art: 'icon/night', hint: 'I must brush my teeth!', re: 'Me too! And my bed is as long as a bus!',
      ideas: ['must:leo-do/brush', 'must:leo-do/wash I must wash my hands!', 'must:home/box I must put my toys in the box!'] },
    { q: 'I am scared of mice! What are you scared of?', art: 'leo-is/scared', hint: 'I am scared of the dark!', re: 'Don’t be scared! Call me! I am very, very big!',
      ideas: ['duo:leo-is/scared|icon/night', 'duo:leo-is/scared|sticker/spider I am scared of spiders!', 'duo:leo-is/scared|sticker/dog I am scared of big dogs!'] },
  ],
  world: P.world('bg/gianthouse', ROOMY),
  flow: ['whisper', 'echo', 'build', 'talk', 'chat'],
  tip: 'For five minutes he is the boss of the house, and you do only what he says: "Don’t sit! You must hop!" Forget it on purpose and do it wrong, so he has to repeat it. Then draw two signs together and hang them on his door.',
  sticker: 'people/hugo-cheer',
};
