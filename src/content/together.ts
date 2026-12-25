import { S, ideasOf, text } from './build';
import { NUM } from './games';
import { H, K, both, by, rnd, shuffle, single, stop, type Game } from './special';
import type { Call, Episode, Sentence, Voice } from './types';

/*
 * The games of Days 41 to 50. Now he starts the talk himself: he makes wishes, has ideas, asks the questions,
 * calls his friends, describes and compares. src/games/Together.tsx plays them.
 */
export const TSAY = {
  wish: 'Now you are the genie! Rub the lamp, and a friend comes!',
  wishGive: 'What does your friend need? Tap it!',
  wishRub: 'Rub the lamp again!',
  wishOwn: 'And now you! What is your wish?',
  wishSay: 'Say it to the lamp!',
  abra: 'Abracadabra!',
  wishMore: 'You have one more wish!',
  wishMe: 'And me? Nobody asks me! Please ask me!',
  wishAsk: 'What do you want to do?',
  wishEnd: 'I want to dance with you!',
  thanks: 'Thank you!',
  ideas: 'I have an idea! Throw me the right thing!',
  ideasNow: 'And now your ideas! What can we do?',
  ideasMore: 'What can we do now?',
  ideasYes: ['Yes! Good idea!', 'Yes! Let’s do it!', 'Oh yes! I love it!'],
  ideasEnd: 'I am not bored! This is the best day!',
  hotel: 'My friends live here! Knock on a door and ask!',
  hotelNext: 'New question! Knock and ask!',
  hotelFound: 'You found somebody!',
  hotelAsk: 'Now my friends ask you!',
  hotelEnd: 'Everybody in the hotel likes you!',
  yesIDo: 'Yes, I do!',
  noIDont: 'No, I don’t!',
  meToo: 'Really? Me too!',
  okay: 'Oh! Okay!',
  clock: 'Listen, then turn the clock! Morning, day or night?',
  clockOwn: 'And now your day!',
  clockAsk: ['What do you do every morning?', 'And what do you do every day?', 'And what do you do every night?'],
  clockShow: 'This is your day! Listen!',
  clockEnd: 'What a great day!',
  phone: 'Ring, ring! Pick up the telephone!',
  phoneBye: 'Say bye, bye! And tap the red telephone!',
  phoneDial: 'Now you call a friend! Listen to the numbers, and tap them!',
  phoneEnd: 'Phew! No more calls! You are the best!',
};

/* ---------- Day 41: who comes out of the smoke, and what helps with the wish ---------- */
export const GIFTS: Record<string, { gift: string; who: string; voice: Voice }> = {
  fly: { gift: 'prop/airballoon', who: 'people/pingo', voice: 'penguin' },
  swim: { gift: 'bg/lake', who: 'people/coco', voice: 'croc' },
  sleep: { gift: 'home/bed', who: 'people/kobi', voice: 'koala' },
  dance: { gift: 'prop/speaker', who: 'people/polly', voice: 'parrot' },
  draw: { gift: 'school/crayon', who: 'people/tilly', voice: 'mouse' },
  read: { gift: 'sticker/book', who: 'people/drago', voice: 'dragon' },
  climb: { gift: 'sticker/tree', who: 'people/toto', voice: 'turtle' },
  football: { gift: 'sticker/ball', who: 'people/zuri', voice: 'zebra' },
  sing: { gift: 'prop/mic', who: 'people/hetty', voice: 'hippo' },
  pizza: { gift: 'food/pizza', who: 'people/bruno', voice: 'bear' },
  drive: { gift: 'sticker/car', who: 'people/ella', voice: 'mammoth' },
};

/* ---------- Day 42: what you need for an idea ---------- */
export const NEEDS: Record<string, string> = {
  football: 'sticker/ball', house: 'sticker/blocks', cake: 'food/egg', picture: 'school/crayon', book: 'sticker/book', picnic: 'prop/picnic', song: 'prop/mic', dance: 'prop/speaker', beach: 'sticker/boat',
};

/* ---------- Day 43: the guests of the monster hotel ---------- */
export const MONSTERS: Record<string, Voice> = {
  'monster/green': 'frog', 'monster/blue': 'bear', 'monster/pink': 'parrot', 'monster/orange': 'pig', 'monster/yellow': 'mouse', 'monster/red': 'troll',
};
const guests = Object.keys(MONSTERS);

