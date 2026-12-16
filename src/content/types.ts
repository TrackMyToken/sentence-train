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
export type Voice = 'hoot' | 'kid' | 'mum' | 'grandpa' | 'girl' | 'dad' | 'teacher' | 'monkey' | 'nana' | 'bear' | 'coach' | 'parrot' | 'pig' | 'croc' | 'bunny' | 'goat' | 'hero' | 'raccoon' | 'mouse' | 'fox' | 'frog' | 'alien';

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
  | { do: 'pose'; who: string; art: string; flip?: boolean; splash?: boolean }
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
  | { do: 'build'; who: string; voice: Voice; s: Sentence; card: string }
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
  | { g: 'memory'; boards: { s: Sentence; card: string; art: string }[][] }
  /** put it there: the room has one or two pieces of furniture, each with its spots */
  | { g: 'put'; rounds: { s: Sentence; card: string; say: string; thing: string; place: string; prep: Prep; room: Furniture[] }[] }
  | { g: 'torch'; rounds: Pick3[] }
  /** the child asks "Where is the key?" (he picks what), the host tells him where, he looks there */
  | { g: 'detect'; room: Furniture[]; hidden: { name: string; art: string; q: Sentence; s: Sentence; card: string; place: string; prep: Prep }[] }
  /** a sentence with a hole: pick the missing little word, and the rocket gets fuel */
  | { g: 'blank'; rounds: { s: Sentence; card: string; art: string; said: string; prep: Prep; preps: Prep[] }[] };
export interface Furniture { art: string; preps: Prep[] }
export interface Kid { name: string; art: string }
export interface Taste { art: string; ask: string; like: Sentence; dont: Sentence }
export interface Move { art: string; ask: string; can: Sentence; cant: Sentence; /** something a child can really try at home */ real?: boolean }

export interface SceneStory {
  title: string;
  bg: string;
  cast?: Cast;
  actors: Actor[];
  beats: Beat[];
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

export type Episode = 'echo' | 'chant' | 'find' | 'build' | 'judge' | 'talk' | 'mystery' | 'catch' | 'sort' | 'snap' | 'pop' | 'paint' | 'face' | 'hide' | 'board' | 'coach' | 'spot' | 'serve' | 'map' | 'taste' | 'lunch' | 'doit' | 'memory' | 'put' | 'torch' | 'detect' | 'blank';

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
