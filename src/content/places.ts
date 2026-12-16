import { S } from './build';
import type { Sentence } from './types';

/*
 * Where things are: on, in, under, next to, behind.
 * The picture key "pos:on|sticker/cat|home/bed" is drawn from two pictures with the numbers below
 * (percent of a square): where the furniture stands, and where a thing sits on, in, under or behind it.
 */
export type Prep = 'on' | 'in' | 'under' | 'next to' | 'behind';
/** x = centre, b = bottom, s = size; back = drawn behind; clip = % cut off its bottom (it sits inside) */
export interface Spot { x: number; b: number; s: number; back?: boolean; clip?: number }
interface Place { w: number; x: number; at: Partial<Record<Prep, Spot>> }
const PLACE: Record<string, Place> = {
  'home/bed': { w: 98, x: 1, at: { on: { x: 54, b: 46, s: 46 }, under: { x: 50, b: 3, s: 36 } } },
  'home/table': { w: 84, x: 8, at: { on: { x: 50, b: 59, s: 42 }, under: { x: 50, b: 2, s: 43 } } },
  'home/chair': { w: 94, x: 3, at: { on: { x: 50, b: 49, s: 46 }, under: { x: 50, b: 3, s: 37 } } },
  'home/box': { w: 86, x: 2, at: { in: { x: 45, b: 27, s: 56, clip: 24 }, behind: { x: 78, b: 36, s: 46, back: true } } },
  'home/throne': { w: 94, x: -6, at: { on: { x: 41, b: 30, s: 46 }, behind: { x: 78, b: 22, s: 46, back: true } } },
  'home/rock': { w: 78, x: -2, at: { behind: { x: 72, b: 30, s: 50, back: true } } },
  'home/tent': { w: 84, x: -2, at: { behind: { x: 72, b: 28, s: 50, back: true } } },
  'home/bush': { w: 80, x: -2, at: { behind: { x: 72, b: 30, s: 50, back: true } } },
  'sticker/tree': { w: 84, x: -4, at: { behind: { x: 56, b: 3, s: 44, back: true } } },
};
const BESIDE = { w: 64, x: -3, spot: { x: 79, b: 0, s: 44 } as Spot };
export function layout(prep: Prep, place: string): { w: number; x: number; spot: Spot } {
  const p = PLACE[place];
  if (prep === 'next to' || !p?.at[prep]) return BESIDE;
  return { w: p.w, x: p.x, spot: p.at[prep]! };
}
export const pos = (prep: Prep, thing: string, place: string) => `pos:${prep}|${thing}|${place}`;

/** a small picture for the word itself: a ball and a table, a box or a rock */
export const PREP_ART: Record<Prep, string> = {
  on: pos('on', 'sticker/ball', 'home/table'),
  under: pos('under', 'sticker/ball', 'home/table'),
  in: pos('in', 'sticker/ball', 'home/box'),
  'next to': pos('next to', 'sticker/ball', 'home/box'),
  behind: pos('behind', 'sticker/ball', 'home/rock'),
};
export const nameOf = (art: string) => art.split('/')[1];
const w_ = (p: Prep) => `${p.replace(' ', '_')}:where@${PREP_ART[p].replace(/:/g, ';').replace(/ /g, '_')}`;
/** The cat is under the bed. */
export const thingIs = (name: string, art: string, prep: Prep, place: string, end: Sentence['end'] = '.') => S(`The:small ${name}:who@${art} is:doing ${w_(prep)} the:small ${nameOf(place)}:thing@${place}`, end);
/** It is under the bed. */
export const itIs = (prep: Prep, place: string, end: Sentence['end'] = '.') => S(`It:who@owl/think is:doing ${w_(prep)} the:small ${nameOf(place)}:thing@${place}`, end);
/** Where is the key? */
export const whereIs = (name: string, art: string) => S(`Where:ask@owl/think is:doing the:small ${name}:who@${art}`, '?');