/* ---------- Day 45: who is on the telephone ---------- */
export const CALLS: Call[] = [
  { who: 'people/jojo', voice: 'genie', hello: 'Hello! It is me, Jojo! I am in my lamp!', turn: { q: 'What do you want to do today?', art: 'sticker/lamp', hint: 'I want to play football!', re: 'Abracadabra! Look behind you! Surprise!',
    ideas: ['leo-do/kick', 'leo-do/swim I want to swim!', 'leo-do/icecream I want to eat ice cream!'] }, bye: 'Bye-bye! My lamp is hot!' },
  { who: 'people/gogo', voice: 'gorilla', hello: 'Hello. It is me, Gogo. I am so bored.', turn: { q: 'What can we do? Do you have an idea?', art: 'icon/idea', hint: 'Let’s make a cake!', re: 'Yes! Great idea! Come to my house!',
    ideas: ['leo-do/mix', 'leo-do/dance Let’s dance!', 'leo-do/hide Let’s play hide and seek!'] }, bye: 'Bye! I must eat now! I mean, cook!' },
  { who: 'people/muffin', voice: 'monster', hello: 'Hello! It is me, Muffin! I am looking for my sock!', turn: { q: 'Do you have my sock?', art: 'wash/sock', hint: 'No, I don’t! Sorry!', re: 'Oh! Look! It is on my foot!',
    ideas: ['no:wash/sock', 'duo:wash/sock|wash/sock Yes, I do! I have two socks!', 'duo:wash/sock|home/bed Look under the bed!'] }, bye: 'Bye! Sleep well!' },
  { who: 'people/rudi', voice: 'rooster', hello: 'Cock-a-doodle-doo! It is me, Rudi!', turn: { q: 'What do you do every morning?', art: 'icon/morning', hint: 'Every morning, I brush my teeth!', re: 'Great! And I shout cock-a-doodle-doo!',
    ideas: ['leo-do/brush', 'leo-do/breakfast Every morning, I eat my breakfast!', 'leo-do/dress Every morning, I get dressed!'] }, bye: 'Good night! I mean, good morning! Bye!' },
  { who: 'people/momo', voice: 'monkey', hello: 'Hello! It is me, Momo! I have six bananas!', turn: { q: 'Do you want a banana?', art: 'sticker/banana', hint: 'Yes, please! Thank you!', re: 'Oops! They are all in my tummy! Sorry!',
    ideas: ['sticker/banana', 'no:sticker/banana No, thank you!', 'many:2|sticker/banana Yes! Two bananas, please!'] }, bye: 'Bye! Bananas for everybody!' },
];
export const DIALS: (Call & { name: string; number: number[] })[] = [
  { name: 'Grandpa', number: [3, 1, 2], who: 'people/gpa', voice: 'grandpa', hello: 'Hello, hello! Who is it?', turn: { q: 'And how are you today?', art: 'people/gpa-laugh', hint: 'I am fine, thank you! And you?', re: 'I am great! I am sitting in my big chair!',
    ideas: ['leo-is/happy', 'leo-is/tired I am tired, Grandpa! And you?', 'leo-is/laugh I am very happy! And you?'] }, bye: 'Bye-bye, my friend! Call again!' },
  { name: 'Nana', number: [5, 2, 4], who: 'people/nana', voice: 'nana', hello: 'Hello, my dear! Who is it?', turn: { q: 'What did you eat today?', art: 'food/soup', hint: 'I ate soup and an apple!', re: 'Mmm! Very good! I made cookies for you!',
    ideas: ['duo:food/soup|sticker/apple', 'duo:food/bread|food/egg I ate bread and an egg!', 'sticker/banana I ate a banana!'] }, bye: 'Bye, my dear! A big kiss!' },
  { name: 'Mia', number: [1, 4, 3], who: 'people/mia', voice: 'girl', hello: 'Hi! Who is it?', turn: { q: 'What are you doing now?', art: 'icon/ask', hint: 'I am talking to you!', re: 'Ha ha! Me too!',
    ideas: ['now:prop/phone', 'now:leo-do/sit I am sitting on a chair!', 'now:leo-do/play I am playing a game!'] }, bye: 'Bye! See you in the park!' },
];
/** always the last call */
export const DINNER: Call = { who: 'people/mum', voice: 'mum', hello: 'Hello, my darling! It is Mum!', turn: { q: 'Dinner is ready! Are you coming?', art: 'food/soup', hint: 'Okay, Mum! I am coming!', re: 'Good! And bring your friend with the eight arms!',
    ideas: ['leo-do/run', 'leo-do/wash Yes, Mum! I wash my hands!', 'food/soup Yes, Mum! I am hungry!'] }, bye: 'See you soon!' };
