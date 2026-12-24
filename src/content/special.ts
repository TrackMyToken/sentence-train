import { text } from './build';
import type { Card, Day, GameData, Sentence, Stop, Voice } from './types';

/* What the content of the one-of-a-kind games shares (more.ts, together.ts, explain.ts). */
export const rnd = (n: number) => Math.floor(Math.random() * n);
export const shuffle = <T,>(a: T[]) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** a title for the owl, a small caption, the rounds, everything that can be said, and pictures that only the game itself knows */
export interface Game { hoot: string; caption: string; pics?: string[]; build: (day: Day) => GameData; lines: (day: Day) => [string, Voice][] }
/** the voices of the host and of Leo */
export const H = (d: Day) => d.world!.cast.host.voice;
export const K = (d: Day) => d.world!.cast.kid.voice;
/** the words of a sentence, one by one, for a tap on a word card */
export const single = (s: Sentence): [string, Voice][] => s.words.map((w) => [w.t.replace(/,/g, ''), 'hoot']);
export const both = (d: Day, s: Sentence): [string, Voice][] => [[text(s), H(d)], [text(s), K(d)], ...single(s)];
export const by = (l: string[], v: Voice): [string, Voice][] => l.map((t) => [t, v]);

/** hear a sentence, pick one of three pictures; the lists of a review day take turns */
export function pick3(day: Day, rounds: number) {
  const lists = (day.review ?? [day.cards]).map((l) => shuffle(l));
  return Array.from({ length: rounds }, (_, i) => {
    const l = lists[i % lists.length], c = l.pop()!;
    const pool = (day.review ?? [day.cards])[i % lists.length].filter((x) => x.s.id !== c.s.id);
    const twin = c.thing!.pair ? pool.find((x) => x.thing!.pair === c.thing!.pair) : undefined;
    const wrong = [twin, ...shuffle(pool.filter((x) => x !== twin))].filter((x): x is Card => !!x).slice(0, 2);
    return { s: c.s, card: c.id, answer: c.id, options: shuffle([c, ...wrong]).map((x) => ({ id: x.id, art: x.thing!.art })) };
  });
}
/** a card as something to choose; the frame around its picture ("want:") is left out */
export const stop = (c: Card): Stop => ({ name: c.thing!.name, art: c.thing!.art.replace(/^(want|lets|ask|morn|noon|night|when:\w+\||soon):?/, ''), s: c.s, card: c.id });
export const named = (day: Day, name: string) => day.cards.find((c) => c.thing!.name === name)!;
