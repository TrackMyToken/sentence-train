import { S, text } from './build';
import { NUM } from './games';
import { MUM, scene } from './practice';
import type { Beat, Card, Day, Episode, GameData, Patient, Reply, SceneStory, Sentence, Thing, Turn, Voice, World } from './types';

/*
 * The one-of-a-kind games of Days 26 to 40. Listening gets shorter and talking gets longer:
 * asking in a shop, answering friends, telling a trip, reading the news, making up a story.
 * Each game has a title for the owl, a builder and the list of its lines; src/games/More.tsx plays them.
 */
const rnd = (n: number) => Math.floor(Math.random() * n);
const shuffle = <T,>(a: T[]) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export const MSAY = {
  mine: 'Everything is in one basket! Listen! Whose is it?',
  museum: 'Listen! Is it near, or far away?',
  snow: 'Which snowball? Listen!',
  snowEnd: 'Look! Our snowman can dance!',
  shop: 'Hello! What do you want to buy?',
  shopNow: 'Now you ask me!',
  here: 'Here you are!',
  coins: (n: number) => `${NUM[n][0].toUpperCase()}${NUM[n].slice(1)} coin${n > 1 ? 's' : ''}, please!`,
  thanks: 'Thank you!',
  welcome: 'You’re welcome!',
  shopMore: 'What else do you want?',
  shopEnd: 'What a full bag! Bye, bye! See you tomorrow!',
  shadow: 'Look at the shadow! Ask me!',
  shadowTurn: 'Now it’s my turn to ask!',
  yes: 'Yes, it is!',
  no: 'No, it isn’t!',
  reply: 'Friends are flying by! What do you say to them?',
  replyNow: 'Now you say it!',
  replyEnd: 'We are so high! I can touch the sun!',
  album: 'Look at my photos! Is it now, or yesterday?',
  albumEnd: 'Look at our album! Tap a photo!',
  trip: 'Listen! I will tell you about my trip!',
  tripFree: 'Now it is your trip! Where did you go?',
  tripAte: 'What did you eat?',
  tripSaw: 'And what did you see?',
  tripTell: 'Tell me all about your trip!',
  tripEnd: 'What a wonderful trip!',
  news: 'Three! Two! One! You are on TV! What did you do?',
  newsNext: 'And what else did you do?',
  newsShow: 'And now, the news!',
  newsEnd: 'Bravo! You are a star!',
  crystal: 'Rub the crystal balls and look inside!',
  time: 'Listen, then pull the big lever!',
  timeFree: 'Now you are the driver! Pick a picture, then pull the lever!',
  timeNow: 'Now you say it!',
  doctor: 'You are the doctor today! What can help?',
  doctorEnd: 'Everybody is happy! You are the best doctor!',
  order: 'Oh dear! The pictures are mixed up!',
  order1: 'What is first?',
  order2: 'And then?',
  order3: 'And last?',
  orderFilm: 'Look! It is a film!',
  orderTell: 'Now you tell me! First, then, last!',
  orderEnd: 'Bravo! Now I know it!',
  tale: 'Let’s make a new book! Who is in our story?',
  tale2: 'Where did it live?',
  tale3: 'What did it see one day?',
  tale4: 'And what did they do?',
  taleEnd: 'The end! What a beautiful story!',
  taleTell: 'Now you tell the story! I will listen!',
  talePlay: 'And this is your own book! Listen!',
  party: 'All your friends are here! They want to talk with you!',
  partyWish: 'Make a wish! Now blow, blow, blow!',
  partyEnd: 'Hooray! You can speak English!',
};
/** "This is my hat!" said by the host is "This is your hat!" for Leo */
const mineLine = (who: 'leo' | 'host', n: string) => `This is ${who === 'leo' ? 'your' : 'my'} ${n}!`;