export const HELLO = 'Hello! It is me, Leo!';
const callLines = (c: Call): [string, Voice][] => [...by([c.hello, c.turn.q, c.turn.re, c.bye], c.voice), ...ideasOf(c.turn).map((x): [string, Voice] => [x.text, 'kid'])];
const dialLine = (x: (typeof DIALS)[number]) => `Call ${x.name}!`;

export type Together = Extract<Episode, 'wish' | 'ideas' | 'hotel' | 'clock' | 'phone' | 'scope' | 'guess' | 'drop' | 'contest' | 'crown'>;
const WHENS = ['morning', 'day', 'night'];

const PLAY: Record<Exclude<Together, 'scope' | 'guess' | 'drop' | 'contest' | 'crown'>, Game> = {
  wish: {
    hoot: 'Look! A magic lamp!', caption: 'You are the genie!',
    build: (day) => {
      const l = shuffle(day.cards.filter((c) => GIFTS[c.thing!.name]));
      return {
        g: 'wish',
        rounds: l.slice(0, 3).map((c) => {
          const g = GIFTS[c.thing!.name];
          return { s: c.s, card: c.id, who: g.who, voice: g.voice, answer: c.id, options: shuffle([c, ...shuffle(l.filter((x) => x !== c)).slice(0, 2)]).map((x) => ({ id: x.id, art: GIFTS[x.thing!.name].gift })) };
        }),
        own: shuffle(day.cards).slice(0, 6).map(stop),
      };
    },
    lines: (d) => [
      ...by([TSAY.wish, TSAY.wishGive, TSAY.wishRub, TSAY.wishOwn, TSAY.wishSay, TSAY.abra, TSAY.wishMore, TSAY.wishMe, TSAY.wishEnd, TSAY.wishAsk], H(d)), [TSAY.wishAsk, K(d)],
      ...d.cards.flatMap((c): [string, Voice][] => { const g = GIFTS[c.thing!.name]; return [[text(c.s), K(d)], ...(g ? by([text(c.s), TSAY.thanks], g.voice) : [])]; }),
    ],
  },
  ideas: {
    hoot: 'Poor Gogo! He needs ideas!', caption: 'Good ideas!',
    build: (day) => {
      const l = shuffle(day.cards.filter((c) => NEEDS[c.thing!.name]));
      return {
        g: 'ideas',
        rounds: l.slice(0, 4).map((c) => ({ s: c.s, card: c.id, doing: stop(c).art, answer: c.id, options: shuffle([c, ...shuffle(l.filter((x) => x !== c)).slice(0, 2)]).map((x) => ({ id: x.id, art: NEEDS[x.thing!.name] })) })),
        own: shuffle(day.cards.filter((c) => !l.slice(0, 4).includes(c))).slice(0, 4).map(stop),
      };
    },
    lines: (d) => [...by([TSAY.ideas, TSAY.ideasNow, TSAY.ideasMore, ...TSAY.ideasYes, TSAY.ideasEnd], H(d)), ...d.cards.flatMap((c): [string, Voice][] => [[text(c.s), H(d)], [text(c.s), K(d)]])],
  },
  hotel: {
    hoot: 'Shh! The monster hotel!', caption: 'Knock, knock!',
    build: (day) => {
      const l = shuffle(day.cards.filter((c) => c.s.end === '?'));
      return {
        g: 'hotel',
        rounds: l.slice(0, 3).map((c) => { const three = shuffle(guests).slice(0, 3), yes = rnd(3); return { q: c.s, card: c.id, pic: stop(c).art, doors: three.map((who, i) => ({ who, yes: i === yes })) }; }),
        asks: l.slice(3, 6).map((c) => ({ q: c.s, card: c.id, pic: stop(c).art, who: asker(c.id) })),
      };
    },
    lines: (d) => [
      ...by([TSAY.hotel, TSAY.hotelNext, TSAY.hotelFound, TSAY.hotelAsk, TSAY.hotelEnd], H(d)), ...by([TSAY.yesIDo, TSAY.noIDont], K(d)),
      ...guests.flatMap((g) => by([TSAY.yesIDo, TSAY.noIDont, TSAY.meToo, TSAY.okay], MONSTERS[g])),
      ...d.cards.filter((c) => c.s.end === '?').flatMap((c): [string, Voice][] => [[text(c.s), K(d)], [text(c.s), MONSTERS[asker(c.id)]]]),
    ],
  },
  clock: {
    hoot: 'Tick, tock! Look at the big clock!', caption: 'Turn the clock!',
    build: (day) => {
      const lists = WHENS.map((w) => shuffle(day.cards.filter((c) => c.thing!.value === w)));
      const times = shuffle([0, 1, 2, rnd(3)]);
      const own = lists.map((l) => shuffle(l).slice(0, 3).map(stop));
      return { g: 'clock', rounds: times.map((when) => { const c = lists[when].pop()!; return { s: c.s, card: c.id, art: stop(c).art, when }; }), own };
    },
    lines: (d) => [...by([TSAY.clock, TSAY.clockOwn, ...TSAY.clockAsk, TSAY.clockShow, TSAY.clockEnd], H(d)), ...d.cards.flatMap((c): [string, Voice][] => [[text(c.s), H(d)], [text(c.s), K(d)]])],
  },
  phone: {
    hoot: 'Eight telephones! Help!', caption: 'Ring, ring! Hello!',
    build: () => ({ g: 'phone', calls: shuffle(CALLS).slice(0, 2), dial: DIALS[rnd(DIALS.length)], last: DINNER }),
    lines: (d) => [
      ...by([TSAY.phone, TSAY.phoneBye, TSAY.phoneDial, TSAY.phoneEnd], H(d)), ...DIALS.map((x): [string, Voice] => [dialLine(x), H(d)]), ...NUM.slice(1).map((n): [string, Voice] => [n, 'hoot']), [HELLO, 'kid'],
      ...[...CALLS, ...DIALS, DINNER].flatMap(callLines),
    ],
  },
};
export const callName = dialLine;
/** every question belongs to one monster, so it has one voice */
const asker = (id: string) => guests[[...id].reduce((n, ch) => n + ch.charCodeAt(0), 0) % guests.length];
/** "I want to" + what he likes to do */
export const wants = (what: string, art: string, end: Sentence['end'] = '.') => S(`I:who@icon/me want_to:doing@icon/want ${what}:doing@${art}`, end);

