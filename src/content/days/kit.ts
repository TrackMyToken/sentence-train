import { LEO_MUM } from '../practice';
import type { Actor, Beat, Cast, Sentence, Voice, World } from '../types';

/** A host drawn in four poses (stand, talk, cheer, wow), Leo, and short helpers to write the day's story. */
export function host(id: string, voice: Voice, size = 26) {
  const art = (pose: string) => `people/${id}-${pose}`;
  const cast: Cast = { host: { id, voice, talk: art('talk'), stand: art('stand') }, kid: LEO_MUM.kid };
  const line = (who: string, v: Voice, l: Sentence | string, pose: string, rest: string): Beat[] => [
    { do: 'pose', who, art: pose },
    typeof l === 'string' ? { do: 'say', who, voice: v, text: l } : { do: 'say', who, voice: v, s: l },
    { do: 'pose', who, art: rest },
  ];
  return {
    cast,
    world: (bg: string, spots: World['spots']): World => ({
      bg, cast, spots,
      people: [
        { id: 'leo', art: 'people/leo-stand', x: 11, y: 97, size: 21, z: 5 },
        { id, art: art('stand'), x: 89, y: 98, size, z: 5 },
      ],
    }),
    /** Leo starts outside on the left, the host stands on the right */
    actors: (...more: Actor[]): Actor[] => [
      { id: 'leo', art: 'people/leo-walk1', x: -12, y: 97, size: 21, z: 6 },
      { id, art: art('stand'), x: 89, y: 98, size, z: 5 },
      ...more,
    ],
    leoComes: (): Beat[] => [{ do: 'move', who: 'leo', to: 11, walk: ['people/leo-walk1', 'people/leo-walk2'], end: 'people/leo-stand' }],
    owl: (text: string): Beat[] => [{ do: 'say', who: 'hoot', voice: 'hoot', text }],
    says: (l: Sentence | string, pose: 'talk' | 'cheer' | 'wow' = 'talk') => line(id, voice, l, art(pose), art('stand')),
    leo: (l: Sentence | string, pose: 'point' | 'jump' | 'wave' = 'point') => line('leo', 'kid', l, `people/leo-${pose}`, 'people/leo-stand'),
    /** Leo speaks, and stays the way he looks */
    me: (text: string): Beat[] => [{ do: 'say', who: 'leo', voice: 'kid', text }],
    /** somebody else speaks */
    other: (who: string, v: Voice, text: string): Beat[] => [{ do: 'say', who, voice: v, text }],
    ask: (text: string, s: Sentence): Beat[] => [{ do: 'pose', who: id, art: art('talk') }, { do: 'ask', voice, look: id, text, s }, { do: 'pose', who: id, art: art('stand') }],
    show: (who: string, from: 'left' | 'right' | 'top' | 'pop' = 'pop'): Beat[] => [{ do: 'show', who, from }],
    hide: (who: string): Beat[] => [{ do: 'hide', who }],
    turn: (who: string, to: string): Beat[] => [{ do: 'pose', who, art: to, splash: true }],
  };
}
/** three places in the middle, clear of the speech bubbles */
export const THREE: World['spots'] = { middle: [{ x: 50, y: 98, size: 22 }, { x: 70, y: 88, size: 19 }, { x: 30, y: 88, size: 19 }] };
/** the same three, a bit bigger, for pictures made of a thing and its place */
export const ROOMY: World['spots'] = { middle: [{ x: 50, y: 98, size: 24 }, { x: 70, y: 82, size: 22 }, { x: 31, y: 82, size: 22 }] };
export const prop = (id: string, art: string, x = 50, size = 24, y = 96): Actor => ({ id, art, x, y, size, z: 4, hidden: true });
