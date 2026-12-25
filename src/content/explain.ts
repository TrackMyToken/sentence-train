import { S, ideasOf, text } from './build';
import { H, K, both, by, rnd, shuffle, single, stop, type Game } from './special';
import type { Case, Day, Episode, Fit, How, Sentence, Sky, Step, Thing, Turn, Voice } from './types';

/*
 * The games of Days 51 to 60. Now he explains: what is wrong, what he likes and doesn't, what we must do, what happens when,
 * who did it, what is going to happen, how to make it, what it is. src/games/Explain.tsx plays them.
 */
export const ESAY = {
  // 51
  fit: 'Welcome to my shop! Here come my customers! Please help me!',
  fitNext: 'Next, please!',
  fitMake: 'Can you make it right? Move it with your finger!',
  fitBlow: 'Blow! Make it cold!',
  fitEnd: 'Everybody is happy! You are a great tailor!',
  right: 'Now it is just right! Thank you!',
  // 52
  heads: 'Listen! Who likes what? Then feed us!',
  mmm: 'Mmm! Thank you!',
  yuck: 'Yuck! That is not for me!',
  headsYou: 'And now you! What do you like?',
  headsNot: 'And what don’t you like?',
  headsSay: 'Now say it! I like, but I don’t like!',
  headsEnd: 'Look! No more knot! You can talk for two heads!',
  // 53: the giant is asleep, so Leo explains it
  whisper: 'Shh! The giant is sleeping! And there is my ball! Look at the signs, and whisper!',
  whisperShout: 'I have my ball! Now you can shout! Say: Wake up!',
  wakeUp: 'Wake up!',
  bite: 'I don’t bite! I only want my ball!',
  hmm: 'Hmm? Who is there?',
  dreams: ['Mmm! Cookies!', 'No, no! Little mouse! Go away!', 'La, la, la!'],
  boy: 'Aaah! A boy! Help! Don’t bite me!',
  whisperEnd: 'Phew! Can I play with you?',
  // 54
  weather: 'I can make rain, snow, wind and sun! But I need your hands!',
  weatherPick: 'What weather do we need?',
  sky: { rain: 'Yes, rain! Tap me! Drip, drop!', snow: 'Yes, snow! Shake me! Left and right!', wind: 'Yes, wind! Blow! As strong as you can!', sun: 'Yes, sun! Push the clouds away!' } as Record<Sky, string>,
  weatherSay: 'And now say it!',
  weatherYou: 'And you? Tell me!',
  weatherEnd: 'You are the best weather maker in the world!',
  // 55
  lock: 'The doors are locked! Listen, and turn the two wheels! Then tap the key!',
  lockNo: 'Grrr! The door says no! Listen again!',
  lockYes: 'Click! It is open!',
  lockLast: 'The last door! It only opens with a voice! Say it with me!',
  lockMum: 'Tut! There you are! It is bedtime!',
  lockEnd: 'Mummy! My mummy! Thank you, my friend!',
  // 56
  case: 'Somebody was here at night! Tap a friend, and ask!',
  caseLook: 'Hmm! They all say no! Take my magnifying glass, and look!',
  caseNo: 'Hmm! Nothing here! Look at the others!',
  caseFound: 'Aha! Look at that! It was you!',
  caseNext: 'Good work! The next case!',
  caseEnd: 'I have no more questions! You are a great detective!',
  sorry: 'Oops! Yes, I did! Sorry!',
  // 57
  film: 'We are making a film! You are the director, too! When you say action, we start!',
  filmAction: 'Ready! Now say: Action!',
  action: 'Action!',
  cut: 'Cut! Stop! What is going to happen?',
  filmYou: 'Cut! Now you tell me! What is going to happen?',
  filmEnd: 'What a film! And you are the star!',
  // 58
  pot: 'Put on your hat! Today we cook a cake! Listen, and tap the right thing!',
  potion: 'And now a magic soup! Then we can fly!',
  /** what his hands do */
  work: { tap: 'Tap, tap, tap!', rub: 'Rub, rub, rub!', stir: 'Round and round!', hold: 'Put your finger on it, and hold it!', push: 'Push it in!', blow: 'Blow, blow, blow!', wait: 'Now wait! Don’t touch it!', say: 'Say the magic word!' } as Record<How, string>,
  potWait: 'No, no! Don’t touch it! Wait!',
  potOwn: 'And now your recipe! Take three things!',
  potSay: 'How do you make it? Tell me! First, then, and last!',
  potTa: 'Mmm! Chocolate pudding! Your recipe is the best!',
  potEnd: 'You are a real little witch! I mean, a real little cook!',
  abra: 'Abracadabra!',
  // 59
  riddle: 'Nobody walks over my bridge without a riddle! Listen! What is it? Tap it!',
  riddleMore: 'Do you want one more clue?',
  riddleNo: 'Ha ha! No! Listen again!',
  riddleYes: 'Oh! You know it! Here is a piece of my bridge!',
  riddleOwn: 'Now you! Take a secret card, and give me a riddle!',
  riddleTell: 'I am listening! What is it?',
  banana: 'Hmm! Is it a banana?',
  no: 'No!',
  yes: 'Yes!',
  riddleWon: 'I know it! I know it! I am so clever!',
  riddleEnd: 'The bridge is ready! Come over, my friend!',
  // 60
  show: 'Welcome to the big show! You are the star! Take the microphone, and ask!',
  showPick: 'What do you want to ask? Tap a picture!',
  showNext: 'Thank you! And here comes the next guest!',
  showYou: 'And now everybody wants to ask you!',
  showEnd: 'Ladies and gentlemen! Sixty days! And now he tells stories in English! Hooray!',
};
const an = (n: string) => (/^[aeiou]/.test(n) ? 'an' : 'a');
const _ = (t: string) => t.replace(/ /g, '_');

export type Explain = Extract<Episode, 'fit' | 'heads' | 'whisper' | 'weather' | 'lock' | 'case' | 'film' | 'pot' | 'riddle' | 'show'>;

