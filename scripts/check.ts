/* Every picture a lesson can show must exist: npm run check */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { DAYS } from '../src/content/course';
import { MAGIC } from '../src/content/magic';
import { MOVES } from '../src/content/moves';

const FOLDERS = readdirSync('public/art');
const found = new Map<string, string>();
const looks = (s: string) => FOLDERS.some((f) => s.startsWith(`${f}/`)) || /^(wash|school|museum|cure|leo-is|leo-as)\//.test(s);
/** keys inside made pictures: "why:leo-is/sad|lost:sticker/kite" → leo-is/sad, sticker/kite */
const add = (text: string, from: string) => {
  for (const part of text.replace(/;/g, ':').split(/[|:]/)) if (looks(part) && /^[\w-]+\/[\w-]+$/.test(part) && !found.has(part)) found.set(part, from);
};
const walk = (x: unknown, from: string): void => {
  if (typeof x === 'string') add(x, from);
  else if (Array.isArray(x)) x.forEach((y) => walk(y, from));
  else if (x && typeof x === 'object') Object.values(x).forEach((y) => walk(y, from));
};
DAYS.forEach((d) => {
  walk(d, `day ${d.n}`);
  walk(MOVES[d.id], `day ${d.n} moving`);
  const h = d.scene?.cast?.host;
  if (h && h.id !== 'mum' && d.chat) ['stand', 'talk', 'cheer', 'wow'].forEach((p) => add(`people/${h.id}-${p}`, `day ${d.n}`));
});
walk(MAGIC, 'magic words');
// keys written in the games themselves
for (const dir of ['src/games', 'src/content', 'src/screens', 'src/ui'])
  for (const f of readdirSync(dir).filter((n) => /\.tsx?$/.test(n)))
    for (const m of readFileSync(`${dir}/${f}`, 'utf8').matchAll(/['"`]([a-z:|;-]*[a-z-]+\/[a-z0-9-]+[a-z0-9|:;/-]*)['"`]/g)) add(m[1], f);

const has = (k: string) => existsSync(`public/art/${k}.webp`);
const emoji = new Set([...readFileSync('src/ui/kit.tsx', 'utf8').matchAll(/^ {2}'(icon\/[a-z]+)': '/gm)].map((m) => m[1]));
const missing = [...found].filter(([k]) => {
  if (k.startsWith('icon/')) return !emoji.has(k) && !has(k); // most are drawn as emoji
  if (k.startsWith('act/')) return !has(`${k}1`) || !has(`${k}2`); // two frames that move
  if (/^people\/(mum|momo|gpa|nana|mia)$/.test(k)) return !has(`${k}-talk`); // they only talk on the phone
  if (/^people\/[a-z]+$/.test(k)) return !has(`${k}-talk`) || !has(`${k}-cheer`) || !has(`${k}-stand`); // a friend, the game adds the pose
  return !has(k);
});
console.log(`pictures used: ${found.size} | missing: ${missing.length}`);
for (const [k, from] of missing) console.log(`  ${k}  (${from})`);
process.exitCode = missing.length ? 1 : 0;