/* ---------- friends in the sky: the first answer is the right one ---------- */
export const REPLIES: Reply[] = [
  { who: 'people/dilly', voice: 'duck', say: 'Good morning!', replies: [['Good morning!', '☀️'], ['Yes, it is!', '👍'], ['I have a pencil!', '✏️']] },
  { who: 'people/bolt', voice: 'robot', say: 'Hello! How are you?', replies: [['I am fine, thank you!', '😊'], ['It is a boat!', '⛵'], ['Good night!', '🌙']] },
  { who: 'people/kobi', voice: 'koala', say: 'Can I have a cookie, please?', pic: 'sticker/cookie', replies: [['Here you are!', '🍪'], ['I am four!', '4️⃣'], ['Good morning!', '☀️']] },
  { who: 'people/pingo', voice: 'penguin', say: 'Thank you for the hat!', pic: 'sticker/hat', replies: [['You’re welcome!', '🤗'], ['No, it isn’t!', '👎'], ['Good night!', '🌙']] },
  { who: 'people/taro', voice: 'tiger', say: 'Look! Is it a dog?', pic: 'do/cat', replies: [['No, it isn’t! It is a cat!', '🐱'], ['Here you are!', '🍪'], ['I am fine, thank you!', '😊']] },
  { who: 'people/zib', voice: 'alien', say: 'Beep! What is your name?', replies: [['My name is Leo!', '👦'], ['You’re welcome!', '🤗'], ['Yes, please!', '👍']] },
  { who: 'people/dina', voice: 'dino', say: 'Boo hoo! I am so sad!', replies: [['Don’t cry! I can help!', '💛'], ['Good morning!', '☀️'], ['It is a boat!', '⛵']] },
  { who: 'people/hetty', voice: 'hippo', say: 'Do you want some cake?', pic: 'food/cake', replies: [['Yes, please!', '😋'], ['My name is Leo!', '👦'], ['It is a boat!', '⛵']] },
  { who: 'people/ollie', voice: 'otter', say: 'Oops! I am so sorry!', replies: [['It’s okay!', '👌'], ['I am four!', '4️⃣'], ['Good night!', '🌙']] },
];
/** always the last one */
export const BYE: Reply = { who: 'people/toto', voice: 'turtle', say: 'Bye, bye, Leo! See you!', replies: [['Goodbye! See you!', '👋'], ['Here you are!', '🍪'], ['Yes, it is!', '👍']] };

/* ---------- the doctor's patients ---------- */
export const CURES: Thing[] = [
  { name: 'soup', art: 'food/soup' }, { name: 'blanket', art: 'cure/blanket' }, { name: 'bed', art: 'home/bed' }, { name: 'toothbrush', art: 'cure/toothbrush' }, { name: 'plaster', art: 'cure/plaster' },
  { name: 'tools', art: 'cure/tools' }, { name: 'ice cream', art: 'food/icecream' }, { name: 'torch', art: 'prop/torch' }, { name: 'water', art: 'cure/water' }, { name: 'umbrella', art: 'cure/umbrella' },
];
export const PATIENTS: Patient[] = [
  { who: 'people/bruno', voice: 'bear', why: 'I am hungry because I didn’t eat!', cure: 'soup', give: 'Here is some soup!', thanks: 'Mmm! Thank you, doctor!' },
  { who: 'people/hopper', voice: 'frog', why: 'I am cold because I played in the snow!', cure: 'blanket', give: 'Here is a warm blanket!', thanks: 'Ah! So warm! Thank you!' },
  { who: 'people/polly', voice: 'parrot', why: 'I am tired because I danced all night!', cure: 'bed', give: 'Go to bed! Sleep well!', thanks: 'Good night, doctor!' },
  { who: 'people/coco', voice: 'croc', why: 'My teeth hurt because I ate ten cookies!', cure: 'toothbrush', give: 'Here is a toothbrush!', thanks: 'Look! White teeth! Thank you!' },
  { who: 'people/lolly', voice: 'bunny', why: 'My foot hurts because I jumped on a rock!', cure: 'plaster', give: 'Here is a plaster!', thanks: 'I can jump again! Thank you!' },
  { who: 'people/zib', voice: 'alien', why: 'I am sad because my rocket is broken!', cure: 'tools', give: 'Let’s fix it!', thanks: 'Beep, boop! It can fly! Thank you!' },
  { who: 'people/pippo', voice: 'pig', why: 'I am hot because I cooked all day!', cure: 'ice cream', give: 'Here is an ice cream!', thanks: 'Yummy! So cold! Thank you!' },
  { who: 'people/tilly', voice: 'mouse', why: 'I am scared because it is dark!', cure: 'torch', give: 'Here is a light!', thanks: 'Now I can see! Thank you!' },
  { who: 'people/gus', voice: 'goat', why: 'I am thirsty because I ran and ran!', cure: 'water', give: 'Here is some water!', thanks: 'Glug, glug! Thank you!' },
  { who: 'people/rocky', voice: 'raccoon', why: 'I am wet because it is raining!', cure: 'umbrella', give: 'Here is an umbrella!', thanks: 'No more rain! Thank you!' },
];

