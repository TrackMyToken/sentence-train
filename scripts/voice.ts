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
import { DAYS } from '../src/content/course.ts';
import { CHEER, L, PRAISE } from '../src/content/lines.ts';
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

function allLines(): string[] {
  const lines = new Set<string>();
  const add = (t: string) => lines.add(normalize(t));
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
  }
  return [...lines].filter(Boolean);
}

const voice = pickVoice();
mkdirSync(OUT, { recursive: true });
const lines = allLines();
const tmp = join(tmpdir(), 'sentence-train-voice');
mkdirSync(tmp, { recursive: true });
let made = 0;
for (const text of lines) {
  const key = audioKey(text);
  const out = join(OUT, `${key}.m4a`);
  if (existsSync(out) && !force) continue;
  const aiff = join(tmp, `${key}.aiff`);
  // slightly slower than normal speech: clear for a 4-year-old, still natural
  execFileSync('say', ['-v', voice, '-r', '165', '-o', aiff, text]);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', aiff, '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,apad=pad_dur=0.12', '-c:a', 'aac', '-b:a', '64k', '-ac', '1', out]);
  rmSync(aiff);
  made++;
}
// clips no longer used by any line
const keep = new Set(lines.map((t) => `${audioKey(t)}.m4a`));
const stale = readdirSync(OUT).filter((f) => f.endsWith('.m4a') && !keep.has(f));
console.log(`voice: ${voice} | lines: ${lines.length} | recorded now: ${made} | unused clips: ${stale.length}${stale.length ? ' (delete with --prune)' : ''}`);
if (args.includes('--prune')) stale.forEach((f) => rmSync(join(OUT, f)));
