import type { Prep } from './places';

/** what a word does in the sentence: drives its colour everywhere in the app */
export type Role = 'who' | 'doing' | 'thing' | 'desc' | 'where' | 'small' | 'ask';

export interface Word {
  t: string;
  r: Role;
  /** art key shown on the word card, e.g. "sticker/dog" */
  pic?: string;
}

export interface Sentence {
  id: string;
  words: Word[];
  end: '.' | '?' | '!';
}

export type MotionName = 'bob' | 'bounce' | 'wiggle' | 'float' | 'swim' | 'drive' | 'pop' | 'fly' | 'none';

export interface Layer {
  art: string; // art key
  x: number; // centre, % of stage width
  y: number; // bottom edge, % of stage height
  size: number; // % of stage width
  motion?: MotionName;
  flip?: boolean;
  z?: number;
  delay?: number;
}

export interface Scene {
  /** background key: a painted picture ("bg/garden") or a CSS backdrop ("sky") */
  bg: string;
  layers: Layer[];
  /** an animated picture from ChatGPT that replaces the layers */
  anim?: string;
}

/** one practice item: a sentence and the picture it describes */
export interface Card {
  id: string;
  s: Sentence;
  scene: Scene;
  /** Owl's question for "Your turn", e.g. "What do you see?" */
  ask: string;
  /** cards in the same group make good wrong answers for each other */
  group?: string;
  /** the thing this card is about, for placing it in a story scene */
  thing?: { name: string; art: string; home: Home; motion?: MotionName; value?: string; size?: number; /** the question in the find game, when it is not "find the <name>" */ find?: string; /** what the host says when Leo was silly about it */ fix?: string; /** he / she days: cards with the same pair differ only in the pronoun */ pair?: string; pronoun?: 'He' | 'She' };
}

/** where a thing belongs in a scene */
/** where a thing belongs in a world: each world names its own spots (pond, sky, floor, shelf…) */
export type Home = string;

export interface StoryPage {
  scene: Scene;
  s: Sentence;
}

/* ---------- situation stories: characters walk, find things and talk ---------- */
export type Voice = 'hoot' | 'kid' | 'mum' | 'grandpa' | 'girl' | 'dad' | 'teacher' | 'monkey' | 'nana' | 'bear' | 'coach' | 'parrot' | 'pig' | 'croc' | 'bunny' | 'goat' | 'hero' | 'raccoon' | 'mouse' | 'fox' | 'frog' | 'alien' | 'duck' | 'robot' | 'hippo' | 'otter' | 'turtle' | 'koala' | 'dino' | 'penguin' | 'panda' | 'tiger' | 'giraffe' | 'mammoth' | 'camel' | 'ostrich' | 'cat' | 'hedgehog' | 'zebra' | 'beaver' | 'dragon'
  | 'genie' | 'gorilla' | 'monster' | 'rooster' | 'octopus' | 'mole' | 'poodle' | 'magpie' | 'snail' | 'lion' | 'spider' | 'snake' | 'snake2' | 'giant' | 'cloud' | 'mummy' | 'hound' | 'llama' | 'witch' | 'troll';

export interface Actor {
  id: string;
  art: string;
  x: number; // centre, % of stage width
  y: number; // feet, % of stage height
  size: number; // % of stage width
  flip?: boolean;
  z?: number;
  hidden?: boolean;
  motion?: MotionName;
}