/* ---------- Day 51: too big, too small ---------- */
const HOW_IT_IS: Record<string, string> = { big: 'sticker/elephant', small: 'sticker/mouse', hot: 'kids/sam-hot', cold: 'kids/sam-cold', heavy: 'leo-do/carry', loud: 'icon/loud', high: 'icon/high', long: 'icon/long', short: 'icon/less', fast: 'sticker/rocket' };
const WHAT: Record<string, string> = { hat: 'sticker/hat', shoes: 'home/shoe', soup: 'food/soup', water: 'cure/water', box: 'home/box', music: 'prop/speaker', shelf: 'leo-too/shelf', trousers: 'leo-too/trousers', bed: 'home/bed', car: 'sticker/car', 'T-shirt': 'wash/shirt', sandwich: 'leo-too/sandwich', scarf: 'icon/scarf' };
export const TOO: [thing: string, how: string, art: string][] = [
  ['hat', 'big', 'leo-too/hat'], ['shoes', 'big', 'leo-too/shoes'], ['T-shirt', 'small', 'leo-too/shirt'], ['bed', 'small', 'leo-too/bed'], ['soup', 'hot', 'leo-too/soup'], ['water', 'cold', 'leo-too/water'],
  ['box', 'heavy', 'leo-too/box'], ['music', 'loud', 'leo-too/music'], ['shelf', 'high', 'leo-too/shelf'], ['trousers', 'long', 'leo-too/trousers'], ['car', 'fast', 'leo-too/car'], ['sandwich', 'big', 'leo-too/sandwich'],
];
export const tooMuch = (thing: string, how: string, end: Sentence['end'] = '!') => S(`The:small ${thing}:thing@${WHAT[thing]} ${/s$/.test(thing) ? 'are' : 'is'}:doing too:small@icon/much ${how}:desc@${HOW_IT_IS[how]}`, end);
/** the customers of the spider; `card`: the sentence of the day it belongs to */
const CUSTOMERS: (Omit<Fit, 's' | 'card'> & { thing: string; how: string; card: string })[] = [
  { kind: 'hat', who: 'people/tilly', voice: 'mouse', thing: 'hat', how: 'big', card: 'too-hat', q: 'Look at the hat! Is it too big, or too small?', at: 96, from: 20, to: 40, low: 'Now it is too small!', high: 'It is too big!' },
  { kind: 'hat', who: 'people/ella', voice: 'mammoth', thing: 'hat', how: 'small', card: 'too-T-shirt', q: 'Look at the hat! Is it too big, or too small?', at: 4, from: 58, to: 80, low: 'It is too small!', high: 'Now it is too big!' },
  { kind: 'scarf', who: 'people/gigi', voice: 'giraffe', thing: 'scarf', how: 'short', card: 'too-trousers', q: 'Look at the scarf! Is it too long, or too short?', at: 4, from: 56, to: 80, low: 'It is too short!', high: 'Now it is too long!' },
  { kind: 'loud', who: 'people/kobi', voice: 'koala', thing: 'music', how: 'loud', card: 'too-music', q: 'Listen to the music! Is it too loud, or too quiet?', at: 100, from: 18, to: 42, low: 'I can’t hear it! It is too quiet!', high: 'Ouch! It is too loud!' },
  { kind: 'hot', who: 'people/bruno', voice: 'bear', thing: 'soup', how: 'hot', card: 'too-soup', q: 'Look at the soup! Is it too hot, or too cold?', at: 100, from: 0, to: 25, low: 'Mmm!', high: 'Ouch! It is still too hot!' },
];

/* ---------- Day 52: I like this, but I don't like that ---------- */
const FOOD: Record<string, string> = {
  apples: 'sticker/apple', bananas: 'sticker/banana', 'ice cream': 'food/icecream', carrots: 'food/carrot', cheese: 'food/cheese', cookies: 'food/cookies', pizza: 'food/pizza', soup: 'food/soup', cake: 'food/cake', broccoli: 'food/broccoli', milk: 'food/milk', juice: 'sticker/juice', eggs: 'food/egg',
  dogs: 'sticker/dog', spiders: 'sticker/spider',
};
export const LIKES: [like: string, dont: string][] = [['cake', 'soup'], ['apples', 'carrots'], ['juice', 'milk'], ['pizza', 'broccoli'], ['ice cream', 'cheese'], ['dogs', 'spiders']];
export const CANS: [can: string, cant: string, canArt: string, cantArt: string][] = [['swim', 'fly', 'leo-do/swim', 'leo-do/fly'], ['run', 'drive', 'leo-do/run', 'leo-do/drive'], ['draw', 'cook', 'leo-do/draw', 'leo-do/cook'], ['sing', 'read', 'leo-do/sing', 'leo-do/read']];
export const likeBut = (a: string, b: string, end: Sentence['end'] = '.') => S(`I:who@icon/me like:doing@icon/heart ${_(a)},:thing@${FOOD[a]} but:small@icon/but I:who@icon/me don’t_like:doing@icon/no ${_(b)}:thing@${FOOD[b]}`, end);
export const canBut = ([a, b, x, y]: (typeof CANS)[number], end: Sentence['end'] = '.') => S(`I:who@icon/me can:small@icon/yes ${a},:doing@${x} but:small@icon/but I:who@icon/me can’t:small@icon/no ${b}:doing@${y}`, end);
export const butArt = (a: string, b: string) => `but:${FOOD[a] ?? a}|${FOOD[b] ?? b}`;
const HEADS: [sid: string, sam: string][] = [['apples', 'ice cream'], ['pizza', 'soup'], ['cheese', 'bananas'], ['carrots', 'cookies'], ['juice', 'milk'], ['broccoli', 'cake'], ['eggs', 'pizza'], ['bananas', 'apples']];
export const twoHeads = (a: string, b: string, end: Sentence['end'] = '.') => S(`Sid:who@icon/sid likes:doing@icon/heart ${_(a)},:thing@${FOOD[a]} but:small@icon/but Sam:who@icon/sam likes:doing@icon/heart ${_(b)}:thing@${FOOD[b]}`, end);
const MY_FOODS = ['cake', 'pizza', 'ice cream', 'soup', 'broccoli', 'cheese'];

