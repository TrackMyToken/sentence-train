import { solo } from '../build';
import { OWNERS, THINGS, isOf } from '../together';
import type { Card, Day } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 48 - Maggie the magpie took everything that shines: These are Dad's glasses! This is Mum's bag!
const P = host('maggie', 'magpie', 25);
const cards = THINGS.map(([owner, thing, art]): Card => {
  const p = `of:${OWNERS[owner].art}|${art}`;
  return {
    id: `of-${owner.toLowerCase()}-${thing}`, s: isOf(owner, thing, art), scene: solo(p, 'room', 'bob', 50), ask: 'I found it! But whose is it?', group: 'of',
    thing: { name: `${owner} ${thing}`, art: p, home: 'middle', value: owner },
  };
});

export const d48: Day = {
  id: 'd48', n: 48, unit: 8, title: 'Dad’s glasses',
  recipe: [{ t: 'This is', r: 'small', pic: 'icon/this' }, { t: 'Mum’s', r: 'who', pic: 'people/mum-stand' }, { t: 'bag', r: 'thing', pic: 'prop/handbag' }],
  intro: 'Everybody is looking for something today! Dad can’t read, and Mum can’t open the door!',
  story: [],
  scene: {
    title: 'The bird with the full nest', bg: 'bg/nest', cast: P.cast,
    actors: P.actors(prop('thing', 'sticker/glasses', 62, 17, 97), prop('gpa', 'people/gpa-talk', 36, 25, 98)),
    beats: [
      ...P.owl('Up in the tree there is a nest. It is full of beautiful things!'),
      ...P.leoComes(),
      ...P.says('Good morning! I am Maggie! Look at my things! They are all mine!', 'cheer'),
      ...P.show('thing'),
      ...P.leo('No, no! These are Dad’s glasses!'),
      ...P.says('But I found them! On his nose!'),
      ...P.turn('thing', 'sticker/keys'),
      ...P.leo('And these are Mum’s keys!', 'jump'),
      ...P.says('I found them too! In her bag!'),
      ...P.turn('thing', 'prop/teeth'),
      ...P.ask('And these? They are so white! Whose are they?', isOf('Grandpa', 'teeth', 'prop/teeth', '!')),
      ...P.show('gpa', 'left'),
      { do: 'say', who: 'gpa', voice: 'grandpa', text: 'Fank you, Leo! My teef!' },
      ...P.hide('thing'),
      { do: 'pose', who: 'gpa', art: 'people/gpa-laugh', splash: true },
      { do: 'say', who: 'gpa', voice: 'grandpa', text: 'Click! Aah! Thank you, Leo! Now I can eat my apple!' },
      ...P.says('And now my nest is empty. I am so sad.', 'wow'),
      ...P.turn('thing', 'prop/mirror'),
      ...P.show('thing'),
      ...P.leo('Here, Maggie! This is for you!'),
      ...P.says('For me? Oh! Who is that? What a beautiful bird!', 'cheer'),
      ...P.owl('Shh! Don’t tell her!'),
    ],
  },
  chant: [cards[0].s, cards[2].s, cards[4].s, cards[3].s],
  cards,
  chat: [
    { q: 'I love things that shine! What is there on your mum’s table?', art: 'sticker/keys', hint: 'There are Mama’s keys, and Mama’s ring!', re: 'Oh! Can I come and look? Only look!',
      ideas: ['duo:sticker/keys|prop/ring', 'sticker/glasses There are Mama’s glasses!', 'prop/phone There is Mama’s phone!'] },
    { q: 'What do you do when your toy is gone?', art: 'lost:sticker/teddy', hint: 'I look under the bed!', re: 'Good! And look up into the trees too!',
      ideas: ['home/bed', 'home/box I look in the box!', 'people/mum-stand I ask Mama!'] },
    { q: 'And now you ask me something!', art: 'icon/ask', hint: 'Can you fly?', re: 'Good question! Look! I open my wings, and off I go!',
      ideas: ['quest:people/maggie-cheer', 'went:bg/space|people/maggie-cheer Can you fly to the moon?', 'went:bg/castle|people/maggie-cheer Can you fly to the castle?'] },
  ],
  world: P.world('bg/nest', ROOMY),
  flow: ['echo', 'drop', 'build', 'talk', 'chat'],
  tip: 'Sort the clean washing together: "Whose is it?" – "This is Papa’s sock!" He carries it to the right person and says it once more there. Give him one thing wrong on purpose: "This is my shirt!" and put his tiny shirt on your head.',
  sticker: 'sticker/keys',
};