/* ---------- Day 46: what can be there ---------- */
export const LOOK: { one: string; many: string; art: string }[] = ['cat', 'dog', 'duck', 'cow', 'frog', 'bunny', 'bird', 'car'].map((n) => ({ one: n, many: n === 'bunny' ? 'bunnies' : `${n}s`, art: `sticker/${n}` }));
const PANORAMA = [['bg/kitchen', 'bg/garden', 'bg/bedroom'], ['bg/street', 'bg/beach', 'bg/farm'], ['bg/classroom', 'bg/park', 'bg/station'], ['bg/library', 'bg/snow', 'bg/livingroom']];
export const thereIs = (n: number, one: string, many: string, art: string, where = '', end: Sentence['end'] = '.') =>
  S(`There_${n > 1 ? 'are' : 'is'}:ask@icon/there ${n > 1 ? NUM[n] : 'a'}:${n > 1 ? `desc@many;${n}|icon/dot` : 'small'} ${n > 1 ? many : one}:who@${art}${where}`, end);
const isThere = (x: (typeof LOOK)[number]) => `Is there a ${x.one}?`;
const howMany = (x: (typeof LOOK)[number]) => `How many ${x.many} are there?`;
const YES_THERE = S('Yes,:ask@icon/yes there:who@icon/there is:doing', '!'), NO_THERE = S('No,:ask@icon/no there:who@icon/there isn’t:doing', '!');