export type Beat =
  /** walk (or glide) an actor to x; walk frames alternate while moving */
  | { do: 'move'; who: string; to: number; secs?: number; walk?: [string, string]; end?: string; together?: boolean }
  | { do: 'pose'; who: string; art: string; flip?: boolean; splash?: boolean; motion?: MotionName }
  /** glide to another place, grow or shrink, all at once; `together`: the next beat starts straight away */
  | { do: 'go'; who: string; x?: number; y?: number; size?: number; secs?: number; together?: boolean }
  /** a moving thing stops where it is */
  | { do: 'halt'; who: string }
  /** the sun goes down, the sun comes up */
  | { do: 'light'; to: 'night' | 'day' }
  | { do: 'sound'; s: 'whoosh' | 'drum' | 'flush' | 'bell' | 'beep' | 'crack' | 'snore' | 'yay' }
  /**
   * Magic words: he says them, and his voice makes the next beats happen.
   * new: Leo says them first; now: he says them again in another situation; again: he remembers them on a later day.
   * `ask`: what Hoot says when it is time for them. `show`: what stands on the card when everybody says something else ("I am …!")
   */
  | { do: 'spell'; id: string; text: string; how: 'new' | 'now' | 'again'; ask: string; show?: string }
  /** magic words: his words have worked, and now something new happens in the same place */
  | { do: 'watch' }
  | { do: 'show'; who: string; from?: 'left' | 'right' | 'top' | 'pop'; motion?: MotionName }
  | { do: 'hide'; who: string }
  /** a speech bubble over an actor; sentences light up word by word */
  | { do: 'say'; who: string; voice: Voice; text?: string; s?: Sentence }
  | { do: 'wait'; ms: number }
  /** the story turns to the child: they answer like the character did */
  | { do: 'ask'; voice: Voice; text: string; s: Sentence; look: string; card?: string }
  /** bring a new actor into the scene / clear everything except the people */
  | { do: 'add'; actor: Actor; from?: 'left' | 'right' | 'top' | 'pop' }
  | { do: 'clear'; keep?: string[] }
  /* ---- practice inside the story ---- */
  /** someone asks the child to tap a thing in the picture */
  | { do: 'find'; who: string; voice: Voice; prompt: string; target: string; s: Sentence; card: string }
  /** the child puts the words in order in a character's speech bubble */
  | { do: 'build'; who: string; voice: Voice; s: Sentence; card: string; ask: string }
  /** a character says something (maybe silly); the child judges it */
  | { do: 'judge'; who: string; voice: Voice; said: Sentence; truth: Sentence; card: string; judge: string; fix: string; right: string; again: string }
  /** a character says it, the child repeats, then both together */
  | { do: 'echo'; who: string; voice: Voice; s: Sentence }
  /** clap along: everyone bounces */
  | { do: 'clap'; n: number; gap: number }
  /** a box wobbles; the child taps it, it opens and something pops out */
  | { do: 'mystery'; box: string; openArt: string; thing: Actor }
  /** two big choices (big / small, hot / cold…); then the kid character says the sentence */
  | { do: 'sort'; prompt: string; options: { label: string; art: string; value: string }[]; answer: string; s: Sentence; card: string; again: string }
  /** animals parade past a camera frame; the child snaps when the named one is in the frame */
  /** balloons float up, each carrying a thing; the host says a sentence, the child pops the one it is about */
  | { do: 'pop'; balloons: { id: string; art: string; balloon: string }[]; target: string; s: Sentence; card: string; again: string }
  /** a colourless thing and paint pots; the host says its colour (answer), or the child chooses freely (no answer) */
  | { do: 'paint'; who: string; base: string; prompt?: string; answer?: string; colours: { name: string; art: string; done: string; s: Sentence }[]; card: string; again: string }
  /** a blank face: the child adds eyes, then a mouth; with an answer they must match the sentence, without one any face goes */
  | { do: 'face'; answer?: string; options: { eyes: string[]; mouths: string[] }; faces: { feeling: string; s: Sentence }[]; card?: string; again: string; silly: string }
  /** hide and seek: children hide behind bushes; tap a bush, then say if it is a he or a she */
  | { do: 'seek'; kids: { name: string; art: string; who: 'He' | 'She'; s: Sentence; card: string }[]; seek: string; ask: string; again: string }
  /** fill the train: the host calls passengers by a sentence (order), the child taps who it is, they hop into a wagon */
  | { do: 'board'; crowd: { id: string; art: string; s: Sentence; card: string }[]; order: string[]; go: string }
  /** be the coach: the host says what an animal is doing, the child picks the action and the animal does it; without an answer the child picks any `free` actions */
  | { do: 'act'; who: string; stand: string; answer?: string; free?: number; actions: { name: string; icon: string; art: string; s: Sentence; card: string }[]; again: string }
  /** a one-of-a-kind game with its own screen (src/games/Extra.tsx) */
  | { do: 'game'; game: GameData }
  | { do: 'snap'; prompt: string; parade: Actor[]; target: string; s: Sentence; card: string; again: string };

