import type { Card, Idea, Layer, MotionName, Role, Scene, Sentence, Turn, Word } from './types';

/**
 * Tiny sentence language so content stays readable:
 *   S('I:who see:doing a:small dog:thing@dog')
 * word:role, @pic adds a sticker picture (sticker/<pic>), "_" stands for a space ("ice_cream").
 */
export function S(src: string, end: Sentence['end'] = '.'): Sentence {
  const words: Word[] = src.split(' ').map((tok) => {
    // a made-up picture is written with ';' ("@like;food/pizza"), because ':' already splits the word
    const [main, raw] = tok.split('@');
    const pic = raw?.replace(/;/g, ':').replace(/_/g, ' ');
    const [t, r] = main.split(':');
    return { t: t.replace(/_/g, ' '), r: (r || 'small') as Role, pic: pic ? (pic.includes('/') ? pic : `sticker/${pic}`) : undefined };
  });
  const id = words.map((w) => w.t.toLowerCase()).join('-') + (end === '?' ? '-q' : '');
  return { id, words, end };
}

export const text = (s: Sentence) => s.words.map((w) => w.t).join(' ') + s.end;

/** a single sticker standing in the middle of a backdrop */
export function solo(art: string, bg = 'meadow', motion: MotionName = 'bob', size = 46): Scene {
  return { bg, layers: [{ art, x: 50, y: 88, size, motion }] };
}

export function layer(art: string, x: number, y: number, size: number, motion?: MotionName, more: Partial<Layer> = {}): Layer {
  return { art, x, y, size, motion, ...more };
}

export function card(s: Sentence, scene: Scene, ask: string, group?: string): Card {
  return { id: s.id, s, scene, ask, group };
}

export const art = (n: string) => (n.includes('/') ? n : `sticker/${n}`);
export const an = (noun: string) => (/^[aeiou]/i.test(noun) ? 'an' : 'a');

/** the three pictures under a free question, and what Leo says when he taps one */
export const ideasOf = (t: Pick<Turn, 'hint' | 'ideas'>): Idea[] => t.ideas.map((x, i) => { const at = i ? x.indexOf(' ') : x.length; return { art: x.slice(0, at), text: x.slice(at + 1) || t.hint }; });