/* ---------- builders ---------- */
interface Game { hoot: string; caption: string; build: (day: Day) => GameData; lines: (day: Day) => [string, Voice][] }
type More = Extract<Episode, 'mine' | 'museum' | 'snow' | 'shop' | 'shadow' | 'reply' | 'album' | 'trip' | 'news' | 'crystal' | 'time' | 'doctor' | 'order' | 'tale' | 'party'>;

/** hear a sentence, pick one of three pictures; the lists of a review day take turns */
function pick3(day: Day, rounds: number) {
  const lists = (day.review ?? [day.cards]).map((l) => shuffle(l));
  return Array.from({ length: rounds }, (_, i) => {
    const l = lists[i % lists.length], c = l.pop()!;
    const pool = (day.review ?? [day.cards])[i % lists.length].filter((x) => x.s.id !== c.s.id);
    const twin = c.thing!.pair ? pool.find((x) => x.thing!.pair === c.thing!.pair) : undefined;
    const wrong = [twin, ...shuffle(pool.filter((x) => x !== twin))].filter((x): x is Card => !!x).slice(0, 2);
    return { s: c.s, card: c.id, answer: c.id, options: shuffle([c, ...wrong]).map((x) => ({ id: x.id, art: x.thing!.art })) };
  });
}
const H = (d: Day) => d.world!.cast.host.voice;
const K = (d: Day) => d.world!.cast.kid.voice;
const both = (d: Day, s: Sentence): [string, Voice][] => [[text(s), H(d)], [text(s), K(d)]];

