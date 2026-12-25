import { S, solo } from '../build';
import { DID, didYou } from '../explain';
import type { Card, Day, Sentence } from '../types';
import { ROOMY, host, prop } from './kit';

// Day 56 - Inspector Biscuit looks for the cake thief: Did you eat the cake? No, I didn't!
const P = host('biscuit', 'hound', 26);
const WHY: Record<string, string> = {
  cake: 'The cake is gone! What do you ask me?', milk: 'The glass is empty! What do you ask me?', wall: 'Look at the wall! What do you ask me?',
  vase: 'Crash! The vase! What do you ask me?', ball: 'Where is your ball? What do you ask me?', hands: 'Look at my hands! So dirty! What do you ask me?',
};
const answer = (id: string, s: Sentence, ask: string, art: string): Card => ({ id, s, scene: solo(art, 'room', 'bob', 50), ask, group: 'answer', thing: { name: id, art, home: 'middle', value: id } });
const cards: Card[] = [
  ...DID.map((d): Card => ({
    id: `did-${d.name}`, s: didYou(d), scene: solo(`did:${d.art}`, 'room', 'bob', 50), ask: WHY[d.name], group: 'did',
    thing: { name: d.name, art: `did:${d.art}`, home: 'middle', value: d.name },
  })),
  answer('did-yes', S('Yes,:ask@icon/yes I:who@icon/me did:doing', '!'), 'Did you play today?', 'can:leo-do/play'),
  answer('did-no', S('No,:ask@icon/no I:who@icon/me didn’t:doing', '!'), 'Did you eat my shoes?', 'didnt:home/shoe'),
  answer('didnt-cake', S('I:who@icon/me didn’t:small@icon/no eat:doing@leo-do/eat the:small cake:thing@food/cake', '!'), 'Hey! Who ate the cake?', 'didnt:food/cake'),
  answer('was-garden', S('I:who@icon/me was:doing@icon/there in_the_garden:where@bg/garden'), 'It is hot! Where were you?', 'went:bg/garden|people/leo-wave'),
  answer('was-school', S('I:who@icon/me was:doing@icon/there at_school:where@bg/classroom'), 'It is morning! Where were you?', 'went:bg/classroom|people/leo-wave'),
  answer('was-bed', S('I:who@icon/me was:doing@icon/there in_bed:where@home/bed'), 'It is night! Where were you?', 'went:bg/bedroom|leo-do/sleep'),
];

export const d56: Day = {
  id: 'd56', n: 56, unit: 10, title: 'Did you eat the cake?',
  recipe: [{ t: 'Did', r: 'ask', pic: 'icon/ask' }, { t: 'you', r: 'who', pic: 'icon/you' }, { t: 'eat', r: 'doing', pic: 'leo-do/eat' }, { t: 'the cake?', r: 'thing', pic: 'food/cake' }],
  intro: 'Hmm! Hmm! Hmm! A detective is here! What is he looking for?',
  story: [],
  scene: {
    title: 'Who ate the cake?', bg: 'bg/bakery', cast: P.cast,
    actors: P.actors({ ...prop('plate', 'food/plate', 36, 17, 97), hidden: false }, prop('pippo', 'people/pippo-stand', 60, 23, 97), { ...prop('spot', 'sticker/choc', 92, 4.8, 75), z: 8 }),
    beats: [
      ...P.owl('Good morning! But where is the big cake?'),
      ...P.leoComes(),
      ...P.says('Stop! Nobody moves! I am Inspector Biscuit! Somebody ate the cake!', 'wow'),
      ...P.show('pippo'),
      ...P.other('pippo', 'pig', 'My cake! My beautiful chocolate cake!'),
      ...P.says('Leo! Did you eat the cake?'),
      ...P.leo('No, I didn’t! I was at school!'),
      ...P.says('Hmm! And you, Pippo? Did you eat the cake?'),
      ...P.other('pippo', 'pig', 'No, I didn’t! I was in bed!'),
      ...P.turn('leo', 'leo-do/lens'),
      ...P.me('Wait! What is that on your nose, Inspector?'),
      ...P.show('spot'),
      ...P.says('On my nose? Nothing! What is it?', 'wow'),
      { do: 'ask', voice: 'kid', look: 'leo', text: 'It is chocolate! Quick! What do we ask him?', s: didYou(DID[0]) },
      ...P.says('Me? No, I didn’t! I was in bed! Oh! Wait! I walk when I sleep!', 'wow'),
      ...P.other('pippo', 'pig', 'And you eat when you sleep, too!'),
      ...P.says('Then I must catch me! Hands up, Biscuit! Yes, sir!', 'cheer'),
      ...P.owl('And tonight, Pippo puts the cake under his bed!'),
    ],
  },
  chant: [cards[0].s, cards[7].s, cards[1].s, cards[6].s],
  cards,
  chat: [
    { q: 'I have some questions! Did you brush your teeth this morning?', art: 'leo-do/brush', hint: 'Yes, I did!', re: 'Aha! Open your mouth, please! Let me see!',
      ideas: ['can:leo-do/brush', 'didnt:leo-do/brush No, I didn’t! Sorry!', 'duo:leo-do/brush|people/dad-stand Yes, I did! With Papa!'] },
    { q: 'Where were you today? Tell me everything!', art: 'icon/where', hint: 'I was at school, and then I was in the park!', re: 'Hmm! Interesting! I will write it in my little book!',
      ideas: ['duo:bg/classroom|bg/park', 'bg/livingroom I was at home!', 'went:bg/shop|people/mum-stand I was at the shop with Mama!'] },
    { q: 'And now you are the detective! Ask me!', art: 'leo-do/lens', hint: 'Did you eat my banana?', re: 'Me? No, I didn’t! Okay! Yes, I did! Sorry!',
      ideas: ['quest:sticker/banana', 'quest:sticker/cookie Did you eat my cookie?', 'quest:sticker/keys Did you take my keys?'] },
  ],
  world: P.world('bg/bakery', ROOMY),
  flow: ['case', 'echo', 'build', 'talk', 'chat'],
  tip: 'Put an empty plate on the table with a few crumbs: "Somebody ate the biscuit!" He asks everybody in the family, one after the other: "Did you eat the biscuit?" "No, I didn’t! I was in the kitchen!" And of course there is something on somebody’s nose.',
  sticker: 'prop/lens',
};