/* ---------- Day 53: the rules in the giant's house ---------- */
export const RULES: { name: string; must: boolean; words: string; art: string }[] = [
  { name: 'run', must: false, words: 'run:doing@leo-do/run', art: 'leo-do/run' }, { name: 'shout', must: false, words: 'shout:doing@leo-do/shout', art: 'leo-do/shout' }, { name: 'jump', must: false, words: 'jump:doing@leo-do/jump', art: 'leo-do/jump' },
  { name: 'touch', must: false, words: 'touch:doing@leo-do/touch it:thing', art: 'leo-do/touch' }, { name: 'climb', must: false, words: 'climb:doing@leo-do/climb', art: 'leo-do/climb' }, { name: 'sing', must: false, words: 'sing:doing@leo-do/sing', art: 'leo-do/sing' },
  { name: 'quiet', must: true, words: 'be:doing quiet:desc@leo-do/quiet', art: 'leo-do/quiet' }, { name: 'slowly', must: true, words: 'walk:doing@leo-do/tiptoe slowly:desc@icon/slowly', art: 'leo-do/tiptoe' }, { name: 'wait', must: true, words: 'wait:doing@leo-do/sit', art: 'leo-do/sit' },
  { name: 'hands', must: true, words: 'wash:doing@leo-do/wash your_hands:thing@icon/hands', art: 'leo-do/wash' }, { name: 'bed', must: true, words: 'go:doing to:small bed:where@home/bed', art: 'leo-do/sleep' },
];
export const rule = (r: (typeof RULES)[number], end: Sentence['end'] = '!') => S(r.must ? `You:who@icon/you must:small@icon/must ${r.words}` : `Don’t:ask@icon/dont ${r.words}`, end);

/* ---------- Day 54: what he does in every weather ---------- */
export const WHENS: { name: string; when: string; is: string; sign: string; words: string; art: string; sky?: Sky; wish?: string }[] = [
  { name: 'puddles', when: 'rain', is: 'it rains', sign: 'icon/rain', words: 'jump:doing@leo-do/puddle in_the_puddles:where', art: 'leo-do/puddle', sky: 'rain', wish: 'I want to jump in the puddles!' },
  { name: 'umbrella', when: 'rain', is: 'it rains', sign: 'icon/rain', words: 'take:doing my:small umbrella:thing@cure/umbrella', art: 'leo-do/umbrella', sky: 'rain', wish: 'I want to walk with my umbrella!' },
  { name: 'snowman', when: 'snow', is: 'it snows', sign: 'icon/snow', words: 'make:doing a:small snowman:thing@prop/snowman', art: 'leo-do/snowman', sky: 'snow', wish: 'I want to make a snowman!' },
  { name: 'kite', when: 'wind', is: 'it is windy', sign: 'icon/wind', words: 'fly:doing my:small kite:thing@sticker/kite', art: 'leo-do/kite', sky: 'wind', wish: 'I want to fly my kite!' },
  { name: 'swim', when: 'sun', is: 'it is hot', sign: 'icon/sun', words: 'swim:doing@leo-do/swim', art: 'leo-do/swim', sky: 'sun', wish: 'I want to swim in the lake!' },
  { name: 'ice cream', when: 'sun', is: 'it is hot', sign: 'icon/sun', words: 'eat:doing ice_cream:thing@food/icecream', art: 'leo-do/icecream', sky: 'sun', wish: 'I want to eat ice cream!' },
  { name: 'cocoa', when: 'cold', is: 'it is cold', sign: 'kids/sam-cold', words: 'drink:doing hot_chocolate:thing@leo-do/cocoa', art: 'leo-do/cocoa' },
  { name: 'sleep', when: 'dark', is: 'it is dark', sign: 'icon/night', words: 'sleep:doing@leo-do/sleep', art: 'leo-do/sleep' },
  { name: 'eat', when: 'hungry', is: 'I am hungry', sign: 'icon/hungry', words: 'eat:doing@leo-do/eat', art: 'leo-do/eat' },
  { name: 'dance', when: 'happy', is: 'I am happy', sign: 'kids/sam-happy', words: 'dance:doing@leo-do/dance', art: 'leo-do/dance' },
];
export const whenI = (w: (typeof WHENS)[number], end: Sentence['end'] = '.') => S(`When:ask@icon/when ${_(w.is)},:where@${w.sign} I:who@icon/me ${w.words}`, end);
const WEATHER_ASKS: { sky: Sky; q: string; hint: Sentence; ideas: Turn['ideas'] }[] = [
  { sky: 'rain', q: 'What do you do when it rains?', hint: S('When:ask@icon/when it_rains,:where@icon/rain I:who@icon/me play:doing at_home:where'), ideas: ['leo-do/play', 'leo-do/umbrella When it rains, I take my umbrella!', 'leo-do/puddle When it rains, I jump in the puddles!'] },
  { sky: 'snow', q: 'What do you do when it is cold?', hint: S('When:ask@icon/when it_is_cold,:where@kids/sam-cold I:who@icon/me put_on:doing my:small coat:thing'), ideas: ['leo-do/cocoa', 'leo-too/sweater-right When it is cold, I wear my red sweater!', 'leo-do/snowman When it is cold, I make a snowman!'] },
  { sky: 'wind', q: 'What do you do when it is windy?', hint: S('When:ask@icon/when it_is_windy,:where@icon/wind I:who@icon/me hold:doing my:small hat:thing@sticker/hat'), ideas: ['leo-do/wind', 'leo-do/kite When it is windy, I fly my kite!', 'home/bed When it is windy, I stay in bed!'] },
  { sky: 'sun', q: 'What do you do when it is hot?', hint: S('When:ask@icon/when it_is_hot,:where@icon/sun I:who@icon/me drink:doing cold:desc water:thing@cure/water'), ideas: ['cure/water', 'leo-do/swim When it is hot, I swim!', 'leo-do/icecream When it is hot, I eat ice cream!'] },
];

const weatherTurn = (a: (typeof WEATHER_ASKS)[number]) => ({ hint: text(a.hint), ideas: a.ideas });

