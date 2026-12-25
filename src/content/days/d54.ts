import { solo } from '../build';
import { WHENS, whenI } from '../explain';
import type { Card, Day } from '../types';
import { ROOMY, host } from './kit';

// Day 54 - Puffy the cloud is sad, because nobody likes rain: When it rains, I jump in the puddles!
const P = host('puffy', 'cloud', 30);
const cards = WHENS.map((w): Card => {
  const art = `when:${w.when}|${w.art}`;
  return {
    id: `when-${w.name}`, s: whenI(w), scene: solo(art, 'room', 'bob', 50), ask: `What do you do when ${w.is.replace('I am', 'you are')}?`, group: 'when',
    thing: { name: w.name, art, home: 'middle', value: w.name },
  };
});

export const d54: Day = {
  id: 'd54', n: 54, unit: 9, title: 'When it rains, I…',
  recipe: [{ t: 'When', r: 'ask', pic: 'icon/when' }, { t: 'it rains,', r: 'where', pic: 'icon/rain' }, { t: 'I', r: 'who', pic: 'icon/me' }, { t: 'jump', r: 'doing', pic: 'leo-do/puddle' }],
  intro: 'Up, up, up! Today we are high in the sky! Who makes the weather?',
  story: [],
  scene: {
    title: 'The sad cloud', bg: 'bg/weather', cast: P.cast,
    actors: P.actors(),
    beats: [
      ...P.owl('Rain, rain, rain! Ten days of rain! Who is doing that?'),
      ...P.leoComes(),
      ...P.turn('leo', 'leo-do/umbrella'),
      ...P.me('Hello, Cloud! Is that you?'),
      ...P.says('Yes! I am Puffy! When I am sad, I cry. And then it rains!', 'wow'),
      ...P.me('Oh no! Why are you sad?'),
      ...P.says('Everybody says: Rain, rain, go away! Nobody likes me!', 'wow'),
      ...P.leo('But I like rain! I love rain!', 'jump'),
      ...P.ask('You? Really? What do you do when it rains?', whenI(WHENS[0], '!')),
      { do: 'sound', s: 'whoosh' },
      ...P.turn('leo', 'leo-do/puddle'),
      ...P.me('Splash! Splash! It is so much fun!'),
      ...P.says('Ha ha ha! That tickles! Again, again!', 'cheer'),
      ...P.leo('And when it rains, the flowers can drink!'),
      ...P.says('Really? The flowers like me, too?', 'cheer'),
      ...P.turn('puffy', 'people/puffy-rainbow'),
      { do: 'sound', s: 'yay' },
      ...P.other('puffy', 'cloud', 'Oops! Look! When I am happy, I make this!'),
      ...P.owl('A rainbow! Now everybody looks up and says: Thank you, Puffy!'),
    ],
  },
  chant: [cards[0].s, cards[2].s, cards[4].s, cards[9].s],
  cards,
  chat: [
    { q: 'Look out of the window! What is the weather like today?', art: 'icon/sun', hint: 'It is hot, and the sun is shining!', re: 'Oh, really? That was not me! I am here with you!',
      ideas: ['icon/sun', 'icon/rain It is raining!', 'icon/wind It is windy!'] },
    { q: 'When I am sad, I cry! What do you do when you are sad?', art: 'leo-is/sad', hint: 'When I am sad, Mama hugs me!', re: 'That is so nice! Come here! A cloud hug! Oops! Now you are wet!',
      ideas: ['why:leo-is/sad|people/mum-stand', 'why:leo-is/sad|leo-do/hug When I am sad, I hug my teddy!', 'why:leo-is/sad|sticker/cookie When I am sad, I eat a cookie!'] },
    { q: 'And what do you do when you are happy?', art: 'leo-is/happy', hint: 'When I am happy, I jump and sing!', re: 'Me too! Jump, jump! Oops! Now it is snowing!',
      ideas: ['duo:leo-do/jump|leo-do/sing', 'leo-do/dance When I am happy, I dance!', 'leo-do/clap When I am happy, I clap my hands!'] },
  ],
  world: P.world('bg/weather', ROOMY),
  flow: ['weather', 'echo', 'build', 'talk', 'chat'],
  tip: 'Make the weather on his back: fingertips for rain, both hands for thunder, a warm stroke for the sun, a breath for the wind. He guesses and says what he does: "When it rains, I…!" Then ask the same about feelings: "What do you do when you are angry?"',
  sticker: 'people/puffy-rainbow',
};