/* ---------- Day 47: twelve faces ---------- */
type Look = 'long hair' | 'short hair' | 'curly hair' | 'red hair' | 'black hair' | 'glasses' | 'a hat' | 'a beard';
export const FACES: { id: string; she: boolean; has: Look[] }[] = [
  { id: 'who/w1', she: true, has: ['long hair', 'red hair'] }, { id: 'who/w2', she: true, has: ['long hair', 'black hair', 'glasses'] }, { id: 'who/w3', she: true, has: ['short hair', 'a hat'] }, { id: 'who/w4', she: true, has: ['long hair', 'curly hair', 'red hair', 'glasses'] },
  { id: 'who/w5', she: true, has: ['long hair', 'a hat'] }, { id: 'who/w6', she: true, has: ['short hair', 'black hair'] },
  { id: 'who/m1', she: false, has: ['long hair', 'black hair', 'a beard', 'a hat'] }, { id: 'who/m2', she: false, has: ['short hair', 'red hair', 'a beard'] }, { id: 'who/m3', she: false, has: ['a beard', 'glasses'] }, { id: 'who/m4', she: false, has: ['curly hair', 'black hair'] },
  { id: 'who/m5', she: false, has: ['short hair', 'glasses'] }, { id: 'who/m6', she: false, has: ['short hair', 'a hat'] },
];
/** a small picture for every feature */
const SIGN: Record<Look, string> = { 'long hair': 'who/w1', 'short hair': 'who/w6', 'curly hair': 'who/m4', 'red hair': 'who/m2', 'black hair': 'who/w2', glasses: 'sticker/glasses', 'a hat': 'sticker/hat', 'a beard': 'who/m1' };
export const hasIt = (she: boolean, what: Look, end: Sentence['end'] = '.') => S(`${she ? 'She' : 'He'}:who@${she ? 'kids/zoe-happy' : 'kids/sam-happy'} has:doing ${what.replace(/ /g, '_')}:thing@${SIGN[what]}`, end);
const HAS = [true, false].flatMap((she) => [...new Set(FACES.filter((f) => f.she === she).flatMap((f) => f.has))].map((what) => ({ she, what })));

/* ---------- Day 48: whose is it? ---------- */
export const OWNERS: Record<string, { art: string; voice: Voice }> = {
  Dad: { art: 'people/dad-stand', voice: 'dad' }, Mum: { art: 'people/mum-stand', voice: 'mum' }, Grandpa: { art: 'people/gpa-stand', voice: 'grandpa' }, Nana: { art: 'people/nana-stand', voice: 'nana' }, Mia: { art: 'people/mia-stand', voice: 'girl' }, Kiki: { art: 'people/kiki-stand', voice: 'coach' },
};
export const THINGS: [owner: string, thing: string, art: string][] = [
  ['Dad', 'glasses', 'sticker/glasses'], ['Dad', 'hat', 'sticker/hat'], ['Mum', 'keys', 'sticker/keys'], ['Mum', 'bag', 'prop/handbag'], ['Grandpa', 'teeth', 'prop/teeth'], ['Grandpa', 'clock', 'train/clock'],
  ['Nana', 'ring', 'prop/ring'], ['Nana', 'book', 'sticker/book'], ['Mia', 'doll', 'sticker/doll'], ['Mia', 'kite', 'sticker/kite'], ['Kiki', 'whistle', 'train/whistle'], ['Kiki', 'medal', 'prop/medal'],
];
export const isOf = (owner: string, thing: string, art: string, end: Sentence['end'] = '.') => S(`${/s$/.test(thing) || thing === 'teeth' ? 'These_are' : 'This_is'}:small@icon/this ${owner}’s:who@${OWNERS[owner].art} ${thing}:thing@${art}`, end);

/* ---------- Day 49: who is bigger? ---------- */
type Rival = [name: string, size: number];
export const RIVALS: { kind: 'big' | 'small' | 'fast' | 'slow' | 'tall'; win: Rival; lose: Rival }[] = [
  { kind: 'big', win: ['elephant', 44], lose: ['dog', 25] }, { kind: 'big', win: ['bus', 42], lose: ['car', 27] }, { kind: 'big', win: ['cow', 38], lose: ['duck', 18] },
  { kind: 'small', win: ['mouse', 14], lose: ['cat', 28] }, { kind: 'small', win: ['ladybird', 11], lose: ['frog', 25] },
  { kind: 'fast', win: ['rocket', 25], lose: ['car', 24] }, { kind: 'fast', win: ['bunny', 21], lose: ['snail', 19] }, { kind: 'fast', win: ['train', 28], lose: ['bus', 28] },
  { kind: 'slow', win: ['snail', 19], lose: ['duck', 19] }, { kind: 'slow', win: ['elephant', 33], lose: ['dog', 22] },
  { kind: 'tall', win: ['giraffe', 40], lose: ['lion', 28] }, { kind: 'tall', win: ['tree', 42], lose: ['bear', 27] },
];
export const MORE_THAN = { big: 'bigger', small: 'smaller', fast: 'faster', slow: 'slower', tall: 'taller' };
const a = (n: string) => (/^[aeiou]/.test(n) ? 'an' : 'a');
const Up = (t: string) => t[0].toUpperCase() + t.slice(1);
export const thanIs = (x: (typeof RIVALS)[number], end: Sentence['end'] = '.') =>
  S(`${Up(a(x.win[0]))}_${x.win[0]}:who@${x.win[0]} is:doing ${MORE_THAN[x.kind]}:desc@icon/more than:small ${a(x.lose[0])}_${x.lose[0]}:thing@${x.lose[0]}`, end);