/* ---------- Day 55: two wheels say a whole sentence ---------- */
/** what the two wheels of a stone door must show for a sentence of Days 51 to 54 */
const WHEELS: Record<string, [string, string]> = Object.fromEntries([
  ...TOO.map(([thing, how]): [string, [string, string]] => [tooMuch(thing, how).id, [WHAT[thing], HOW_IT_IS[how]]]),
  ...LIKES.map(([a, b]): [string, [string, string]] => [likeBut(a, b).id, [`like:${FOOD[a]}`, `yuck:${FOOD[b]}`]]),
  ...CANS.map((c): [string, [string, string]] => [canBut(c).id, [`can:${c[2]}`, `cant:${c[3]}`]]),
  ...RULES.map((r): [string, [string, string]] => [rule(r).id, [r.must ? 'icon/must' : 'icon/dont', r.art]]),
  ...WHENS.map((w): [string, [string, string]] => [whenI(w).id, [w.sign, w.art]]),
]);
const BEHIND: { art: string; voice: Voice; says: string }[] = [
  { art: 'people/pingo-wow', voice: 'penguin', says: 'Hey! Close the door! This is my fridge!' }, { art: 'people/kobi-stand', voice: 'koala', says: 'Shh! I am sleeping! Good night!' },
  { art: 'people/coco-wow', voice: 'croc', says: 'Hey! I am in the bath!' }, { art: 'people/hetty-talk', voice: 'hippo', says: 'Oh, hello! Do you want some soup?' },
  { art: 'people/bruno-talk', voice: 'bear', says: 'Where am I? And where is my bus?' }, { art: 'people/polly-cheer', voice: 'parrot', says: 'Hello! Hello! Goodbye! Goodbye!' },
];
export const MY_MUMMY = S('I:who@icon/me am:doing a:small mummy,:thing@people/tut-stand but:small@icon/but I:who@icon/me want:doing@icon/want my:small mummy:thing@people/mummy-mum', '!');

/* ---------- Day 56: who did it? ---------- */
const SUSPECTS: { who: string; voice: Voice; alibi: string }[] = [
  { who: 'people/pippo', voice: 'pig', alibi: 'No, I didn’t! I was in the garden!' }, { who: 'people/rocky', voice: 'raccoon', alibi: 'No, I didn’t! I was in bed!' }, { who: 'people/coco', voice: 'croc', alibi: 'No, I didn’t! I was in the bath!' },
  { who: 'people/tilly', voice: 'mouse', alibi: 'No, I didn’t! I was at school!' }, { who: 'people/hetty', voice: 'hippo', alibi: 'No, I didn’t! I was in the lake!' }, { who: 'people/gus', voice: 'goat', alibi: 'No, I didn’t! I was on the mountain!' },
  { who: 'people/bruno', voice: 'bear', alibi: 'No, I didn’t! I was on the bus!' }, { who: 'people/polly', voice: 'parrot', alibi: 'No, I didn’t! I was in the tree!' },
];
export const DID: { name: string; words: string; art: string }[] = [
  { name: 'cake', words: 'eat:doing@leo-do/eat the:small cake:thing@food/cake', art: 'food/cake' }, { name: 'milk', words: 'drink:doing the:small milk:thing@food/milk', art: 'food/milk' }, { name: 'wall', words: 'draw:doing@leo-do/draw on_the_wall:where', art: 'school/crayon' },
  { name: 'vase', words: 'break:doing the:small vase:thing@prop/vase', art: 'prop/vase' }, { name: 'ball', words: 'take:doing my:small ball:thing@sticker/ball', art: 'sticker/ball' }, { name: 'hands', words: 'wash:doing@leo-do/wash your_hands:thing@icon/hands', art: 'leo-do/wash' },
];
export const didYou = (d: (typeof DID)[number]) => S(`Did:ask@icon/ask you:who@icon/you ${d.words}`, '?');
const CASES: Omit<Case, 'suspects' | 'guilty' | 'q' | 'card'>[] = [
  { art: 'food/plate', tell: 'Oh no! Somebody ate my cake!', stain: '🍫' }, { art: 'film/milk2', tell: 'Look at this! Somebody drank my milk!', stain: '🥛' },
  { art: 'school/crayon', tell: 'And who was this? Somebody drew on my wall!', stain: '🎨' }, { art: 'prop/vase', tell: 'Crash! Somebody broke my vase!', stain: '🌼' },
];

/* ---------- Day 57: what is going to happen? ---------- */
const soonIt = (head: string, verb: string, art: string) => S(`${head} ${/^(He|It|A|The)/.test(head) ? 'is' : /^We/.test(head) ? 'are' : 'am'}_going_to:ask@icon/soon ${verb}:doing@${art}`, '!');
type Noise = 'crack' | 'pop' | 'whoosh' | 'yay' | 'flush' | 'oops';
export const FILMS: { name: string; before: string; after: string; noise: Noise; s: Sentence }[] = [
  { name: 'fall', before: 'film/tower', after: 'film/tower2', noise: 'crack', s: soonIt('It:who@film/tower', 'fall', 'film/tower2') }, { name: 'pop', before: 'film/balloon', after: 'film/balloon2', noise: 'pop', s: soonIt('It:who@film/balloon', 'pop', 'film/balloon2') },
  { name: 'milk', before: 'film/milk', after: 'film/milk2', noise: 'flush', s: soonIt('The:small milk:who@food/milk', 'fall', 'film/milk2') }, { name: 'chick', before: 'film/egg', after: 'film/egg2', noise: 'crack', s: soonIt('A:small chick:who@sticker/chick', 'come_out', 'film/egg2') },
  { name: 'ice', before: 'film/ice', after: 'film/ice2', noise: 'flush', s: soonIt('The:small ice_cream:who@food/icecream', 'melt', 'film/ice2') }, { name: 'slip', before: 'film/slip', after: 'film/slip2', noise: 'oops', s: soonIt('He:who@leo-do/run', 'fall', 'film/slip2') },
  { name: 'rain', before: 'film/picnic', after: 'film/picnic2', noise: 'whoosh', s: soonIt('It:who@prop/picnic', 'rain', 'icon/rain') }, { name: 'snowman', before: 'film/snowman', after: 'film/snowman2', noise: 'flush', s: soonIt('The:small snowman:who@prop/snowman', 'melt', 'film/snowman2') },
];
export const goingTo = soonIt;

