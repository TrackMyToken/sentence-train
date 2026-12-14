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

export type MotionName = 'bob' | 'bounce' | 'wiggle' | 'float' | 'swim' | 'drive' | 'pop' | 'none';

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
  thing?: { name: string; art: string; home: Home; motion?: MotionName };
}

/** where a thing belongs in a scene */
export type Home = 'pond' | 'sky' | 'path' | 'grass';

export interface StoryPage {
  scene: Scene;
  s: Sentence;
}

/* ---------- situation stories: characters walk, find things and talk ---------- */
export type Voice = 'hoot' | 'kid' | 'mum';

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
  | { do: 'pose'; who: string; art: string; flip?: boolean }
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
  | { do: 'clap'; n: number; gap: number };

export interface SceneStory {
  title: string;
  bg: string;
  actors: Actor[];
  beats: Beat[];
}

export interface World {
  bg: string;
  people: Actor[];
  spots: Record<Home, { x: number; y: number; size: number; motion?: MotionName }[]>;
}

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
  chant: Sentence[];
  cards: Card[];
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