interface Pick3 { s: Sentence; card: string; answer: string; options: { id: string; art: string }[] }
export type GameData =
  | { g: 'spot'; rounds: Pick3[] }
  | { g: 'map'; rounds: Pick3[] }
  | { g: 'serve'; kids: Kid[]; rounds: { s: Sentence; card: string; food: string; who: string; art: string; foods: { name: string; art: string }[] }[] }
  | { g: 'taste'; rounds: Taste[] }
  | { g: 'lunch'; kids: (Kid & { foods: string[] })[]; rounds: { food: string; art: string; who: string; s: Sentence; card: string; ask: string }[] }
  | { g: 'doit'; rounds: Move[] }
  /** stand up, do it, say it: a script of moves (src/content/moves.ts) */
  | { g: 'move'; up: string; bg: string; cast: Cast; intro: string; end: string; acts: Act[] }
  | { g: 'memory'; boards: { s: Sentence; card: string; art: string }[][] }
  /** put it there: the room has one or two pieces of furniture, each with its spots */
  | { g: 'put'; rounds: { s: Sentence; card: string; say: string; thing: string; place: string; prep: Prep; room: Furniture[] }[] }
  | { g: 'torch'; rounds: Pick3[] }
  /** the child asks "Where is the key?" (he picks what), the host tells him where, he looks there */
  | { g: 'detect'; room: Furniture[]; hidden: { name: string; art: string; q: Sentence; s: Sentence; card: string; place: string; prep: Prep }[] }
  /** a sentence with a hole: pick the missing little word, and the rocket gets fuel */
  | { g: 'blank'; rounds: { s: Sentence; card: string; art: string; said: string; prep: Prep; preps: Prep[] }[] }
  /** a real conversation: open questions, any answer is right */
  /** `intro` hello and how many questions; `leo`: Leo answers the first question before him, and then "And you?" */
  | { g: 'chat'; turns: Turn[]; name: string; intro: string; you: string; bye: string; leo?: boolean }
  /** count things into the basket one by one, then say "done" */
  | { g: 'count'; rounds: { s: Sentence; card: string; say: string; n: number; art: string }[] }
  /** the toy machine: choose a size and a colour; without an answer the child makes what he likes */
  | { g: 'machine'; rounds: { s: Sentence; card: string; say: string; thing: string; size?: Size; colour?: string; colours: string[] }[]; make: Record<string, Sentence> }
  /** two passengers for the bus */
  | { g: 'bus'; rounds: { s: Sentence; card: string; say: string; two: string[]; crowd: { name: string; art: string }[] }[] }
  /** one picture, three talking fish: catch the one that says the right sentence */
  | { g: 'fish'; rounds: { s: Sentence; card: string; art: string; fish: { colour: string; s: Sentence }[] }[] }
  /** look, remember; one thing goes: what is missing? */
  | { g: 'missing'; rounds: { s: Sentence; card: string; things: { name: string; art: string }[]; gone: string }[] }
  /* ---- src/games/More.tsx ---- */
  /** my or your: each thing goes into Leo's basket or the host's */
  | { g: 'mine'; host: string; rounds: { s: Sentence; card: string; say: string; art: string; who: 'leo' | 'host' }[] }
  /** the same things stand near (this) and far away (that) */
  | { g: 'museum'; rounds: { s: Sentence; card: string; name: string; far: boolean; front: Thing[]; back: Thing[] }[] }
  /** every right snowball is one more part of the snowman */
  | { g: 'snow'; rounds: Pick3[] }
  /** choose, ask nicely aloud, pay, say thank you */
  | { g: 'shop'; shelf: (Stop & { price: number })[]; buy: number }
  /** a shadow: the child asks "Is it a…?", or the host asks and the child says yes or no */
  | { g: 'shadow'; rounds: { card: string; name: string; art: string; is: Sentence; turn: 'child' | 'host'; q?: Sentence; right?: boolean; options: (Thing & { q: Sentence })[] }[] }
  /** friends fly by and say something: what do you say back? */
  | { g: 'reply'; rounds: Reply[] }
  /** now or yesterday? */
  | { g: 'album'; rounds: { s: Sentence; card: string; art: string; past: boolean }[] }
  /** where, what I ate, what I saw: first the host's trip, then his own, told aloud */
  | { g: 'trip'; host: Stop[]; stops: Stop[][] }
  /** he reads the news and then watches his own show */
  | { g: 'news'; rounds: { s: Sentence; card: string; art: string }[] }
  /** rub the fog off the crystal balls */
  | { g: 'crystal'; rounds: (Pick3 & { say: string })[] }
  /** the time machine: yesterday, now, tomorrow */
  | { g: 'time'; rounds: { s: Sentence; card: string; art: string; when: number }[]; free: { art: string; all: Sentence[] }[] }
  | { g: 'doctor'; patients: Patient[]; cures: Thing[] }
  /** three pictures in the right order make a film */
  | { g: 'order'; rounds: Stop[][] }
  /** a storybook: choose who, where, what happened; then tell it */
  | { g: 'tale'; pages: Stop[][] }
  | { g: 'party'; guests: { art: string; voice: Voice; turn: Turn }[] }
  /* ---- src/games/Together.tsx ---- */
  /** he is the genie: rub the lamp, give the friends what they need for their wish; then his own wish comes true */
  | { g: 'wish'; rounds: (Pick3 & { who: string; voice: Voice })[]; own: Stop[] }
  /** the gorilla has an idea: throw him what they need; then the child has the ideas */
  | { g: 'ideas'; rounds: (Pick3 & { doing: string })[]; own: Stop[] }
  /** knock on the doors and ask, until a monster says yes; then the monsters ask him */
  | { g: 'hotel'; rounds: { q: Sentence; card: string; pic: string; doors: { who: string; yes: boolean }[] }[]; asks: { q: Sentence; card: string; pic: string; who: string }[] }
  /** turn the hand of the big clock to morning, day or night; then his own day, told and played back */
  | { g: 'clock'; rounds: { s: Sentence; card: string; art: string; when: number }[]; own: Stop[][] }
  /** the telephone rings: pick up, talk, hang up; then dial a number */
  | { g: 'phone'; calls: Call[]; dial: Call & { name: string; number: number[] }; last: Call }
  /** a round window on a long picture: is there a…? how many…? then tell what there is */
  | { g: 'scope'; scenes: { bg: string[]; things: { art: string; n: number; s: Sentence }[]; asks: { s: Sentence; card: string; q: string; n: number; count: boolean }[] }[] }
  /** clue after clue, tap everybody it fits; then he describes somebody himself */
  | { g: 'guess'; faces: Face[]; rounds: { id: string; clues: { s: Sentence; card: string; fits: string[] }[] }[] }
  /** the bird flies over the owners: drop the thing at the right moment; then say whose it is */
  | { g: 'drop'; rounds: { s: Sentence; card: string; thing: string; owner: string; crowd: { name: string; art: string; voice: Voice }[] }[]; tell: Stop[] }
  /** bet who is bigger, faster, taller; watch; say it */
  | { g: 'contest'; rounds: { kind: Contest; q: string; two: Rival[]; win: number; s: Sentence; card: string }[] }
  /** the crown goes to the biggest, the fastest, the loudest: try them, then put it on */
  | { g: 'crown'; rounds: { q: string; kind: Contest; three: (Rival & { voice: Voice; noise: string })[]; win: number; s: Sentence; card: string }[] }
  /* ---- src/games/Explain.tsx ---- */
  /** the tailor: say what is wrong (too big, too short, too loud), then make it right */
  | { g: 'fit'; rounds: Fit[] }
  /** two heads that like different things; then what he likes and doesn't like */
  | { g: 'heads'; rounds: { s: Sentence; card: string; /** two foods, and whose they are */ tray: (Thing & { sam: boolean })[] }[]; foods: Thing[]; says: Record<string, Sentence> }
  /** past the sleeping giant: whisper every rule; at the end he may shout */
  | { g: 'whisper'; rounds: Stop[] }
  /** he makes the weather with his hands and his breath; then he tells what he does in it */
  | { g: 'weather'; rounds: (Stop & { sky: Sky; wish: string })[]; asks: { sky: Sky; q: string; hint: string; ideas: Turn['ideas'] }[] }
  /** turn two wheels until they show the sentence, and the stone door opens */
  | { g: 'lock'; rounds: { s: Sentence; card: string; wheels: { arts: string[]; right: number }[]; behind: { art: string; voice: Voice; says: string } }[]; last: Sentence }
  /** ask everybody, look with the magnifying glass, find out who it was */
  | { g: 'case'; cases: Case[] }
  /** the film stops: what is going to happen? */
  | { g: 'film'; rounds: { s: Sentence; card: string; before: string; after: string; answer: string; options: Thing[]; noise: 'crack' | 'pop' | 'whoosh' | 'yay' | 'flush' | 'oops' }[] }
  /** cook with the hands: take, cut, wash, pour, mix, blow, wait, say it */
  | { g: 'pot'; recipes: { q: string; steps: Step[]; art: string; ta: string }[]; own: (Thing & { card: string; /** the same step as the first, second and last one */ says: Sentence[] })[] }
  /** clue after clue lays a plank on the bridge; then his own riddle */
  | { g: 'riddle'; rounds: { card: string; clues: Sentence[]; guess: Sentence; answer: string; options: Thing[] }[]; own: (Stop & { guess: string })[] }
  /** he is the host of the big show: he asks the guests, then the friends ask him */
  | { g: 'show'; guests: { who: string; voice: Voice; asks: (Stop & { re: string })[] }[]; turns: { who: string; voice: Voice; turn: Turn }[] };