export const MORE: Record<More, Game> = {
  mine: {
    hoot: 'Washing day! So many clothes!', caption: 'My or your?',
    build: (day) => {
      const half = (w: string) => shuffle(day.cards.filter((c) => c.thing!.value!.startsWith(w)));
      const my = half('my'), your: Card[] = [];
      for (const c of half('your')) if (!my.slice(0, 3).some((x) => x.thing!.pair === c.thing!.pair)) your.push(c);
      return {
        g: 'mine', host: day.world!.cast.host.stand,
        rounds: shuffle([...my.slice(0, 3), ...your.slice(0, 3)]).map((c) => {
          const who = c.thing!.value!.startsWith('my') ? 'leo' as const : 'host' as const;
          return { s: c.s, card: c.id, say: mineLine(who, c.thing!.pair!), art: c.thing!.art.split('|')[1], who };
        }),
      };
    },
    lines: (d) => [[MSAY.mine, H(d)], ...d.cards.flatMap((c): [string, Voice][] => [[mineLine('leo', c.thing!.pair!), H(d)], [mineLine('host', c.thing!.pair!), H(d)], [text(c.s), K(d)]])],
  },
  museum: {
    hoot: 'Shh! We are in the museum!', caption: 'Near, or far?',
    build: (day) => {
      const names = shuffle([...new Set(day.cards.map((c) => c.thing!.pair!))]);
      const art = (n: string) => day.cards.find((c) => c.thing!.pair === n)!.thing!.art.split(':')[1];
      const start = rnd(2);
      return {
        g: 'museum',
        rounds: names.slice(0, 5).map((name, i) => {
          const far = (i + start) % 2 === 0;
          const c = day.cards.find((x) => x.thing!.value === `${far ? 'far' : 'near'} ${name}`)!;
          // the same three things stand near and far: only "this" or "that" tells them apart
          const three = [name, ...shuffle(names.filter((n) => n !== name)).slice(0, 2)].map((n) => ({ name: n, art: art(n) }));
          return { s: c.s, card: c.id, name, far, front: shuffle(three), back: shuffle(three) };
        }),
      };
    },
    lines: (d) => [[MSAY.museum, H(d)], ...d.cards.flatMap((c) => both(d, c.s))],
  },
  snow: {
    hoot: 'Let’s make a snowman!', caption: 'Make a snowman!',
    build: (day) => ({ g: 'snow', rounds: pick3(day, 5) }),
    lines: (d) => [[MSAY.snow, H(d)], [MSAY.snowEnd, H(d)], ...(d.review ?? [d.cards]).flat().flatMap((c) => both(d, c.s))],
  },
  shop: {
    hoot: 'Ding, dong! The shop is open!', caption: 'Let’s go shopping!',
    build: (day) => ({ g: 'shop', shelf: shuffle(day.shelf!).slice(0, 6), buy: 3 }),
    lines: (d) => [
      ...[MSAY.shop, MSAY.shopNow, MSAY.here, MSAY.welcome, MSAY.shopMore, MSAY.shopEnd, ...[1, 2, 3].map(MSAY.coins)].map((t): [string, Voice] => [t, H(d)]),
      [MSAY.thanks, K(d)], ...[1, 2, 3].map((n): [string, Voice] => [NUM[n], 'hoot']), ...d.shelf!.map((x): [string, Voice] => [text(x.s), K(d)]),
    ],
  },
  shadow: {
    hoot: 'The lights go out! What is it?', caption: 'What is the shadow?',
    build: (day) => {
      const all = shuffle(day.cards);
      return {
        g: 'shadow',
        rounds: all.slice(0, 5).map((c, i) => {
          const opt = (x: Card) => ({ name: x.thing!.value!, art: x.thing!.art.split(':')[1], q: x.s });
          const wrong = shuffle(all.filter((x) => x !== c));
          const me = opt(c);
          const right = i === 1 ? false : i === 3 ? true : rnd(2) === 0;
          return { card: c.id, name: me.name, art: me.art, is: itIsA(me.name, me.art), turn: i % 2 ? 'host' as const : 'child' as const, right, q: right ? c.s : wrong[0].s, options: shuffle([me, ...wrong.slice(0, 2).map(opt)]) };
        }),
      };
    },
    lines: (d) => [[MSAY.shadow, H(d)], [MSAY.shadowTurn, H(d)], ...[MSAY.yes, MSAY.no].flatMap((t): [string, Voice][] => [[t, H(d)], [t, K(d)]]), ...d.cards.flatMap((c): [string, Voice][] => [...both(d, c.s), [text(itIsA(c.thing!.value!, c.thing!.art)), K(d)]])],
  },
  reply: {
    hoot: 'Up, up, up we go!', caption: 'What do you say?',
    build: () => ({ g: 'reply', rounds: [...shuffle(REPLIES).slice(0, 3), BYE] }),
    lines: (d) => [[MSAY.reply, H(d)], [MSAY.replyNow, H(d)], [MSAY.replyEnd, H(d)], ...[...REPLIES, BYE].flatMap((r): [string, Voice][] => [[r.say, r.voice], ...r.replies.map(([t]): [string, Voice] => [t, K(d)])])],
  },
  album: {
    hoot: 'Old photos! Let’s look!', caption: 'Now, or yesterday?',
    build: (day) => {
      const pairs = shuffle([...new Set(day.cards.map((c) => c.thing!.pair!))]).slice(0, 5);
      const start = rnd(2);
      return {
        g: 'album',
        rounds: pairs.map((p, i) => {
          const wasIt = (i + start) % 2 === 0;
          const c = day.cards.find((x) => x.thing!.pair === p && x.thing!.art.startsWith(wasIt ? 'was:' : 'now:'))!;
          return { s: c.s, card: c.id, art: c.thing!.art.split(':')[1], past: wasIt };
        }),
      };
    },
    lines: (d) => [[MSAY.album, H(d)], [MSAY.albumEnd, H(d)], ...d.cards.map((c): [string, Voice] => [text(c.s), K(d)])],
  },
  trip: {
    hoot: 'Pack your bag! We are going on a trip!', caption: 'Tell me about your trip!',
    build: (day) => {
      const stops = day.stops!.map((l) => shuffle(l));
      return { g: 'trip', stops: stops.map((l) => l.slice(0, 3)), host: stops.map((l) => l[rnd(3)]) };
    },
    lines: (d) => [
      ...[MSAY.trip, MSAY.tripFree, MSAY.tripAte, MSAY.tripSaw, MSAY.tripTell, MSAY.tripEnd].map((t): [string, Voice] => [t, H(d)]),
      ...d.stops!.flat().flatMap((x) => both(d, x.s)),
    ],
  },
  news: {
    hoot: 'Lights! Camera! Action!', caption: 'You are on TV!',
    build: (day) => {
      const lists = (day.review ?? [day.cards]).map((l) => shuffle(l.filter((c) => !c.thing!.art.startsWith('now:'))));
      return { g: 'news', rounds: [0, 1, 2].map((i) => lists[i % lists.length].pop()!).map((c) => ({ s: c.s, card: c.id, art: c.thing!.art })) };
    },
    lines: (d) => [...[MSAY.news, MSAY.newsNext, MSAY.newsShow, MSAY.newsEnd].map((t): [string, Voice] => [t, H(d)]), ...(d.review ?? [d.cards]).flat().map((c): [string, Voice] => [text(c.s), K(d)])],
  },
  crystal: {
    hoot: 'Magic! What is in the crystal ball?', caption: 'What will you do?',
    build: (day) => ({ g: 'crystal', rounds: pick3(day, 4).map((r) => { const t = day.cards.find((c) => c.id === r.card)!.thing!; return { ...r, say: t.find!, options: r.options.map((o) => ({ ...o, art: o.art.split(':')[1] })) }; }) }),
    lines: (d) => [[MSAY.crystal, H(d)], ...d.cards.flatMap((c): [string, Voice][] => [[c.thing!.find!, H(d)], [text(c.s), K(d)]])],
  },
  time: {
    hoot: 'The time machine! Hold on!', caption: 'Pull the lever!',
    build: (day) => {
      const t = shuffle(day.times!);
      const whens = shuffle([0, 1, 2, rnd(3), rnd(3)]);
      return {
        g: 'time',
        rounds: whens.map((when, i) => { const x = t[i % t.length]; return { s: x.all[when].s, card: x.all[when].id, art: x.art, when }; }),
        free: shuffle(t).slice(0, 3).map((x) => ({ art: x.art, all: x.all.map((c) => c.s) })),
      };
    },
    lines: (d) => [[MSAY.time, H(d)], [MSAY.timeFree, H(d)], [MSAY.timeNow, H(d)], ...d.times!.flatMap((x) => x.all.map((c): [string, Voice] => [text(c.s), K(d)]))],
  },
  doctor: {
    hoot: 'Knock, knock! Who is sick?', caption: 'You are the doctor!',
    build: () => ({ g: 'doctor', patients: shuffle(PATIENTS).slice(0, 5), cures: CURES }),
    lines: (d) => [[MSAY.doctor, H(d)], [MSAY.doctorEnd, H(d)], ...PATIENTS.flatMap((p): [string, Voice][] => [[p.why, p.voice], [p.thanks, p.voice], [p.give, K(d)]])],
  },
  order: {
    hoot: 'First, then, last!', caption: 'First, then, last!',
    build: (day) => ({ g: 'order', rounds: shuffle(day.orders!).slice(0, 3) }),
    lines: (d) => [...[MSAY.order, MSAY.order1, MSAY.order2, MSAY.order3, MSAY.orderFilm, MSAY.orderTell, MSAY.orderEnd].map((t): [string, Voice] => [t, H(d)]), ...d.orders!.flat().map((x): [string, Voice] => [text(x.s), K(d)])],
  },
  tale: {
    hoot: 'Once upon a time!', caption: 'Make your own story!',
    build: (day) => ({ g: 'tale', pages: day.stops! }),
    lines: (d) => [...[MSAY.tale, MSAY.tale2, MSAY.tale3, MSAY.tale4, MSAY.taleEnd, MSAY.taleTell, MSAY.talePlay].map((t): [string, Voice] => [t, H(d)]), ...d.stops!.flat().flatMap((x) => both(d, x.s))],
  },
  party: {
    hoot: 'It is your big day!', caption: 'The big party!',
    build: (day) => ({ g: 'party', guests: shuffle(day.guests!).slice(0, 4) }),
    lines: (d) => [[MSAY.party, H(d)], [MSAY.partyWish, H(d)], [MSAY.partyEnd, H(d)], ...d.guests!.flatMap((x): [string, Voice][] => [[x.turn.q, x.voice], [x.turn.re, x.voice], [x.turn.hint, K(d)]])],
  },
};
const itIsA = (n: string, art: string) => S(`It:who@owl/think is:doing ${/^[aeiou]/.test(n) ? 'an' : 'a'}:small ${n.replace(/ /g, '_')}:thing@${art.replace('shadow:', '')}`, '!');

export function moreEpisode(key: More, day: Day, world: World): SceneStory {
  const g = MORE[key];
  const beats: Beat[] = [{ do: 'say', who: 'hoot', voice: 'hoot', text: g.hoot }, { do: 'clear' }, { do: 'game', game: g.build(day) }];
  return scene(world, g.caption, beats);
}
export const isMore = (e: Episode): e is More => e in MORE;

/** every line these games can say */
export function moreLines(day: Day): [string, Voice][] {
  const mine = (day.flow ?? []).filter(isMore);
  if (!mine.length) return [];
  return [[MUM.oops, H(day)], ...mine.flatMap((e): [string, Voice][] => [[MORE[e].hoot, 'hoot'], ...MORE[e].lines(day)])];
}

/** a friend from an earlier day comes back with one of their questions */
export const friendTurns = (days: Day[]): { day: Day; turn: Turn }[] => days.flatMap((day) => (day.chat && day.world ? day.chat.map((turn) => ({ day, turn })) : []));