/* ---------- Day 58: how do you make it? ---------- */
interface Do { verb: string; art: string; thing: string; how: How; name: string }
export const DOS: Record<string, Do> = {
  egg: { name: 'egg', verb: 'take:doing@leo-do/egg an:small egg:thing@food/egg', art: 'leo-do/egg', thing: 'food/egg', how: 'tap' },
  apple: { name: 'apple', verb: 'cut:doing@leo-do/cut an:small apple:thing@sticker/apple', art: 'leo-do/cut', thing: 'sticker/apple', how: 'tap' },
  carrot: { name: 'carrot', verb: 'wash:doing@leo-do/carrot a:small carrot:thing@food/carrot', art: 'leo-do/carrot', thing: 'food/carrot', how: 'rub' },
  milk: { name: 'milk', verb: 'pour:doing@leo-do/pour the:small milk:thing@food/milk', art: 'leo-do/pour', thing: 'food/milk', how: 'hold' },
  butter: { name: 'butter', verb: 'butter:doing@leo-do/butter the:small bread:thing@food/bread', art: 'leo-do/butter', thing: 'food/bread', how: 'rub' },
  mix: { name: 'mix', verb: 'mix:doing@leo-do/mix it:thing', art: 'leo-do/mix', thing: 'leo-do/mix', how: 'stir' },
  oven: { name: 'oven', verb: 'put:doing@icon/put it:thing in_the_oven:where@leo-do/oven', art: 'leo-do/oven', thing: 'leo-do/oven', how: 'push' },
  wait: { name: 'wait', verb: 'wait:doing@leo-do/wait', art: 'leo-do/wait', thing: 'leo-do/wait', how: 'wait' },
  blow: { name: 'blow', verb: 'blow:doing@icon/wind', art: 'icon/wind', thing: 'icon/wind', how: 'blow' },
  spell: { name: 'spell', verb: 'say:doing@icon/spell Abracadabra:thing', art: 'icon/spell', thing: 'icon/spell', how: 'say' },
};
const ORDER = ['First,:where@icon/first', 'Then:where@icon/then', 'And_last,:where@icon/last'];
/** "First, you take an egg." 0 = first, 1 = then, 2 = and last, none = without it */
export const youDo = (d: Do, at?: number, end: Sentence['end'] = '.') => S(`${at === undefined ? '' : `${ORDER[at]} `}${at === undefined ? 'You' : 'you'}:who@icon/you ${d.verb}`, end);
const RECIPES: { q: string; steps: string[]; art: string; ta: string }[] = [
  { q: ESAY.pot, steps: ['egg', 'milk', 'mix', 'oven', 'wait'], art: 'food/cake', ta: 'Ta-da! The best cake in the world!' },
  { q: ESAY.potion, steps: ['carrot', 'apple', 'mix', 'blow', 'spell'], art: 'leo-as/frog', ta: 'Oops! You are a frog! I said fly, not frog!' },
];
const MINE = ['egg', 'milk', 'apple', 'carrot', 'butter', 'mix'];
const at = (i: number, n: number) => (i === 0 ? 0 : i === n - 1 ? 2 : 1);

/* ---------- Day 59: it is a thing that… ---------- */
type Riddle = { name: string; art: string; animal: boolean; /** a clue that is not so easy */ hint: string; /** the sentence of the day */ key: string };
export const RIDDLES: Riddle[] = [
  { name: 'bird', art: 'sticker/bird', animal: true, hint: 'has:doing two:desc legs:thing', key: 'can_fly:doing@leo-as/bird' }, { name: 'fish', art: 'sticker/fish', animal: true, hint: 'has:doing no:desc legs:thing', key: 'can_swim:doing@leo-do/swim' },
  { name: 'frog', art: 'sticker/frog', animal: true, hint: 'is:doing green:desc', key: 'can_jump:doing@leo-do/jump' }, { name: 'cow', art: 'sticker/cow', animal: true, hint: 'lives:doing on_a_farm:where@bg/farm', key: 'says:doing@icon/note moo:thing@sticker/cow' },
  { name: 'elephant', art: 'sticker/elephant', animal: true, hint: 'is:doing very:small big:desc', key: 'has:doing a_long_nose:thing@icon/long' },
  { name: 'book', art: 'sticker/book', animal: false, hint: 'has:doing many:desc pictures:thing', key: 'you_can:who@icon/you read:doing@leo-do/read' }, { name: 'chair', art: 'home/chair', animal: false, hint: 'has:doing four:desc legs:thing', key: 'you_can:who@icon/you sit_on:doing@leo-do/sit' },
  { name: 'hat', art: 'sticker/hat', animal: false, hint: 'is:doing for:small your:small head:thing', key: 'you_can:who@icon/you wear:doing@leo-too/hat' }, { name: 'car', art: 'sticker/car', animal: false, hint: 'has:doing four:desc wheels:thing', key: 'you_can:who@icon/you drive:doing@leo-do/drive' },
  { name: 'apple', art: 'sticker/apple', animal: false, hint: 'is:doing red:desc@icon/red and:small round:desc', key: 'you_can:who@icon/you eat:doing@leo-do/eat' }, { name: 'bell', art: 'school/bell', animal: false, hint: 'is:doing yellow:desc@icon/yellow', key: 'can_ring:doing@icon/loud' },
];
const kindOf = (r: Riddle) => (r.animal ? 'an:small animal:thing@icon/animal' : 'a:small thing:thing@icon/thing');
export const itIsThat = (r: Riddle, end: Sentence['end'] = '.') => S(`It_is:who@icon/this ${kindOf(r).replace(':small ', '_')} that:small@icon/that ${r.key}`, end);
const itIsA = (r: Riddle) => S(`It:who@icon/this is:doing ${kindOf(r)}`);
const itAlso = (r: Riddle) => S(`It:who@icon/this ${r.hint}`);
const iThink = (r: Riddle) => S(`I:who@icon/me think:doing@icon/think it_is:small ${an(r.name)}:small ${r.name}:thing@${r.art}`, '!');
const isItA = (r: Riddle) => `Is it ${an(r.name)} ${r.name}?`;