/* ---------- Day 50: the biggest of all ---------- */
type Hero = [name: string, size: number, voice: Voice, noise: string];
const HERO: Record<string, Hero> = {
  elephant: ['elephant', 24, 'mammoth', 'Toot!'], lion: ['lion', 20, 'lion', 'Roar!'], mouse: ['mouse', 9, 'mouse', 'Squeak!'], dog: ['dog', 15, 'bear', 'Woof!'], cat: ['cat', 14, 'cat', 'Meow!'], duck: ['duck', 12, 'duck', 'Quack!'], cow: ['cow', 20, 'giant', 'Moo!'], frog: ['frog', 12, 'frog', 'Ribbit!'],
  giraffe: ['giraffe', 24, 'giraffe', 'Hello!'], zebra: ['zebra', 17, 'zebra', 'Hello!'], bunny: ['bunny', 13, 'bunny', 'Hop!'], snail: ['snail', 12, 'snail', 'Hello!'], ladybird: ['ladybird', 7, 'mouse', 'Bzz!'], bear: ['bear', 21, 'bear', 'Grrr!'],
  rocket: ['rocket', 17, 'alien', 'Zoom!'], car: ['car', 17, 'coach', 'Brumm!'], bus: ['bus', 24, 'hippo', 'Beep, beep!'],
};
export const HEROES: { kind: 'big' | 'small' | 'fast' | 'slow' | 'tall' | 'loud' | 'strong'; three: string[] }[] = [
  // the first one wins
  { kind: 'big', three: ['elephant', 'dog', 'cat'] }, { kind: 'big', three: ['bus', 'car', 'bunny'] }, { kind: 'small', three: ['ladybird', 'frog', 'cow'] }, { kind: 'small', three: ['mouse', 'lion', 'duck'] }, { kind: 'tall', three: ['giraffe', 'zebra', 'bunny'] },
  { kind: 'fast', three: ['rocket', 'car', 'cow'] }, { kind: 'fast', three: ['car', 'dog', 'duck'] }, { kind: 'slow', three: ['snail', 'dog', 'bunny'] }, { kind: 'loud', three: ['lion', 'cat', 'mouse'] }, { kind: 'loud', three: ['elephant', 'duck', 'frog'] }, { kind: 'strong', three: ['bear', 'bunny', 'duck'] },
];
export const MOST = { big: 'biggest', small: 'smallest', fast: 'fastest', slow: 'slowest', tall: 'tallest', loud: 'loudest', strong: 'strongest' };
export const mostIs = (x: (typeof HEROES)[number], end: Sentence['end'] = '!') => S(`The_${x.three[0]}:who@${x.three[0]} is:doing the_${MOST[x.kind]}:desc@crown`, end);
export const bestArt = (x: (typeof HEROES)[number]) => { const k = Math.max(...x.three.map((n) => HERO[n][1])); return `best:0|${x.three.map((n) => `sticker/${n}*${Math.round(16 + (HERO[n][1] / k) * 24)}`).join('|')}`; };

