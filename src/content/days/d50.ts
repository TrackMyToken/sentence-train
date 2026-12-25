import { solo } from '../build';
import { HEROES, bestArt, mostIs } from '../together';
import type { Card, Day } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 50 - King Rory and the crown in the hole: The elephant is the biggest! The mouse is the smallest!
const P = host('rory', 'lion', 29);
const cards = HEROES.map((x): Card => ({
  id: `most-${x.kind}-${x.three[0]}`, s: mostIs(x, '.'), scene: solo(bestArt(x), 'room', 'bob', 50), ask: 'Who has the crown, and why? Tell me!', group: 'most',
  thing: { name: `${x.three[0]} ${x.kind}`, art: bestArt(x), home: 'middle', value: x.kind },
}));
const mouse = mostIs(HEROES.find((x) => x.three[0] === 'mouse')!);

export const d50: Day = {
  id: 'd50', n: 50, unit: 8, title: 'The biggest, the fastest',
  recipe: [{ t: 'The elephant', r: 'who', pic: 'sticker/elephant' }, { t: 'is', r: 'doing' }, { t: 'the biggest', r: 'desc', pic: 'sticker/crown' }],
  intro: 'Ta-ra! Ta-ra! Take off your hat! We are in a real palace!',
  story: [],
  scene: {
    title: 'The crown in the hole', bg: 'bg/palace', cast: P.cast,
    actors: P.actors(prop('ella', 'sticker/elephant', 43, 36, 97), { ...prop('crown', 'sticker/crown', 66, 12, 97), z: 7 }, { ...prop('tilly', 'people/tilly-cheer', 66, 13, 98), z: 6 }),
    beats: [
      ...P.leoComes(),
      ...P.says('I am King Rory! And I am the biggest!', 'cheer'),
      ...P.show('ella', 'left'),
      { do: 'say', who: 'ella', voice: 'mammoth', text: 'Excuse me, please! I am bigger than you!' },
      ...P.says('Oh! Okay! But I am the loudest! Listen! Roar!', 'cheer'),
      { do: 'sound', s: 'crack' },
      ...P.show('crown', 'top'),
      ...P.leo('Oh no! Your crown! It is rolling!'),
      { do: 'go', who: 'crown', x: 66, y: 126, secs: 0.8 },
      ...P.says('My crown! It is in the mouse hole! Who can help me?', 'wow'),
      { do: 'say', who: 'ella', voice: 'mammoth', text: 'Not me! I am the biggest!' },
      ...P.ask('We need somebody very small! Who is the smallest?', mouse),
      ...P.show('tilly'),
      { do: 'say', who: 'tilly', voice: 'mouse', text: 'I am the smallest! And I am here! One moment, please!' },
      { do: 'go', who: 'crown', x: 66, y: 74, secs: 0.8 },
      ...P.leo('Bravo, Tilly! She has the crown!', 'jump'),
      ...P.says('Thank you! Today you are the king!', 'cheer'),
      { do: 'say', who: 'tilly', voice: 'mouse', text: 'Me? Okay! Everybody gets cheese!' },
      { do: 'sound', s: 'yay' },
      ...P.owl('The smallest is the greatest today!'),
    ],
  },
  chant: [cards[0].s, cards[3].s, cards[5].s, cards[8].s],
  cards,
  chat: [
    { q: 'Who is the tallest in your family?', art: 'people/dad-stand', hint: 'Papa is the tallest!', re: 'Oh, no! Taller than the king?',
      ideas: ['people/dad-stand', 'people/mum-stand Mama is the tallest!', 'people/gpa-stand Grandpa is the tallest!'] },
    { q: 'And who is the funniest?', art: 'leo-is/laugh', hint: 'I am the funniest!', re: 'Ha ha ha! Yes! Come to my palace every day!',
      ideas: ['leo-is/laugh', 'people/dad-laugh Papa is the funniest!', 'kids/sam-happy My friend Sam is the funniest!'] },
    { q: 'What do you do best? Tell the king!', art: 'prop/trophy', hint: 'I can jump! I am the best!', re: 'Bravo! Here is a golden cup for you!',
      ideas: ['leo-do/jump', 'leo-do/sing I can sing! I am the best!', 'leo-do/run I can run! I am the fastest!'] },
  ],
  world: P.world('bg/palace', ROOMY),
  flow: ['echo', 'crown', 'build', 'talk', 'chat'],
  tip: 'Make a paper crown. At dinner somebody gets it every evening: "the fastest eater", "the funniest", "the loudest". He decides who, and he has to say why. Of course he wears it himself on most days.',
  sticker: 'sticker/crown',
};
