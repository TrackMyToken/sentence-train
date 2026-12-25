import { SPELL } from './lines';
import type { Actor, Beat, MotionName, Voice } from './types';

/* Short helpers to write the little magic words scenes (magic.ts, today.ts). */

/** one situation: something happens (`before`), he says the words, and they make something happen (`after`) */
export interface Spell {
  /** the words of this situation, if they are a little different ("I want some milk, please!") */
  say?: string;
  bg: string;
  cast: Actor[];
  before: Beat[];
  after: Beat[];
}

/* ---------- who can be there: voice and size ---------- */
export const FRIEND: Record<string, [Voice, number]> = {
  mum: ['mum', 27], gpa: ['grandpa', 29], dad: ['dad', 28], nana: ['nana', 27], rosie: ['teacher', 27], momo: ['monkey', 22], mia: ['girl', 22], kiki: ['coach', 27], bruno: ['bear', 30],
  polly: ['parrot', 26], pippo: ['pig', 26], lolly: ['bunny', 26], gus: ['goat', 26], zoom: ['hero', 26], tilly: ['mouse', 20], rocky: ['raccoon', 26], fern: ['fox', 26], bolt: ['robot', 26], bao: ['panda', 28], benny: ['beaver', 26], hootie: ['hoot', 28], hopper: ['frog', 26], zib: ['alien', 24],
  dilly: ['duck', 25], hetty: ['hippo', 27], toto: ['turtle', 26], kobi: ['koala', 26], dina: ['dino', 28], pingo: ['penguin', 25], gigi: ['giraffe', 28], ella: ['mammoth', 29],
  cami: ['camel', 28], olive: ['ostrich', 27], spike: ['hedgehog', 25], zuri: ['zebra', 27], drago: ['dragon', 26], taro: ['tiger', 29], ollie: ['otter', 26], luna: ['cat', 25],
  jojo: ['genie', 27], gogo: ['gorilla', 29], muffin: ['monster', 25], rudi: ['rooster', 26], otto: ['octopus', 29], molly: ['mole', 25], poppy: ['poodle', 27], maggie: ['magpie', 24], zippy: ['snail', 26], rory: ['lion', 29],
  sissi: ['spider', 27], sid: ['snake', 28], hugo: ['giant', 36], puffy: ['cloud', 27], tut: ['mummy', 23], biscuit: ['hound', 27], lala: ['llama', 28], wilma: ['witch', 27], boris: ['troll', 28], coco: ['croc', 27],
};
export const pose = (id: string, p: string) => (p.includes('/') ? p : `people/${id}-${p}`);
/** Leo, on the left */
export const leo = (x = 14, art = 'stand', size = 22): Actor => ({ id: 'leo', art: pose('leo', art), x, y: 97, size, z: 6 });
/** a friend, on the right */
export const fr = (id: string, x = 87, more: Partial<Actor> = {}): Actor => ({ id, art: pose(id, 'stand'), x, y: 98, size: FRIEND[id][1], z: 5, ...more });
export const at = (id: string, art: string, x: number, size: number, y = 96, more: Partial<Actor> = {}): Actor => ({ id, art, x, y, size, z: 4, ...more });
export const off = (a: Actor): Actor => ({ ...a, hidden: true });
export const many = (n: number, make: (i: number) => Actor) => Array.from({ length: n }, (_, i) => make(i));

/* ---------- what happens ---------- */
export const hoot = (text: string): Beat[] => [{ do: 'say', who: 'hoot', voice: 'hoot', text }];
/** a friend talks, and then stands (or stays) in the pose `rest` */
export const tell = (id: string, text: string, p = 'talk', rest = 'stand'): Beat[] => [{ do: 'pose', who: id, art: pose(id, p) }, { do: 'say', who: id, voice: FRIEND[id][0], text }, { do: 'pose', who: id, art: pose(id, rest) }];
/** Leo talks; without `rest` he stays in the pose */
export const says = (text: string, p = 'point', rest = p): Beat[] => [{ do: 'pose', who: 'leo', art: pose('leo', p) }, { do: 'say', who: 'leo', voice: 'kid', text }, { do: 'pose', who: 'leo', art: pose('leo', rest) }];
/** an animal or a thing talks */
export const it = (who: string, voice: Voice, text: string): Beat[] => [{ do: 'say', who, voice, text }];
export const look = (who: string, art: string, more: { flip?: boolean; motion?: MotionName } = {}): Beat => ({ do: 'pose', who, art: pose(who, art), ...more });
export const turn = (who: string, art: string): Beat => ({ do: 'pose', who, art, splash: true });
export const show = (who: string, from: 'left' | 'right' | 'top' | 'pop' = 'pop', motion?: MotionName): Beat => ({ do: 'show', who, from, motion });
export const hide = (who: string): Beat => ({ do: 'hide', who });
export const go = (who: string, to: { x?: number; y?: number; size?: number; secs?: number }, together = false): Beat => ({ do: 'go', who, ...to, together });
export const with_ = true;
export const halt = (who: string): Beat => ({ do: 'halt', who });
export const night: Beat = { do: 'light', to: 'night' };
export const day: Beat = { do: 'light', to: 'day' };
export const sound = (s: Extract<Beat, { do: 'sound' }>['s']): Beat => ({ do: 'sound', s });
export const wait = (ms: number): Beat => ({ do: 'wait', ms });
export const clap = (n = 6, gap = 300): Beat => ({ do: 'clap', n, gap });
/** the same words once more, a moment later */
export const spell = (id: string, text: string, show?: string): Beat => ({ do: 'spell', id, text, how: 'now', show, ask: show ? SPELL.open : SPELL.more });
export const hearts = (n: number, x: number): Actor[] => many(n, (i) => off(at(`heart${i}`, 'icon/heart', x + [-14, 0, 14, -7, 8][i], 9, [52, 42, 54, 34, 30][i], { z: 8, motion: 'bob' })));
export const showHearts = (n: number): Beat[] => many(n, (i) => at(`heart${i}`, '', 0, 0)).map((h) => ({ do: 'show', who: h.id, from: 'pop' }));