export const LSAY = {
  scope: 'My eyes are so bad! Move the window and look! Then tell me!',
  scopeNext: 'Dig, dig, dig! And where are we now? Look!',
  scopeTell: 'And now tell me everything! What is there?',
  scopeEnd: 'Wow! You have super eyes!',
  guess: 'I have a secret friend! Listen, and tap everybody it can be!',
  guessNext: 'One more secret friend!',
  guessFound: 'Yes! That is my friend!',
  guessYou: 'Now you! Pick a secret friend! I close my eyes!',
  guessTell: 'Ready! Tell me about your friend!',
  guessIs: 'Hmm! Is it this one?',
  guessSure: 'Really? Look again!',
  guessMore: 'Oh! Tell me more!',
  guessEnd: 'Hooray! You can tell it so well!',
  drop: 'I bring everything back! Tap, when I am over the right one!',
  dropMiss: 'That is not mine!',
  dropNext: 'And the next one!',
  dropTell: 'There is something in my nest! Whose is it?',
  dropEnd: 'My nest is empty! But I have so many friends!',
  contest: 'Who wins? Tap one! Then look!',
  contestGo: 'Ready, steady, go!',
  contestYes: 'You knew it!',
  contestNo: 'Oh! What a surprise!',
  contestEnd: 'What a great race day!',
  crown: 'Who gets my crown? Tap them, and look! Then take the crown, and put it on!',
  crownLook: 'Hmm! Look again!',
  crownEnd: 'And who is the best of all? It is you!',
};
const whoIs = (k: keyof typeof MORE_THAN) => `Who is ${MORE_THAN[k]}?`;
const whoMost = (k: keyof typeof MOST) => `Who is the ${MOST[k]}?`;
const LOOKING: Record<Extract<Together, 'scope' | 'guess' | 'drop' | 'contest' | 'crown'>, Game> = {
  scope: {
    hoot: 'It is so dark! Where are we?', caption: 'Look through the window!',
    build: (day) => {
      const cards = shuffle(day.cards);
      return {
        g: 'scope',
        scenes: shuffle(PANORAMA).slice(0, 2).map((bg, k) => {
          const l = shuffle(LOOK), many = [2 + rnd(2), 4 + rnd(2)];
          // two that are alone, two in groups, and one that is not there
          const things = shuffle([l[0], l[1], l[2], l[3]].map((x, i) => ({ x, n: i < 2 ? 1 : many[i - 2] })));
          const count = things.filter((t) => t.n > 1)[k % 2];
          const asks = shuffle([
            { s: YES_THERE, q: isThere(l[0]), n: 1, count: false }, { s: NO_THERE, q: isThere(l[4]), n: 0, count: false },
            { s: thereIs(count.n, count.x.one, count.x.many, count.x.art, '', '!'), q: howMany(count.x), n: count.n, count: true },
          ]).map((x, i) => ({ ...x, card: cards[k * 3 + i].id }));
          return { bg, things: things.map((t) => ({ art: t.x.art, n: t.n, s: thereIs(t.n, t.x.one, t.x.many, t.x.art, '', '!') })), asks };
        }),
      };
    },
    lines: (d) => [
      ...by([LSAY.scope, LSAY.scopeNext, LSAY.scopeTell, LSAY.scopeEnd], H(d)), [text(YES_THERE), K(d)], [text(NO_THERE), K(d)], ...single(YES_THERE), ...single(NO_THERE),
      ...LOOK.flatMap((x): [string, Voice][] => [[isThere(x), H(d)], [howMany(x), H(d)], ...[1, 2, 3, 4, 5].map((n) => thereIs(n, x.one, x.many, x.art, '', '!')).flatMap((s): [string, Voice][] => [[text(s), K(d)], ...single(s)])]),
    ],
  },
  guess: {
    hoot: 'Who is it? Look at all the faces!', caption: 'Who is it?',
    build: (day) => {
      const eight = shuffle([...shuffle(FACES.filter((f) => f.she)).slice(0, 4), ...shuffle(FACES.filter((f) => !f.she)).slice(0, 4)]);
      const fits = (she: boolean, w: Look) => eight.filter((f) => f.she === she && f.has.includes(w)).map((f) => f.id);
      /** two or three clues that leave exactly one face; the first one still fits several */
      const clues = (f: (typeof FACES)[number]) => {
        const l = shuffle(f.has).sort((x, y) => fits(f.she, y).length - fits(f.she, x).length), used: Look[] = [];
        let left = eight.map((x) => x.id);
        for (const w of l) { const next = left.filter((id) => fits(f.she, w).includes(id)); if (used.length && next.length === left.length) continue; used.push(w); left = next; if (left.length === 1) break; }
        return left.length === 1 && fits(f.she, used[0]).length > 1 ? used : null;
      };
      const good = shuffle(eight).map((f) => ({ f, c: clues(f) })).filter((x) => x.c);
      const cardOf = (she: boolean, w: Look) => day.cards.find((c) => c.thing!.name === `${she ? 'she' : 'he'} ${w}`)?.id ?? day.cards[0].id;
      const two = [good.find((x) => x.f.she), good.find((x) => !x.f.she)].filter((x) => !!x);
      return {
        g: 'guess', faces: eight.map((f) => ({ id: f.id, art: f.id, she: f.she, says: f.has.map((w) => hasIt(f.she, w)) })),
        rounds: shuffle(two).map(({ f, c }) => ({ id: f.id, clues: c!.map((w) => ({ s: hasIt(f.she, w), card: cardOf(f.she, w), fits: fits(f.she, w) })) })),
      };
    },
    lines: (d) => [
      ...by([LSAY.guess, LSAY.guessNext, LSAY.guessFound, LSAY.guessYou, LSAY.guessTell, LSAY.guessIs, LSAY.guessSure, LSAY.guessMore, LSAY.guessEnd], H(d)),
      ...HAS.flatMap((x) => both(d, hasIt(x.she, x.what))),
    ],
  },
  drop: {
    hoot: 'Look! A bird with a full nest!', caption: 'Bring it back!',
    build: (day) => {
      const l = shuffle(THINGS), rounds = l.slice(0, 5), names = Object.keys(OWNERS);
      const cardOf = (o: string, t: string) => day.cards.find((c) => c.thing!.name === `${o} ${t}`)!;
      return {
        g: 'drop',
        rounds: rounds.map(([o, t, art]) => ({ s: cardOf(o, t).s, card: cardOf(o, t).id, thing: art, owner: o, crowd: shuffle([o, ...shuffle(names.filter((x) => x !== o)).slice(0, 2)]).map((name) => ({ name, ...OWNERS[name] })) })),
        tell: l.slice(5, 7).map(([o, t, art]) => ({ name: `${o} ${t}`, art: `of:${OWNERS[o].art}|${art}`, s: cardOf(o, t).s, card: cardOf(o, t).id })),
      };
    },
    lines: (d) => [
      ...by([LSAY.drop, LSAY.dropNext, LSAY.dropTell, LSAY.dropEnd], H(d)), ...Object.values(OWNERS).flatMap((o) => by([TSAY.thanks, LSAY.dropMiss], o.voice)),
      ...d.cards.flatMap((c): [string, Voice][] => [[text(c.s), H(d)], [text(c.s), K(d)]]),
    ],
  },
  contest: {
    hoot: 'Who is faster? Who is bigger?', caption: 'Who wins?',
    build: (day) => {
      const l = shuffle(RIVALS), kinds = ['fast', 'big', 'tall', 'small', 'slow'] as const;
      return {
        g: 'contest',
        rounds: shuffle([...kinds]).map((k) => l.find((x) => x.kind === k)!).map((x) => {
          const two = shuffle([x.win, x.lose]).map(([name, size]) => ({ name, art: `sticker/${name}`, size }));
          return { kind: x.kind, q: whoIs(x.kind), two, win: two.findIndex((t) => t.name === x.win[0]), s: thanIs(x), card: day.cards.find((c) => c.s.id === thanIs(x).id)!.id };
        }),
      };
    },
    lines: (d) => [...by([LSAY.contest, LSAY.contestGo, LSAY.contestYes, LSAY.contestNo, LSAY.contestEnd, ...(Object.keys(MORE_THAN) as (keyof typeof MORE_THAN)[]).map(whoIs)], H(d)), ...RIVALS.map((x): [string, Voice] => [text(thanIs(x)), K(d)])],
  },
  crown: {
    hoot: 'A real king! And a golden crown!', caption: 'Who gets the crown?',
    build: (day) => {
      const l = shuffle(HEROES), kinds = shuffle(['big', 'small', 'fast', 'loud', shuffle(['tall', 'slow', 'strong'])[0]]);
      return {
        g: 'crown',
        rounds: kinds.map((k) => l.find((x) => x.kind === k)!).map((x) => {
          const three = shuffle(x.three).map((n) => ({ name: n, art: `sticker/${n}`, size: HERO[n][1], voice: HERO[n][2], noise: HERO[n][3] }));
          return { q: whoMost(x.kind), kind: x.kind, three, win: three.findIndex((t) => t.name === x.three[0]), s: mostIs(x), card: day.cards.find((c) => c.s.id === mostIs(x).id)!.id };
        }),
      };
    },
    lines: (d) => [
      ...by([LSAY.crown, LSAY.crownLook, LSAY.crownEnd, ...(Object.keys(MOST) as (keyof typeof MOST)[]).map(whoMost)], H(d)), ...HEROES.map((x): [string, Voice] => [text(mostIs(x)), K(d)]),
      ...[...new Set(HEROES.flatMap((x) => x.three))].map((n): [string, Voice] => [HERO[n][3], HERO[n][2]]),
    ],
  },
};

export const TOGETHER: Record<Together, Game> = { ...PLAY, ...LOOKING };
