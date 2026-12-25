/**
 * Record every line Hoot says with a Mac voice into public/audio/<key>.m4a
 *
 *   npm run voice                 # uses the best installed Premium/Enhanced English voice
 *   npm run voice -- --voice "Ava (Premium)" --force
 *
 * Lines = everything in src/content/lines.ts + every sentence, question, intro and word
 * in the course. Clips that already exist are skipped, so adding a day only records new lines.
 */
import { execFile, execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { promisify } from 'node:util';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { audioKey, normalize } from '../src/engine/hash.ts';
import type { Voice } from '../src/content/types.ts';
import { DAYS } from '../src/content/course.ts';
import { CHEER, L, PRAISE } from '../src/content/lines.ts';
import { practiceLines } from '../src/content/practice.ts';
import { gameLines } from '../src/content/games.ts';
import { moreLines } from '../src/content/more.ts';
import { MOVES, moveLines } from '../src/content/moves.ts';
import { magicLines } from '../src/content/magic.ts';
import { EXTRA, titlesOf } from '../src/content/titles.ts';
import type { Sentence } from '../src/content/types.ts';

const OUT = 'public/audio';
const args = process.argv.slice(2);
const force = args.includes('--force');
const vi = args.indexOf('--voice');

function pickVoice(): string {
  if (vi >= 0) return args[vi + 1];
  const list = execFileSync('say', ['-v', '?'], { encoding: 'utf8' }).split('\n');
  const english = list.filter((l) => /\ben_(US|GB|AU|IE|IN)\b/.test(l));
  const prefer = ['Ava (Premium)', 'Zoe (Premium)', 'Evan (Premium)', 'Ava (Enhanced)', 'Zoe (Enhanced)', 'Samantha (Enhanced)'];
  for (const p of prefer) if (english.some((l) => l.startsWith(p))) return p;
  const good = english.find((l) => /Premium|Enhanced/.test(l));
  if (good) return good.split(/\s{2,}/)[0].trim();
  throw new Error('No Premium or Enhanced English voice installed. System Settings > Accessibility > Spoken Content > System voice > Manage Voices, then download "Ava (Premium)".');
}

const sentence = (s: Sentence) => s.words.map((w) => w.t).join(' ') + s.end;

/* each voice = the same Mac voice shaped differently (pitch, speed) */
/** pitch, and how fast it is spoken compared with Hoot */
const shape = (pitch: number, speed = 1) => `aresample=44100,asetrate=44100*${pitch},aresample=44100,atempo=${(speed / pitch).toFixed(3)},`;
const SHAPE: Record<Voice, string> = {
  hoot: '',
  // a young child: higher pitch, a touch quicker
  kid: 'aresample=44100,asetrate=44100*1.28,aresample=44100,atempo=0.84,',
  // Mum: a little warmer and lower than Hoot
  mum: 'aresample=44100,asetrate=44100*0.93,aresample=44100,atempo=1.06,',
  // Grandpa: deeper and a little slower
  grandpa: 'aresample=44100,asetrate=44100*0.80,aresample=44100,atempo=1.15,',
  // Dad: between Mum and Grandpa
  dad: 'aresample=44100,asetrate=44100*0.86,aresample=44100,atempo=1.1,',
  // Miss Rosie: light and cheerful, a little above Hoot
  teacher: 'aresample=44100,asetrate=44100*1.08,aresample=44100,atempo=0.95,',
  // Momo the monkey: small and squeaky
  monkey: 'aresample=44100,asetrate=44100*1.42,aresample=44100,atempo=0.8,',
  // Nana: soft and slow, lower than Mum
  nana: 'aresample=44100,asetrate=44100*0.9,aresample=44100,atempo=0.98,',
  // Bruno the bear: big and deep
  bear: 'aresample=44100,asetrate=44100*0.73,aresample=44100,atempo=1.24,',
  // Coach Kiki: bouncy and quick
  coach: 'aresample=44100,asetrate=44100*1.14,aresample=44100,atempo=0.98,',
  parrot: shape(1.36, 1.08), // Polly the DJ
  pig: shape(0.9, 1.02), // Chef Pippo
  croc: shape(0.76, 0.94), // Captain Coco
  bunny: shape(1.23, 1.0), // Lolly
  goat: shape(0.83, 0.95), // Farmer Gus
  hero: shape(1.06, 1.1), // Captain Zoom
  raccoon: shape(0.97, 0.92), // Ranger Rocky
  mouse: shape(1.5, 1.04), // Tilly
  fox: shape(1.17, 1.06), // Fern
  frog: shape(0.7, 1.0), // Detective Hopper
  alien: `${shape(1.3, 0.94)}aecho=0.8:0.6:22:0.3,`, // Zib, with a little space echo
  duck: shape(1.28, 1.08), // Dilly
  robot: `${shape(0.94, 0.96)}aecho=0.8:0.7:12:0.45,`, // Bolt, a little metallic
  hippo: shape(0.79, 1.04), // Hetty the bus driver
  otter: shape(1.1, 1.0), // Ollie
  turtle: shape(0.88, 0.88), // Miss Toto, slow
  koala: shape(0.92, 0.86), // Kobi, always sleepy
  dino: shape(0.68, 0.98), // Dina, very deep
  penguin: shape(1.33, 1.02), // Pingo
  panda: shape(0.84, 1.0), // Bao the shopkeeper
  tiger: shape(0.78, 0.92), // Taro the Great
  giraffe: shape(1.04, 0.9), // Gigi, calm and high up
  mammoth: shape(0.74, 0.9), // Ella the elephant
  camel: shape(0.81, 0.9), // Cami
  ostrich: shape(1.19, 1.12), // Olive, always in a hurry
  cat: shape(1.12, 0.9), // Luna, soft and mysterious
  hedgehog: shape(1.25, 1.1), // Professor Spike
  zebra: shape(0.98, 0.98), // Doctor Zuri
  beaver: shape(1.3, 1.18), // Benny, much too fast
  dragon: shape(1.15, 0.98), // Drago, a very small dragon
  genie: `${shape(0.82, 1.06)}aecho=0.8:0.55:45:0.28,`, // Jojo, a voice out of a lamp
  gorilla: shape(0.72, 0.95), // Gogo, bored
  monster: shape(1.18, 0.9), // Muffin, small and soft
  rooster: shape(1.27, 1.14), // Rudi, always loud
  octopus: shape(0.95, 1.08), // Otto, on eight telephones
  mole: shape(0.87, 0.92), // Molly
  poodle: shape(1.13, 1.04), // Poppy
  magpie: shape(1.36, 1.14), // Maggie
  snail: shape(1.21, 0.85), // Zippy: he talks slowly, too
  lion: shape(0.76, 0.9), // King Rory
  spider: shape(1.09, 0.95), // Sissi
  snake: shape(0.98, 0.92), // Sid
  snake2: shape(1.31, 1.0), // Sam, the other head
  giant: `${shape(0.65, 0.94)}aecho=0.8:0.6:55:0.25,`, // Hugo, in a very big house
  cloud: shape(1.12, 0.88), // Puffy, light and soft
  mummy: shape(1.4, 0.98), // Tut, a small one
  hound: shape(0.8, 1.0), // Inspector Biscuit
  llama: shape(1.05, 1.12), // Lala, always in a hurry
  witch: shape(1.2, 0.97), // Wilma
  troll: shape(0.7, 0.93), // Boris
  // a girl friend: high and bright, different from Leo
  girl: 'aresample=44100,asetrate=44100*1.2,aresample=44100,atempo=0.86,',
};
const keyOf = (text: string, voice: Voice) => audioKey(voice === 'hoot' ? normalize(text) : `${voice}|${normalize(text)}`);

/** every word that can stand on a word card, wherever the sentence is hidden */
function wordsIn(x: unknown, add: (t: string) => void, seen = new Set<unknown>()) {
  if (!x || typeof x !== 'object' || seen.has(x)) return;
  seen.add(x);
  const words = (x as { words?: Sentence['words'] }).words;
  if (Array.isArray(words)) words.forEach((w) => add(w.t.replace(/,/g, '')));
  Object.values(x).forEach((v) => wordsIn(v, add, seen));
}

function allLines(): [string, Voice][] {
  const lines = new Map<string, [string, Voice]>();
  const addV = (t: string, v: Voice) => lines.set(`${v}|${normalize(t)}`, [normalize(t), v]);
  const add = (t: string) => addV(t, 'hoot');
  Object.values(L).flatMap((x) => (typeof x === 'string' ? [x] : Object.values(x))).forEach(add);
  [...PRAISE, ...CHEER, ...Object.values(EXTRA)].forEach(add);
  magicLines().forEach(([t, v]) => addV(t, v));
  for (const d of DAYS) {
    wordsIn(d, add);
    wordsIn(MOVES[d.id], add);
    titlesOf(d).forEach(add);
    add(d.intro);
    d.recipe.forEach((w) => add(w.t));
    const ss: Sentence[] = [...d.story.map((p) => p.s), ...d.chant, ...d.cards.map((c) => c.s)];
    for (const s of ss) {
      add(sentence(s));
      s.words.forEach((w) => add(w.t.replace(/[,]/g, '')));
    }
    d.cards.forEach((c) => add(c.ask));
    // the train game says "Find this word: <word>"
    d.cards.forEach((c) => c.s.words.forEach((w) => add(`${L.findWord} ${w.t}`)));
    if (d.world) [...practiceLines(d), ...gameLines(d), ...moreLines(d), ...moveLines(d)].forEach(([t, v]) => addV(t, v));
    for (const b of d.scene?.beats || []) {
      if (b.do === 'say') addV(b.s ? sentence(b.s) : b.text || '', b.voice);
      if (b.do === 'ask') { addV(b.text, b.voice); add(sentence(b.s)); b.s.words.forEach((w) => add(w.t.replace(/,/g, ''))); }
    }
  }
  return [...lines.values()].filter(([t]) => t);
}

const voice = pickVoice();
mkdirSync(OUT, { recursive: true });
const lines = allLines();
const tmp = join(tmpdir(), 'sentence-train-voice');
mkdirSync(tmp, { recursive: true });
const run = promisify(execFile);
const todo = lines.map(([text, v]) => ({ text, v, key: keyOf(text, v) })).filter(({ key }) => force || !existsSync(join(OUT, `${key}.m4a`)));
// only look: how many clips are still missing?
if (args.includes('--count')) { console.log(`lines: ${lines.length} | still to record: ${todo.length}`); todo.slice(0, 12).forEach((t) => console.log(`  ${t.v}: ${t.text}`)); process.exit(0); }
let made = 0;
async function recordOne({ text, v, key }: { text: string; v: Voice; key: string }) {
  const aiff = join(tmp, `${key}.aiff`), part = join(tmp, `${key}.m4a`);
  // slightly slower than normal speech: clear for a 4-year-old, still natural
  await run('say', ['-v', voice, '-r', '165', '-o', aiff, text]);
  await run('ffmpeg', ['-loglevel', 'error', '-y', '-i', aiff, '-af', SHAPE[v] + 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,apad=pad_dur=0.12', '-c:a', 'aac', '-b:a', '64k', '-ac', '1', part]);
  if (statSync(part).size < 1200) throw new Error(`empty clip: ${text}`);
  // finished clips only: a stopped run must not leave half a clip behind
  copyFileSync(part, join(OUT, `${key}.m4a`));
  rmSync(aiff); rmSync(part);
  made++;
}
// a few at a time: the Mac voice is happy with four
await Promise.all(Array.from({ length: 4 }, async () => { for (let t = todo.shift(); t; t = todo.shift()) await recordOne(t); }));
// clips no longer used by any line
const keep = new Set(lines.map(([t, v]) => `${keyOf(t, v)}.m4a`));
const stale = readdirSync(OUT).filter((f) => f.endsWith('.m4a') && !keep.has(f));
console.log(`voice: ${voice} | lines: ${lines.length} | recorded now: ${made} | unused clips: ${stale.length}${stale.length ? ' (delete with --prune)' : ''}`);
if (args.includes('--prune')) stale.forEach((f) => rmSync(join(OUT, f)));
