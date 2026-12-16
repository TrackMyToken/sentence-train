/**
 * Record every line Hoot says with a Mac voice into public/audio/<key>.m4a
 *
 *   npm run voice                 # uses the best installed Premium/Enhanced English voice
 *   npm run voice -- --voice "Ava (Premium)" --force
 *
 * Lines = everything in src/content/lines.ts + every sentence, question, intro and word
 * in the course. Clips that already exist are skipped, so adding a day only records new lines.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { audioKey, normalize } from '../src/engine/hash.ts';
import type { Voice } from '../src/content/types.ts';
import { DAYS } from '../src/content/course.ts';
import { CHEER, L, PRAISE } from '../src/content/lines.ts';
import { practiceLines } from '../src/content/practice.ts';
import { gameLines } from '../src/content/games.ts';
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
  // a girl friend: high and bright, different from Leo
  girl: 'aresample=44100,asetrate=44100*1.2,aresample=44100,atempo=0.86,',
};
const keyOf = (text: string, voice: Voice) => audioKey(voice === 'hoot' ? normalize(text) : `${voice}|${normalize(text)}`);

function allLines(): [string, Voice][] {
  const lines = new Map<string, [string, Voice]>();
  const addV = (t: string, v: Voice) => lines.set(`${v}|${normalize(t)}`, [normalize(t), v]);
  const add = (t: string) => addV(t, 'hoot');
  Object.values(L).forEach(add);
  [...PRAISE, ...CHEER].forEach(add);
  for (const d of DAYS) {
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
    if (d.world) [...practiceLines(d), ...gameLines(d)].forEach(([t, v]) => addV(t, v));
    for (const b of d.scene?.beats || []) {
      if (b.do === 'say') addV(b.s ? sentence(b.s) : b.text || '', b.voice);
      if (b.do === 'ask') { addV(b.text, b.voice); add(sentence(b.s)); b.s.words.forEach((w) => add(w.t)); }
    }
  }
  return [...lines.values()].filter(([t]) => t);
}

const voice = pickVoice();
mkdirSync(OUT, { recursive: true });
const lines = allLines();
const tmp = join(tmpdir(), 'sentence-train-voice');
mkdirSync(tmp, { recursive: true });
let made = 0;
for (const [text, v] of lines) {
  const key = keyOf(text, v);
  const out = join(OUT, `${key}.m4a`);
  if (existsSync(out) && !force) continue;
  const aiff = join(tmp, `${key}.aiff`);
  // slightly slower than normal speech: clear for a 4-year-old, still natural
  execFileSync('say', ['-v', voice, '-r', '165', '-o', aiff, text]);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', aiff, '-af', SHAPE[v] + 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,apad=pad_dur=0.12', '-c:a', 'aac', '-b:a', '64k', '-ac', '1', out]);
  rmSync(aiff);
  made++;
}
// clips no longer used by any line
const keep = new Set(lines.map(([t, v]) => `${keyOf(t, v)}.m4a`));
const stale = readdirSync(OUT).filter((f) => f.endsWith('.m4a') && !keep.has(f));
console.log(`voice: ${voice} | lines: ${lines.length} | recorded now: ${made} | unused clips: ${stale.length}${stale.length ? ' (delete with --prune)' : ''}`);
if (args.includes('--prune')) stale.forEach((f) => rmSync(join(OUT, f)));
