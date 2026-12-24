import { S } from './build';
import type { Sentence } from './types';

/** What Leo does, in three times: now, yesterday, tomorrow. One table, so the three always fit together. */
interface Verb { ing: string; ed: string; obj?: string; art: string }
export const VERBS: Record<string, Verb> = {
  play: { ing: 'playing', ed: 'played', obj: 'with my blocks', art: 'leo-do/play' },
  dance: { ing: 'dancing', ed: 'danced', art: 'leo-do/dance' },
  jump: { ing: 'jumping', ed: 'jumped', art: 'leo-do/jump' },
  paint: { ing: 'painting', ed: 'painted', obj: 'a picture', art: 'leo-do/paint' },
  cook: { ing: 'cooking', ed: 'cooked', obj: 'soup', art: 'leo-do/cook' },
  wash: { ing: 'washing', ed: 'washed', obj: 'my hands', art: 'leo-do/wash' },
  hug: { ing: 'hugging', ed: 'hugged', obj: 'my teddy', art: 'leo-do/hug' },
  watch: { ing: 'watching', ed: 'watched', obj: 'TV', art: 'leo-do/watch' },
  swim: { ing: 'swimming', ed: 'swam', art: 'leo-do/swim' },
  read: { ing: 'reading', ed: 'read', obj: 'a book', art: 'leo-do/read' },
  fly: { ing: 'flying', ed: 'flew', art: 'leo-do/fly' },
  sing: { ing: 'singing', ed: 'sang', obj: 'a song', art: 'leo-do/sing' },
  ride: { ing: 'riding', ed: 'rode', obj: 'my bike', art: 'leo-do/bike' },
  climb: { ing: 'climbing', ed: 'climbed', obj: 'a tree', art: 'leo-do/climb' },
  sleep: { ing: 'sleeping', ed: 'slept', art: 'leo-do/sleep' },
};
const obj = (v: string) => (VERBS[v].obj ? ` ${VERBS[v].obj.replace(/ /g, '_')}:thing` : '');
/** I am cooking soup. */
export const now = (v: string, end: Sentence['end'] = '.') => S(`I:who@icon/me am:doing ${VERBS[v].ing}:doing@${VERBS[v].art}${obj(v)}`, end);
/** Yesterday, I cooked soup. */
export const past = (v: string, end: Sentence['end'] = '.') => S(`Yesterday,:where@icon/yesterday I:who@icon/me ${VERBS[v].ed}:doing@${VERBS[v].art}${obj(v)}`, end);
/** Tomorrow, I will cook soup. */
export const will = (v: string, end: Sentence['end'] = '.') => S(`Tomorrow,:where@icon/tomorrow I:who@icon/me will:doing ${v}:doing@${VERBS[v].art}${obj(v)}`, end);
/** the same thing said to him: "you will swim" */
export const youWill = (v: string) => `Tomorrow, you will ${v}${VERBS[v].obj ? ` ${VERBS[v].obj.replace('my', 'your')}` : ''}!`;
