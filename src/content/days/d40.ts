import { S } from '../build';
import { LEO_MUM } from '../practice';
import type { Beat, Card, Day, Sentence, World } from '../types';
import { d21 } from './d21';
import { d22 } from './d22';
import { d23 } from './d23';
import { d26 } from './d26';
import { d29 } from './d29';
import { d33 } from './d33';
import { d35 } from './d35';
import { d37 } from './d37';
import { d38 } from './d38';
import { d39 } from './d39';
import { ROOMY, prop } from './kit';

// Day 40 - the surprise party: every friend is here, and Leo speaks English.
const loose = (l: Card[]) => l.map((c) => ({ ...c, group: 'all', thing: { ...c.thing!, pair: undefined } }));
const can = (end: Sentence['end']) => S('I:who@icon/me can:doing@icon/yes speak:doing@owl/talk English:thing@sticker/book', end);
const world: World = {
  bg: 'bg/party', cast: LEO_MUM, spots: ROOMY,
  people: [
    { id: 'leo', art: 'people/leo-stand', x: 11, y: 97, size: 21, z: 5 },
    { id: 'mum', art: 'people/mum-stand', x: 90, y: 97, size: 29, z: 5 },
  ],
};
const says = (text: string): Beat[] => [{ do: 'pose', who: 'mum', art: 'people/mum-talk' }, { do: 'say', who: 'mum', voice: 'mum', text }, { do: 'pose', who: 'mum', art: 'people/mum-stand' }];
const owl = (text: string): Beat[] => [{ do: 'say', who: 'hoot', voice: 'hoot', text }];
const leo = (l: string | Sentence, pose = 'point'): Beat[] => [{ do: 'pose', who: 'leo', art: `people/leo-${pose}` }, typeof l === 'string' ? { do: 'say', who: 'leo', voice: 'kid', text: l } : { do: 'say', who: 'leo', voice: 'kid', s: l }, { do: 'pose', who: 'leo', art: 'people/leo-stand' }];
const friend = (id: string): Beat[] => [{ do: 'pose', who: 'guest', art: `people/${id}-cheer`, splash: true }];

export const d40: Day = {
  id: 'd40', n: 40, unit: 6, title: 'The big party',
  recipe: [{ t: 'I can', r: 'doing', pic: 'icon/yes' }, { t: 'speak', r: 'doing', pic: 'owl/talk' }, { t: 'English!', r: 'thing', pic: 'sticker/book' }],
  intro: 'Shh! Don’t tell Leo! Today is a very big surprise!',
  story: [],
  scene: {
    title: 'Surprise!', bg: 'bg/party', cast: LEO_MUM,
    actors: [
      { id: 'leo', art: 'people/leo-walk1', x: -12, y: 97, size: 21, z: 6 },
      { id: 'mum', art: 'people/mum-stand', x: 90, y: 97, size: 29, z: 5 },
      prop('guest', 'people/bruno-cheer', 49, 26, 98),
    ],
    beats: [
      ...owl('It is so quiet. Everybody is hiding. Shh!'),
      { do: 'move', who: 'leo', to: 11, walk: ['people/leo-walk1', 'people/leo-walk2'], end: 'people/leo-stand' },
      ...leo('Mama? Where is everybody?'),
      ...says('One! Two! Three!'),
      { do: 'show', who: 'guest', from: 'pop' },
      ...owl('Surprise!'),
      ...leo('Bruno! You are here!', 'jump'),
      ...friend('dilly'),
      ...owl('Dilly has five babies with her. One is in Leo’s hair again!'),
      ...friend('kobi'),
      ...leo('Kobi! You are awake!', 'jump'),
      ...friend('bao'),
      ...leo('Bao! Please don’t eat the cake! Not one bite!', 'wave'),
      ...friend('drago'),
      ...owl('Ha ha! Puff! Drago makes fire for the candles!'),
      ...says('Leo! Forty days ago, you knew only little words. And now?'),
      { do: 'hide', who: 'guest' },
      { do: 'ask', voice: 'mum', look: 'mum', text: 'Tell everybody! What can you do now?', s: can('!') },
      ...leo(can('!'), 'jump'),
      ...says('Hip, hip, hooray! Let the party begin!'),
    ],
  },
  chant: [d29.cards[2].s, d33.cards[0].s, d35.cards[0].s, d38.cards[0].s],
  cards: loose([...d29.cards.slice(0, 3), ...d33.cards.slice(0, 3), ...d35.cards.slice(0, 3), ...d37.cards.slice(0, 3), ...d38.cards.slice(0, 3)]),
  review: [d33.cards, d35.cards, loose(d37.cards), d38.cards],
  stops: d39.stops,
  guests: ([[d21, 1], [d22, 0], [d23, 0], [d26, 2], [d29, 1], [d33, 2], [d35, 1], [d37, 0], [d39, 0]] as [Day, number][]).map(([d, i]) => ({ art: `people/${d.scene!.cast!.host.id}`, voice: d.scene!.cast!.host.voice, turn: d.chat![i] })),
  world,
  flow: ['fish', 'judge', 'build', 'tale', 'party'],
  tip: 'He did it: forty days! Now keep English alive with ten minutes of real talk every day. Let him pick any old day and play it again, use "Talk with a friend" on the first page, and tell a story in turns at bedtime. Speak more than you correct, and celebrate long answers.',
  sticker: 'prop/trophy',
};