export interface Thing { name: string; art: string }
export type Sky = 'rain' | 'snow' | 'wind' | 'sun';
/** something that can be done with the hands (or the breath, or the voice) */
export type How = 'tap' | 'rub' | 'push' | 'hold' | 'stir' | 'blow' | 'wait' | 'say';
export interface Fit { kind: 'hat' | 'scarf' | 'loud' | 'hot'; who: string; voice: Voice; s: Sentence; card: string; q: string; /** where the slider starts, and where it is right */ at: number; from: number; to: number; /** what the customer says while it is wrong */ low: string; high: string }
export interface Step { s: Sentence; card: string; art: string; how: How; answer: string; options: Thing[] }
/** tell = what happened; stain = what only the magnifying glass shows; guilty = which of the suspects */
export interface Case { art: string; tell: string; q: Sentence; card: string; stain: string; suspects: { who: string; voice: Voice; alibi: string }[]; guilty: number }
/** hello = how the friend starts, q… = the talk, bye = the end of it */
export interface Call { who: string; voice: Voice; hello: string; turn: Turn; bye: string }
/** size = how big it stands on the stage, in % of its width */
export interface Rival extends Thing { size: number }
export type Contest = 'big' | 'small' | 'tall' | 'fast' | 'slow' | 'loud' | 'strong';
export interface Face { id: string; art: string; she: boolean; says: Sentence[] }
export interface Stop extends Thing { s: Sentence; card: string }
/** say = what the friend says; pic = something to look at; replies: the first one is right */
export interface Reply { who: string; voice: Voice; say: string; pic?: string; replies: [string, string][] }
/** why = what is wrong; cure = the thing that helps; give = what the doctor says; thanks = what the patient says then */
export interface Patient { who: string; voice: Voice; why: string; cure: string; give: string; thanks: string }
/** q = the host asks, art = something to look at, hint = how Leo would answer, re = what the host says then */
/** a question that he answers in his own words. `ideas`: three pictures of what he could say: the picture of `hint`, and two more answers ("picture words") */
export interface Turn { q: string; art: string; hint: string; re: string; ideas: [string, string, string] }
export interface Idea { art: string; text: string }
export type Size = 'big' | 'small';
export interface Furniture { art: string; preps: Prep[] }
export interface Kid { name: string; art: string }
export interface Taste { art: string; ask: string; like: Sentence; dont: Sentence }
/** one step of a moving game */
export type Act =
  /** the friend says what to do, or something funny */
  | { tell: string; pic?: string }
  /** he moves: the picture shows how, music plays */
  | { go: string; how?: 'hop' | 'sway' | 'spin' | 'stomp' | 'march' | 'sneak' | 'slow' | 'fast' | 'grow' | 'still'; secs?: number }
  /** statue! nobody moves */
  | { freeze: string; secs?: number }
  /** he runs off, finds something or goes somewhere, and comes back */
  | { hunt: string; secs?: number }
  /** the friend asks, he answers aloud and the phone listens; `open`: every answer is right */
  | { say: Sentence; ask: string; pic?: string; open?: boolean };
