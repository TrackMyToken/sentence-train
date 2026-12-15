import { an, card, S, solo } from '../build';
import { LEO_MUM } from '../practice';
import type { Card, Cast, Day, SceneStory, World } from '../types';
import { d01 } from './d01';
import { d02 } from './d02';
import { d03 } from './d03';

// Day 4 - review at Leo's birthday party: "I see a…", "This is a…", "It is big / small."
const see = (n: string, pic = n, end: '.' | '!' = '.') => S(`I:who@icon/me see:doing@icon/eyes ${an(n)}:small ${n}:thing@${pic}`, end);
const thisIs = (n: string, pic = n, end: '.' | '!' = '.') => S(`This:who@icon/this is:doing ${an(n)}:small ${n}:thing@${pic}`, end);
const itIs = (size: 'big' | 'small', pic: string, end: '.' | '!' = '.') => S(`It:who@${pic} is:doing ${size}:desc@${size === 'big' ? 'elephant' : 'mouse'}`, end);

const DAD: Cast = {
  host: { id: 'dad', voice: 'dad', talk: 'people/dad-talk', stand: 'people/dad-stand' },
  kid: LEO_MUM.kid,
};

export const PARTY: World = {
  bg: 'bg/party',
  cast: DAD,
  people: [
    { id: 'leo', art: 'people/leo-stand', x: 13, y: 96, size: 22, z: 5 },
    { id: 'dad', art: 'people/dad-stand', x: 88, y: 96, size: 27, z: 4 },
  ],
  spots: {
    lawn: [{ x: 51, y: 97, size: 18, motion: 'bob' }, { x: 69, y: 92, size: 17, motion: 'bob' }, { x: 33, y: 92, size: 17, motion: 'bob' }],
    box: [{ x: 50, y: 96, size: 21 }],
  },
};

const story: SceneStory = {
  title: 'Leo’s birthday party',
  bg: 'bg/party',
  cast: DAD,
  actors: [
    { id: 'leo', art: 'people/leo-walk1', x: -12, y: 96, size: 22, z: 5 },
    { id: 'dad', art: 'people/dad-stand', x: 88, y: 96, size: 27, z: 4 },
    { id: 'mia', art: 'people/mia-stand', x: 120, y: 97, size: 21, z: 6 },
    { id: 'b1', art: 'sticker/balloon-red', x: 31, y: 44, size: 15, z: 2, hidden: true },
    { id: 'cake', art: 'sticker/cake', x: 46, y: 96, size: 30, z: 3, hidden: true },
    { id: 'giftbox', art: 'sticker/gift-closed', x: 48, y: 96, size: 19, z: 4, hidden: true },
    { id: 'cupcake', art: 'sticker/cupcake', x: 46, y: 96, size: 11, z: 4, hidden: true },
  ],
  beats: [
    { do: 'say', who: 'hoot', voice: 'hoot', text: 'Today is Leo’s birthday!' },
    { do: 'move', who: 'leo', to: 13, walk: ['people/leo-walk1', 'people/leo-walk2'], end: 'people/leo-stand' },
    { do: 'pose', who: 'dad', art: 'people/dad-cheer' },
    { do: 'say', who: 'dad', voice: 'dad', text: 'Happy birthday, Leo!' },
    { do: 'pose', who: 'dad', art: 'people/dad-stand' },
    { do: 'show', who: 'b1', from: 'top', motion: 'float' },
    { do: 'pose', who: 'leo', art: 'people/leo-point' },
    { do: 'say', who: 'leo', voice: 'kid', s: see('balloon', 'balloon-red', '!') },
    { do: 'pose', who: 'leo', art: 'people/leo-stand' },
    { do: 'pose', who: 'dad', art: 'people/dad-talk' },
    { do: 'show', who: 'cake', from: 'right' },
    { do: 'say', who: 'dad', voice: 'dad', text: 'Look at the cake!' },
    { do: 'pose', who: 'leo', art: 'people/leo-jump' },
    { do: 'say', who: 'leo', voice: 'kid', s: itIs('big', 'cake', '!') },
    { do: 'pose', who: 'leo', art: 'people/leo-stand' },
    { do: 'pose', who: 'dad', art: 'people/dad-stand' },
    { do: 'hide', who: 'cake' },
    { do: 'move', who: 'mia', to: 69, secs: 1.4, walk: ['people/mia-stand', 'people/mia-talk'], end: 'people/mia-talk' },
    { do: 'say', who: 'mia', voice: 'girl', text: 'Happy birthday! This is for you!' },
    { do: 'show', who: 'giftbox', from: 'pop' },
    { do: 'pose', who: 'mia', art: 'people/mia-stand' },
    { do: 'mystery', box: 'giftbox', openArt: 'sticker/gift-open', thing: { id: 'crown', art: 'sticker/crown', x: 48, y: 76, size: 16, motion: 'bob', z: 6 } },
    { do: 'pose', who: 'leo', art: 'people/leo-point' },
    { do: 'say', who: 'leo', voice: 'kid', s: thisIs('crown', 'crown', '!') },
    { do: 'pose', who: 'leo', art: 'people/leo-jump' },
    { do: 'say', who: 'leo', voice: 'kid', text: 'Thank you, Mia!' },
    { do: 'pose', who: 'leo', art: 'people/leo-stand' },
    { do: 'hide', who: 'giftbox' },
    { do: 'hide', who: 'crown' },
    { do: 'show', who: 'cupcake', from: 'pop', motion: 'bob' },
    { do: 'pose', who: 'dad', art: 'people/dad-talk' },
    { do: 'ask', voice: 'dad', look: 'dad', text: 'Now you! Look at the cupcake. Is it big or small?', s: itIs('small', 'cupcake') },
    { do: 'pose', who: 'dad', art: 'people/dad-cheer' },
    { do: 'pose', who: 'mia', art: 'people/mia-jump' },
    { do: 'clap', n: 4, gap: 320 },
    { do: 'say', who: 'hoot', voice: 'hoot', text: 'What a party! Let’s play!' },
  ],
};