/* ---------- Day 60: the big show ---------- */
export const ASKS: { name: string; word: string; rest: string; art: string }[] = [
  { name: 'friend', word: 'Who', rest: 'is:doing your_best:small friend:who@people/mia-stand', art: 'people/mia-stand' }, { name: 'like', word: 'What', rest: 'do:small you:who@icon/you like:doing@icon/heart', art: 'icon/heart' },
  { name: 'live', word: 'Where', rest: 'do:small you:who@icon/you live:doing@home/tent', art: 'home/tent' }, { name: 'sleep', word: 'When', rest: 'do:small you:who@icon/you sleep:doing@leo-do/sleep', art: 'leo-do/sleep' },
  { name: 'happy', word: 'Why', rest: 'are:doing you:who@icon/you happy:desc@leo-is/happy', art: 'leo-is/happy' }, { name: 'name', word: 'What', rest: 'is:doing your:small name:thing', art: 'people/leo-wave' },
  { name: 'play', word: 'Who', rest: 'do:small you:who@icon/you play:doing@leo-do/play with:small', art: 'leo-do/play' }, { name: 'eat', word: 'What', rest: 'do:small you:who@icon/you eat:doing@leo-do/eat', art: 'leo-do/eat' },
  { name: 'mic', word: 'Where', rest: 'is:doing my:small microphone:thing@prop/mic', art: 'prop/mic' }, { name: 'up', word: 'When', rest: 'do:small you:who@icon/you get_up:doing@leo-do/wakeup', art: 'leo-do/wakeup' },
  { name: 'laugh', word: 'Why', rest: 'are:doing you:who@icon/you laughing:doing@leo-is/laugh', art: 'leo-is/laugh' },
];
const WORD: Record<string, string> = { Who: 'icon/who', What: 'icon/what', Where: 'icon/where', When: 'icon/clock', Why: 'icon/why' };
export const askIt = (a: (typeof ASKS)[number]) => S(`${a.word}:ask@${WORD[a.word]} ${a.rest}`, '?');
const TALK = ['friend', 'like', 'live', 'sleep', 'happy'];
const GUESTS: { who: string; voice: Voice; re: string[] }[] = [
  { who: 'people/jojo', voice: 'genie', re: ['My best friend is my lamp! We are always together!', 'I like wishes! Three, please!', 'I live in a lamp! It is very, very small!', 'I sleep when nobody rubs my lamp!', 'Because I am out of my lamp!'] },
  { who: 'people/hugo', voice: 'giant', re: ['A little mouse! But I am scared of her!', 'I like cookies! One hundred little cookies!', 'I live in a house as big as a mountain!', 'I sleep all day! Shh!', 'Because nobody bites me here!'] },
  { who: 'people/wilma', voice: 'witch', re: ['My broom! We fly to the moon!', 'I like chocolate pudding with carrots!', 'I live behind the dark forest!', 'I sleep when the moon goes home!', 'Because you are not a frog any more!'] },
  { who: 'people/muffin', voice: 'monster', re: ['My best friend is my other sock!', 'I like socks! They are so yummy!', 'I live under your bed! Hello!', 'I sleep when you wake up!', 'Because you are not scared of me!'] },
  { who: 'people/boris', voice: 'troll', re: ['You are my best friend!', 'I like riddles! And bananas!', 'I live under a bridge! It is wet!', 'I sleep when it is Monday!', 'Because you know all my riddles!'] },
  { who: 'people/zib', voice: 'alien', re: ['My best friend has three eyes and five noses!', 'I like your moon! It looks like cheese!', 'I live on a green planet, far away!', 'I sleep on my head! Every night!', 'Because I found you!'] },
  { who: 'people/tut', voice: 'mummy', re: ['My mummy is my best friend!', 'I like toilet paper! It is my shirt!', 'I live in a pyramid with five doors!', 'I sleep one thousand years! Yaaawn!', 'Because my mummy is here!'] },
];
const FANS: { who: string; voice: Voice; turn: Turn }[] = [
  { who: 'people/polly', voice: 'parrot', turn: { q: 'What do you want to be when you are big?', art: 'leo-do/astronaut', hint: 'I want to be an astronaut!', re: 'Wow! You will be great!',
    ideas: ['leo-do/astronaut', 'leo-do/cook I want to be a cook!', 'duo:people/leo-stand|cure/plaster I want to be a doctor!'] } },
  { who: 'people/gogo', voice: 'gorilla', turn: { q: 'You are so strong! What can you do very well?', art: 'leo-do/lift', hint: 'I can run very fast, and I can sing!', re: 'I am stronger! But you are funnier!',
    ideas: ['duo:leo-do/run|leo-do/sing', 'leo-do/jump I can jump very high!', 'leo-do/draw I can draw very well!'] } },
  { who: 'people/drago', voice: 'dragon', turn: { q: 'What is your favourite food? And why?', art: 'food/pizza', hint: 'I like pizza, because it is yummy!', re: 'Mmm! And I can make it hot for you!',
    ideas: ['food/pizza', 'food/icecream I like ice cream, because it is sweet!', 'food/soup I like soup, because it is hot!'] } },
  { who: 'people/pingo', voice: 'penguin', turn: { q: 'What did you do today? Tell me everything!', art: 'icon/ask', hint: 'I played in the park, and I ate an ice cream!', re: 'What a great day! I stood on the ice!',
    ideas: ['duo:bg/park|food/icecream', 'duo:leo-do/school|leo-do/draw I went to school, and I drew a picture!', 'duo:leo-do/kick|people/dad-stand I played football with Papa!'] } },
  { who: 'people/maggie', voice: 'magpie', turn: { q: 'If you find a gold ring, what do you do?', art: 'prop/ring', hint: 'I give it to Mama!', re: 'Oh! That is so nice! I keep it!',
    ideas: ['people/mum-stand', 'prop/chest I put it in a box!', 'people/biscuit-stand I give it to the police!'] } },
];

const cardOf = (day: Day, s: Sentence) => (day.cards.find((c) => c.s.id === s.id) ?? day.cards[0]).id;
const thing = (x: { name: string; art: string }): Thing => ({ name: x.name, art: x.art });
/** the right picture and two others of the same kind, in any order */
function wheel(right: string, pool: string[]) {
  const like = (a: string) => (a.includes(':') ? a.split(':')[0] : '');
  const wrong = shuffle([...new Set(pool)].filter((a) => a !== right && like(a) === like(right))).slice(0, 2);
  if (!wrong.length || (wrong.length < 2 && /^icon\/(must|dont)$/.test(right))) wrong.push('icon/ask');
  const arts = shuffle([right, ...wrong]);
  return { arts, right: arts.indexOf(right) };
}