export interface Moves { name: string; intro: string; end: string; /** before the rounds */ first?: Act[]; rounds: Act[][] }
export interface Move { art: string; ask: string; can: Sentence; cant: Sentence; /** something a child can really try at home */ real?: boolean }

export interface SceneStory {
  title: string;
  bg: string;
  cast?: Cast;
  actors: Actor[];
  beats: Beat[];
  /** pictures that only the code of a game knows, so that the phone can fetch them ahead */
  pics?: string[];
  /** a scene with magic words: the words, and when people say them. `first`: he does not know them yet; `aloud`: the card says them at the beginning */
  spell?: { text: string; when: string; first?: boolean; aloud?: boolean };
}

/** who plays which part in a world's scenes */
export interface Cast {
  /** the grown-up who asks (Mum, Grandpa, a teacher) */
  host: { id: string; voice: Voice; talk: string; stand: string };
  /** the child character who answers (Leo, Mia) */
  kid: { id: string; voice: Voice; point: string; stand: string; jump: string };
}

export interface World {
  bg: string;
  people: Actor[];
  spots: Record<Home, { x: number; y: number; size: number; motion?: MotionName }[]>;
  cast: Cast;
}

export type Episode = 'echo' | 'chant' | 'find' | 'build' | 'judge' | 'talk' | 'mystery' | 'catch' | 'sort' | 'snap' | 'pop' | 'paint' | 'face' | 'hide' | 'board' | 'coach' | 'spot' | 'serve' | 'map' | 'taste' | 'lunch' | 'doit' | 'memory' | 'put' | 'torch' | 'detect' | 'blank' | 'count' | 'machine' | 'bus' | 'fish' | 'missing' | 'chat' | 'mine' | 'museum' | 'snow' | 'shop' | 'shadow' | 'reply' | 'album' | 'trip' | 'news' | 'crystal' | 'time' | 'doctor' | 'order' | 'tale' | 'party' | 'move'
  | 'wish' | 'ideas' | 'hotel' | 'clock' | 'phone' | 'scope' | 'guess' | 'drop' | 'contest' | 'crown'
  | 'fit' | 'heads' | 'whisper' | 'weather' | 'lock' | 'case' | 'film' | 'pot' | 'riddle' | 'show';