const mk = (s: Card['s'], name: string, pic: string, ask: string, group: string, more: Partial<NonNullable<Card['thing']>> = {}): Card => ({
  ...card(s, solo(`sticker/${pic}`, 'meadow', 'bob', more.value === 'small' ? 20 : 46), ask, group),
  id: `party-${name.replace(/ /g, '-')}`,
  thing: { name, art: `sticker/${pic}`, home: 'lawn', ...more },
});
const SEE = 'What do you see?', THIS = 'What is this?', SIZE = 'Is it big or small?';

export const d04: Day = {
  id: 'd04',
  n: 4,
  unit: 1,
  title: 'Party time!',
  recipe: [
    { t: 'I see', r: 'doing', pic: 'icon/eyes' },
    { t: 'This is', r: 'who', pic: 'icon/this' },
    { t: 'big', r: 'desc', pic: 'sticker/elephant' },
    { t: 'small', r: 'desc', pic: 'sticker/mouse' },
  ],
  intro: 'It is party day! You know so many sentences now. Let’s use them all!',
  story: [],
  scene: story,
  chant: [see('cake'), thisIs('crown'), itIs('big', 'cake'), itIs('small', 'cupcake')],
  cards: [
    mk(see('cake'), 'cake', 'cake', SEE, 'party-see'),
    mk(see('balloon', 'balloon-blue'), 'balloon', 'balloon-blue', SEE, 'party-see'),
    mk(see('cookie'), 'cookie', 'cookie', SEE, 'party-see'),
    mk(see('cupcake'), 'cupcake', 'cupcake', SEE, 'party-see'),
    mk(thisIs('hat'), 'hat', 'hat', THIS, 'party-this'),
    mk(thisIs('crown'), 'crown', 'crown', THIS, 'party-this'),
    mk(thisIs('horn'), 'horn', 'horn', THIS, 'party-this'),
    mk(thisIs('present', 'gift-closed'), 'present', 'gift-closed', THIS, 'party-this'),
    mk(itIs('big', 'balloon-yellow'), 'big balloon', 'balloon-yellow', SIZE, 'party-size', { value: 'big', size: 25 }),
    mk(itIs('small', 'balloon-green'), 'small balloon', 'balloon-green', SIZE, 'party-size', { value: 'small', size: 7 }),
  ],
  /** the balloons carry things from Days 1-3 */
  review: [d01, d02, d03].map((d) => d.cards),
  world: PARTY,
  flow: ['pop', 'echo', 'mystery', 'build', 'judge', 'talk'],
  tip: 'Have a pretend party with toys. Hold things up and mix all three sentences: "I see a cup." "This is a hat." "It is big!" Ask: "What do you see?", "What is this?", "Is it big or small?"',
  sticker: 'sticker/cake',
};