const WHAT_IS: Record<Extract<Explain, 'fit' | 'heads' | 'whisper' | 'weather' | 'lock'>, Game> = {
  fit: {
    hoot: 'A spider with a needle! Come in!', caption: 'The little tailor!', pics: ['sticker/hat', 'food/soup'],
    build: () => ({ g: 'fit', rounds: shuffle(CUSTOMERS).map(({ thing: t, how, ...c }) => ({ ...c, s: tooMuch(t, how) })) }),
    lines: (d) => [
      ...by([ESAY.fit, ESAY.fitNext, ESAY.fitMake, ESAY.fitBlow, ESAY.fitEnd, ...CUSTOMERS.map((c) => c.q)], H(d)),
      ...CUSTOMERS.flatMap((c): [string, Voice][] => [...both(d, tooMuch(c.thing, c.how)), ...by([c.low, c.high, ESAY.right], c.voice)]),
    ],
  },
  heads: {
    hoot: 'One snake, and two heads! Hello, hello!', caption: 'Feed the two heads!', pics: ['people/sid-stand', 'people/sid-cheer'],
    build: (day) => ({
      g: 'heads',
      rounds: shuffle(HEADS).slice(0, 4).map(([a, b], i) => ({ s: twoHeads(a, b), card: day.cards[i].id, tray: shuffle([{ name: a, art: FOOD[a], sam: false }, { name: b, art: FOOD[b], sam: true }]) })),
      foods: shuffle(MY_FOODS).map((f) => ({ name: f, art: FOOD[f] })),
      says: Object.fromEntries(MY_FOODS.flatMap((a) => MY_FOODS.filter((b) => b !== a).map((b) => [`${a}|${b}`, likeBut(a, b, '!')]))),
    }),
    lines: (d) => [
      ...by([ESAY.heads, ESAY.headsYou, ESAY.headsNot, ESAY.headsSay, ESAY.headsEnd], H(d)), ...(['snake', 'snake2'] as Voice[]).flatMap((v) => by([ESAY.mmm, ESAY.yuck], v)),
      ...HEADS.flatMap(([a, b]) => both(d, twoHeads(a, b))), ...MY_FOODS.flatMap((a) => MY_FOODS.filter((b) => b !== a).map((b): [string, Voice] => [text(likeBut(a, b, '!')), K(d)])),
    ],
  },
  whisper: {
    hoot: 'Shh! Who is sleeping there?', caption: 'Shh! Whisper!',
    pics: ['people/hugo-sleep', 'people/hugo-chair', 'people/hugo-cheer', 'people/leo-stand', 'people/leo-jump', 'leo-do/tiptoe', 'leo-do/shout', 'sticker/ball'],
    // first of all: be quiet; and nobody goes to bed or washes his hands on the way to the ball
    build: (day) => {
      const rest = day.cards.filter((c) => !/quiet|bed|hands/.test(c.id));
      return { g: 'whisper', rounds: [day.cards.find((c) => c.id === 'rule-quiet')!, ...shuffle(rest).slice(0, 4)].map(stop) };
    },
    lines: (d) => [
      ...by([ESAY.whisper, ESAY.whisperShout, ESAY.wakeUp, ESAY.bite, ...d.cards.map((c) => text(c.s))], K(d)),
      ...by([ESAY.hmm, ...ESAY.dreams, ESAY.boy, ESAY.whisperEnd], H(d)),
    ],
  },
  weather: {
    hoot: 'Is that a cloud? With a face?', caption: 'Make the weather!', pics: ['people/puffy-cheer', 'people/puffy-rainbow'],
    build: (day) => ({
      g: 'weather',
      rounds: shuffle(['rain', 'snow', 'wind', 'sun'] as Sky[]).map((sky) => { const w = shuffle(WHENS.filter((x) => x.sky === sky))[0], s = whenI(w); return { name: w.name, art: w.art, s, card: cardOf(day, s), sky, wish: w.wish! }; }),
      asks: shuffle(WEATHER_ASKS).slice(0, 2).map((a) => ({ sky: a.sky, q: a.q, ...weatherTurn(a) })),
    }),
    lines: (d) => [
      ...by([ESAY.weather, ESAY.weatherPick, ...Object.values(ESAY.sky), ESAY.weatherSay, ESAY.weatherYou, ESAY.weatherEnd], H(d)),
      ...WHENS.filter((w) => w.sky).flatMap((w) => by([w.wish!, text(whenI(w))], K(d))), ...WEATHER_ASKS.flatMap((a): [string, Voice][] => [[a.q, H(d)], ...ideasOf(weatherTurn(a)).map((x): [string, Voice] => [x.text, K(d)]), ...single(a.hint)]),
    ],
  },
  lock: {
    hoot: 'A door of stone! And two wheels!', caption: 'Open the doors!', pics: ['people/mummy-mum', 'bg/pyramid'],
    build: (day) => {
      const lists = day.review!.map((l) => shuffle(l)), friends = shuffle(BEHIND);
      return {
        g: 'lock',
        rounds: [0, 1, 2, 3, rnd(4)].map((k, i) => {
          const c = lists[k].pop()!, [a, b] = WHEELS[c.s.id], pool = day.review![k].map((x) => WHEELS[x.s.id]);
          return { s: c.s, card: c.id, wheels: [wheel(a, pool.map((p) => p[0])), wheel(b, pool.map((p) => p[1]))], behind: friends[i] };
        }),
        last: MY_MUMMY,
      };
    },
    lines: (d) => [
      ...by([ESAY.lock, ESAY.lockNo, ESAY.lockYes, ESAY.lockLast, ESAY.lockEnd, text(MY_MUMMY)], H(d)), [text(MY_MUMMY), K(d)], [ESAY.lockMum, 'nana'],
      ...BEHIND.map((b): [string, Voice] => [b.says, b.voice]), ...d.review!.flat().flatMap((c): [string, Voice][] => [[text(c.s), H(d)], [text(c.s), K(d)]]),
    ],
  },
};