export interface Day {
  id: string;
  n: number;
  unit: number;
  title: string;
  /** colour-coded pattern shown at the start, e.g. [I see] [a] [thing] */
  recipe: Word[];
  intro: string; // Owl's first line
  story: StoryPage[];
  /** a situation story; when present it is played instead of the picture story */
  scene?: SceneStory;
  /** the place the day's practice happens in (bg, where Leo and Mum stand) */
  world?: World;
  /** the order of in-world games for this day (each day mixes them differently) */
  flow?: Episode[];
  /** the sorting game's question and its two answers (card.thing.value says which) */
  sort?: { prompt: string; options: { label: string; art: string; value: string }[] };
  chant: Sentence[];
  cards: Card[];
  /** the painting game: its colours, the colourless picture of a thing, and the sentence for a painted thing */
  paint?: { colours: { name: string; art: string }[]; base: (thing: string) => string; say: (thing: string, colour: string) => Sentence };
  /** the face maker: feelings with drawn eyes and mouths, and their sentences */
  faces?: { feeling: string; card: string; s: Sentence }[];
  /** the coach game: the animals, standing still, and a little picture for each action */
  coach?: { animals: { name: string; art: string }[]; actions: { name: string; icon: string }[] };
  /** spotlight game: the same action by one animal and by many */
  twins?: [Card, Card][];
  /** kitchen and lunch games: food name → art, and the two children */
  foods?: Record<string, string>;
  kids?: Kid[];
  taste?: Taste[];
  moves?: Move[];
  /** the detective's lost things and the furniture they can hide at */
  lost?: { name: string; art: string; q: Sentence; card: string }[];
  room?: Furniture[];
  /** the day's conversation with the host */
  chat?: Turn[];
  /** the counting game's snacks: [one, many, art] */
  snacks?: [string, string, string][];
  /** the toy machine's last round: everything he can make of one thing */
  toy?: { thing: string; colours: string[]; make: Record<string, Sentence> };
  /** the shop's shelf, with prices in coins */
  shelf?: (Stop & { price: number })[];
  /** went / ate / saw, or the pages of a storybook: what can be chosen at each step */
  stops?: Stop[][];
  /** things that happen in order: first, then, last */
  orders?: Stop[][];
  /** the time machine: one action yesterday, now and tomorrow */
  times?: { art: string; all: [Card, Card, Card] }[];
  guests?: { art: string; voice: Voice; turn: Turn }[];
  /** review days: the cards of earlier days, one list per day, for the balloon game */
  review?: Card[][];
  /** for grown-ups: what to practise at home */
  tip: string;
  /** reward sticker art key */
  sticker: string;
}

export interface Unit {
  n: number;
  title: string;
  colour: string;
}
