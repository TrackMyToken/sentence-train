import { art, clips } from 'virtual:files';
import { ideasOf } from '../content/build';
import { gameLines } from '../content/games';
import { CHEER, L, PRAISE, SPELL } from '../content/lines';
import { moreLines } from '../content/more';
import { MOVES, moveLines } from '../content/moves';
import { practiceLines } from '../content/practice';
import type { Day, Turn } from '../content/types';
import { artUrl } from '../ui/kit';
import { clipKey, clipUrl } from './audio';
import { keep } from './keep';

/*
 * The phone fetches the sentences and pictures of a lesson before they are needed, the first games first.
 * So nobody waits for a picture, the friends answer at once, and the train may go into a tunnel.
 */
const recorded = new Set(clips.match(/.{8}/g)), drawn = new Set(art);
const clip = (text: string, voice: string) => (recorded.has(clipKey(text, voice)) ? [clipUrl(text, voice)] : []);

/** everything that is said or shown in a piece of a lesson */
function filesOf(piece: unknown): string[] {
  const texts = new Set<string>(), pics = new Set<string>(), voices = new Set(['hoot', 'kid', 'mum']), seen = new Set<unknown>();
  const walk = (x: unknown) => {
    if (typeof x === 'string') { (x.includes('/') ? pics : texts).add(x); return; }
    if (!x || typeof x !== 'object' || seen.has(x)) return;
    seen.add(x);
    const o = x as { words?: { t: string }[]; end?: string; voice?: unknown; ideas?: unknown; hint?: unknown };
    if (Array.isArray(o.words) && o.end !== undefined) texts.add(o.words.map((w) => w.t).join(' ') + o.end);
    if (typeof o.voice === 'string') voices.add(o.voice);
    if (Array.isArray(o.ideas) && typeof o.hint === 'string') walk(ideasOf({ hint: o.hint, ideas: o.ideas as Turn['ideas'] }));
    Object.values(x).forEach(walk);
  };
  walk(piece);
  const out: string[] = [];
  // a picture can be made of others ("why:leo-is/sad|lost:sticker/kite"), move (two frames), or be a friend in all his poses
  for (const p of pics) for (const k of p.split(/[|:;]/)) for (const one of [k, `${k}1`, `${k}2`, ...['stand', 'talk', 'cheer', 'wow'].map((x) => `${k}-${x}`)]) if (drawn.has(one)) out.push(artUrl(one));
  if ([...pics].some((p) => p.includes('paint/'))) out.push(...art.filter((k) => k.startsWith('paint/')).map(artUrl));
  for (const t of texts) for (const line of t.includes(',') ? [t, t.replace(/,/g, '')] : [t]) for (const v of voices) out.push(...clip(line, v));
  return out;
}

export const ahead = (pieces: unknown[]) => keep(pieces.flatMap(filesOf));

/** a whole lesson: `now` comes first, then what Hoot says in every lesson, then the rest */
export function lessonAhead(day: Day, now: unknown[], rest: unknown[]) {
  const every = [art.filter((k) => k.startsWith('owl/')), ['leo-do/stretch', 'leo-do/medal', 'leo-do/sleep'], L, PRAISE, CHEER, SPELL];
  const lines = [...practiceLines(day), ...gameLines(day), ...moreLines(day), ...moveLines(day)].flatMap(([t, v]) => clip(t, v));
  // things that stand in the code of the games and not in a lesson (ship, treasure chest, paint pots); once fetched they stay
  const things = [...art.filter((k) => /^(prop|train)\/|^paint\/(pot|fish)-/.test(k)), 'sticker/bush', 'sticker/crown', 'people/gogo-cheer', 'people/muffin-talk', 'face/blank', 'kids/sam-happy', 'kids/zoe-happy'];
  keep([...[...now, ...every, ...rest, day, MOVES[day.id]].flatMap(filesOf), ...lines, ...filesOf(things)]);
}