const WHAT_HAPPENS: Record<Extract<Explain, 'case' | 'film' | 'pot' | 'riddle' | 'show'>, Game> = {
  case: {
    hoot: 'A real detective! Look for the clues!', caption: 'Who did it?',
    build: (day) => ({
      g: 'case',
      cases: shuffle(CASES.map((c, i) => ({ c, i }))).slice(0, 3).map(({ c, i }, k) => {
        const suspects = shuffle(SUSPECTS).slice(0, k ? 3 : 2), q = didYou(DID[i]);
        return { ...c, q, card: cardOf(day, q), suspects, guilty: rnd(suspects.length) };
      }),
    }),
    lines: (d) => [
      ...by([ESAY.case, ESAY.caseLook, ESAY.caseNo, ESAY.caseFound, ESAY.caseNext, ESAY.caseEnd, ...CASES.map((c) => c.tell)], H(d)),
      ...DID.slice(0, 4).map((x): [string, Voice] => [text(didYou(x)), K(d)]), ...SUSPECTS.flatMap((x) => by([x.alibi, ESAY.sorry], x.voice)),
    ],
  },
  film: {
    hoot: 'Lights! Camera! Quiet, please!', caption: 'Action!',
    build: (day) => {
      const l = shuffle(FILMS);
      return { g: 'film', rounds: l.slice(0, 5).map((f) => ({ s: f.s, card: cardOf(day, f.s), before: f.before, after: f.after, answer: f.name, options: shuffle([f, ...shuffle(l.filter((x) => x !== f)).slice(0, 2)]).map((x) => ({ name: x.name, art: x.after })), noise: f.noise })) };
    },
    lines: (d) => [...by([ESAY.film, ESAY.filmAction, ESAY.cut, ESAY.filmYou, ESAY.filmEnd], H(d)), [ESAY.action, K(d)], ...FILMS.flatMap((f) => both(d, f.s))],
  },
  pot: {
    hoot: 'Bubble, bubble! Something smells good!', caption: 'Cook with me!', pics: ['food/pudding'],
    build: (day) => ({
      g: 'pot',
      recipes: RECIPES.map((r) => ({
        q: r.q, art: r.art, ta: r.ta,
        steps: r.steps.map((k, i): Step => {
          const d = DOS[k], more = shuffle(Object.values(DOS).filter((x) => x !== d)).slice(0, 2);
          return { s: youDo(d, at(i, r.steps.length)), card: cardOf(day, youDo(d)), art: d.art, how: d.how, answer: d.name, options: shuffle([d, ...more]).map((x) => ({ name: x.name, art: x.thing })) };
        }),
      })),
      own: MINE.map((k) => ({ name: k, art: DOS[k].thing, card: cardOf(day, youDo(DOS[k])), says: [0, 1, 2].map((i) => youDo(DOS[k], i)) })),
    }),
    lines: (d) => [
      ...by([...RECIPES.flatMap((r) => [r.q, r.ta]), ...Object.values(ESAY.work), ESAY.potWait, ESAY.potOwn, ESAY.potSay, ESAY.potTa, ESAY.potEnd], H(d)), [ESAY.abra, K(d)],
      ...RECIPES.flatMap((r) => r.steps.map((k, i): [string, Voice] => [text(youDo(DOS[k], at(i, r.steps.length))), H(d)])), ...MINE.flatMap((k) => [0, 1, 2].map((i): [string, Voice] => [text(youDo(DOS[k], i)), K(d)])),
    ],
  },
  riddle: {
    hoot: 'Stop! There is a hole in the bridge!', caption: 'What is it?',
    build: (day) => {
      const l = shuffle(RIDDLES);
      return {
        g: 'riddle',
        rounds: l.slice(0, 3).map((r) => {
          const same = shuffle(RIDDLES.filter((x) => x !== r && x.animal === r.animal)), other = shuffle(RIDDLES.filter((x) => x.animal !== r.animal));
          return { card: cardOf(day, itIsThat(r)), clues: [itIsA(r), itAlso(r), itIsThat(r)], guess: iThink(r), answer: r.name, options: shuffle([r, ...same.slice(0, 3), ...other.slice(0, 2)]).map(thing) };
        }),
        own: l.slice(3, 9).map((r) => ({ name: r.name, art: r.art, s: itIsThat(r), card: cardOf(day, itIsThat(r)), guess: isItA(r) })),
      };
    },
    lines: (d) => [
      ...by([ESAY.riddle, ESAY.riddleMore, ESAY.riddleNo, ESAY.riddleYes, ESAY.riddleOwn, ESAY.riddleTell, ESAY.banana, ESAY.riddleWon, ESAY.riddleEnd], H(d)), ...by([ESAY.no, ESAY.yes], K(d)),
      ...RIDDLES.flatMap((r): [string, Voice][] => [...by([text(itIsA(r)), text(itAlso(r)), text(itIsThat(r)), isItA(r)], H(d)), ...by([text(iThink(r)), text(itIsThat(r))], K(d)), ...single(itAlso(r))]),
    ],
  },
  show: {
    hoot: 'It is me! On the big stage!', caption: 'Your big show!',
    build: (day) => ({
      g: 'show',
      guests: shuffle(GUESTS).slice(0, 3).map((g) => ({ who: g.who, voice: g.voice, asks: TALK.map((n, i) => { const a = ASKS.find((x) => x.name === n)!; return { name: n, art: a.art, s: askIt(a), card: cardOf(day, askIt(a)), re: g.re[i] }; }) })),
      turns: shuffle(FANS).slice(0, 3),
    }),
    lines: (d) => [
      ...by([ESAY.show, ESAY.showPick, ESAY.showNext, ESAY.showYou, ESAY.showEnd], H(d)), ...TALK.map((n): [string, Voice] => [text(askIt(ASKS.find((x) => x.name === n)!)), K(d)]),
      ...GUESTS.flatMap((g) => by(g.re, g.voice)), ...FANS.flatMap((f): [string, Voice][] => [...by([f.turn.q, f.turn.re], f.voice), ...ideasOf(f.turn).map((x): [string, Voice] => [x.text, K(d)])]),
    ],
  },
};

export const EXPLAIN: Record<Explain, Game> = { ...WHAT_IS, ...WHAT_HAPPENS };
