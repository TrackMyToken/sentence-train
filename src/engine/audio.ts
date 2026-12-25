import { audioKey, normalize } from './hash';
import { away, onBreak, onScreen } from './hold';
import { keep } from './keep';

/*
 * Owl's voice. Every line is a pre-recorded clip (scripts/voice.ts renders them with a
 * Mac Premium voice). If a clip is missing (new content not rendered yet) the browser's
 * own voice reads it, so development never blocks on audio.
 *
 * iPhone only lets a page play sound after a tap, so one <audio> element is created and
 * "unlocked" on the first tap and reused for every clip.
 */

const BASE = import.meta.env.BASE_URL;
const player = typeof Audio !== 'undefined' ? new Audio() : null;
let unlocked = false;
let token = 0;
let ctx: AudioContext | null = null;
let muted = false;
/** the microphone is open */
let listening = false;
/** an iPhone needs a moment after the microphone before its loudspeaker is loud again; until then a line would be lost */
let closedAt = -1e9;
const LOUD_AGAIN = 240;
const nameClip: { url: string | null } = { url: null };

export function setMuted(m: boolean) {
  muted = m;
  if (m) stop();
}
export function setNameClip(url: string | null) {
  nameClip.url = url;
}

/**
 * iPhone: 'playback' is heard even when the phone is switched to silent, and brings the full loudness back
 * after the microphone; while the microphone is open the phone wants 'play-and-record'.
 */
export function soundMode(type: 'playback' | 'play-and-record') {
  const was = listening;
  listening = type !== 'playback';
  if (was && !listening) closedAt = performance.now();
  const s = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
  if (s) try { s.type = type; } catch { /* an older iPhone decides by itself */ }
}

/**
 * Called on every tap. An iPhone allows sound only when the finger is lifted (not when it touches down),
 * and it can switch the sound machine off again, for example after a phone call.
 */
export function unlockAudio() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    } catch { /* no small sounds then */ }
  }
  if (ctx && ctx.state !== 'running' && !away()) ctx.resume().catch(() => {});
  if (unlocked || !player) return;
  if (clip && player.paused && !player.ended) return; // a line that stands still in a break: the same tap plays it on
  soundMode('playback');
  if (!player.paused) { unlocked = true; return; } // a line is playing already
  player.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA=';
  player.play().then(() => { unlocked = true; }, () => {});
}

/** the current line comes from the player (and not from the sound machine) */
let clip = false;
/** after a break the current line gets its whole time again, and lights its words again */
let again: (() => void) | null = null, relight: (() => void) | null = null, lights = 0;
onBreak((gone) => {
  const talks = 'speechSynthesis' in window ? speechSynthesis : null;
  if (gone) { lights++; if (clip) player?.pause(); ctx?.suspend().catch(() => {}); talks?.pause(); return; }
  ctx?.resume().catch(() => {});
  talks?.resume();
  again?.();
  relight?.();
  // the line starts from the beginning: nobody understands half a sentence
  if (clip && player?.paused && !player.ended) { player.currentTime = 0; player.play().catch(() => {}); }
});

/**
 * The line being played. Anything that interrupts it must settle it (a paused clip never
 * fires "ended"), or whoever awaits it would wait for ever and the lesson would freeze.
 */
let settleCurrent: ((finished: boolean) => void) | null = null;
function begin(): number {
  const prev = settleCurrent;
  settleCurrent = null;
  clip = false;
  again = relight = null;
  const my = ++token;
  player?.pause();
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  prev?.(false);
  return my;
}
/** a promise that settles once: finished, interrupted, or given up on by the watchdog */
function line() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let resolve!: (ok: boolean) => void;
  const done = new Promise<boolean>((res) => { resolve = res; });
  const finish = (ok: boolean) => {
    clearTimeout(timer);
    if (settleCurrent === finish) { settleCurrent = null; clip = false; again = relight = null; }
    resolve(ok);
  };
  settleCurrent = finish;
  const watch = (secs: number) => {
    clearTimeout(timer);
    if (settleCurrent === finish) again = () => watch(secs);
    timer = setTimeout(() => { if (!away()) finish(true); }, secs * 1000);
  };
  /** starts the player, as soon as the app is on the screen */
  const start = (src: string, secs: number, my: number, failed: () => void) => {
    const now = () => {
      if (!player || my !== token) return;
      clip = true;
      player.src = src;
      watch(secs);
      // cut off because the app went away: it goes on later
      player.play().catch(() => { if (!away()) failed(); });
    };
    /** the tap that brings this line also closes the microphone, a moment later */
    const loud = (since = performance.now()) => {
      if (my !== token) return;
      if (listening && performance.now() - since < 1500) { setTimeout(() => loud(since), 40); return; }
      const rest = closedAt + LOUD_AGAIN - performance.now();
      if (rest > 0) setTimeout(now, rest); else now();
    };
    if (away()) onScreen().then(() => loud()); else loud();
  };
  return { done, finish, watch, start };
}

export function stop() {
  begin();
}
/** somebody is speaking, or the phone is listening: small children tap everything, and that must not cut it off */
export const busy = () => settleCurrent !== null || listening;

/** the sound machine that the first tap switched on; an iPhone keeps a new one silent until the next tap */
export const soundMachine = () => ctx;

export type WordTick = (index: number) => void;

/** weights for spreading highlight over a clip: longer words take longer */
function weights(words: string[]) {
  return words.map((w) => 0.6 + w.replace(/[^a-z]/gi, '').length * 0.25);
}

function schedule(words: string[], duration: number, onWord: WordTick | undefined, my: number) {
  if (!onWord || !words.length) return;
  const run = ++lights, on = (i: number, secs: number) => setTimeout(() => { if (my === token && run === lights) onWord(i); }, secs * 1000);
  relight = () => schedule(words, duration, onWord, my);
  const w = weights(words);
  const total = w.reduce((a, b) => a + b, 0);
  const usable = Math.max(0.3, duration - 0.25); // clips have a little silence at the end
  let t = 0.08;
  w.forEach((wi, i) => {
    on(i, t);
    t += (wi / total) * usable;
  });
  on(-1, duration + 0.05);
}

function fallbackSpeak(text: string, rate: number, words: string[], onWord: WordTick | undefined, my: number): Promise<boolean> {
  return new Promise((res) => {
    if (!('speechSynthesis' in window)) return res(my === token);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.9 * rate;
    u.pitch = 1.1;
    const est = 0.5 + text.split(' ').length * 0.42 / rate;
    schedule(words, est, onWord, my);
    let done = false;
    const fin = () => { if (!done) { done = true; res(my === token); } };
    u.onend = fin;
    u.onerror = fin;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
    setTimeout(fin, (est + 2.5) * 1000);
  });
}

/** the key a clip is stored under: Hoot's lines by text, other voices prefixed with the voice */
export const clipKey = (text: string, voice = 'hoot') => audioKey(voice === 'hoot' ? normalize(text) : `${voice}|${normalize(text)}`);
export const clipUrl = (text: string, voice?: string) => `${BASE}audio/${clipKey(text, voice)}.m4a`;

/** the last sentence that was said (not the single words on the cards) */
let last: { text: string; voice?: string } | null = null;
/** after a break he has forgotten the question */
export const sayLast = () => (last ? say(last.text, { voice: last.voice }) : Promise.resolve(true));

/** Play one line. Resolves true when it finished, false if something else interrupted it. */
export function say(text: string, opts: { words?: string[]; onWord?: WordTick; rate?: number; voice?: string } = {}): Promise<boolean> {
  const my = begin();
  const clean = normalize(text);
  const words = opts.words ?? clean.split(' ');
  const rate = opts.rate ?? 1;
  if (/[.!?]$/.test(clean)) last = { text: clean, voice: opts.voice };
  const { done, finish, watch, start } = line();
  const reading = 0.8 + words.length * 0.35;
  if (muted || !player) {
    // sound off: still give the time to look at the words
    schedule(words, reading, opts.onWord, my);
    watch(reading);
    return done;
  }
  let started = false;
  let failed = false;
  const fail = () => {
    if (started || failed || my !== token) return;
    failed = true;
    clip = false;
    watch(reading + 6);
    fallbackSpeak(clean, rate, words, opts.onWord, my).then(finish);
  };
  player.onerror = fail;
  player.onloadedmetadata = () => {
    if (my !== token || started || failed) return;
    started = true;
    player.playbackRate = rate;
    const secs = Number.isFinite(player.duration) ? player.duration / rate : reading;
    schedule(words, secs, opts.onWord, my);
    watch(secs + 2);
  };
  player.onended = () => { if (my === token) finish(true); };
  const url = clipUrl(clean, opts.voice);
  start(url, 8, my, fail);
  keep([url]);
  return done;
}

/** a line during a break: the one that stands still keeps its place. Call it in the tap itself; the function that comes back ends it. */
export function aside(text: string): () => void {
  if (muted || typeof Audio === 'undefined') return () => {};
  const other = new Audio(clipUrl(text));
  other.play().catch(() => {});
  return () => other.pause();
}

/** One word from a sentence: a comma belongs to the sentence, not to the word */
export const sayWord = (t: string) => say(t.replace(/,/g, ''));

/** Play the grown-up's recording of the child's name (stored on the device) */
export function sayName(): Promise<boolean> {
  return nameClip.url ? playUrl(nameClip.url) : Promise.resolve(true);
}

/** Play a recording made on this device */
export function playUrl(url: string, secs = 6): Promise<boolean> {
  if (!player || muted) return Promise.resolve(true);
  const my = begin();
  const { done, finish, start } = line();
  const end = () => { if (my === token) finish(true); };
  player.onerror = end;
  player.onloadedmetadata = null;
  player.onended = end;
  player.playbackRate = 1;
  start(url, secs, my, end);
  return done;
}

/**
 * The child's own recording: without the silence around it, and loud enough even if he stood two steps away.
 * If the phone cannot do that, the recording is simply played as it is.
 */
export async function playVoice(url: string, secs = 9): Promise<boolean> {
  if (!ctx || muted) return playUrl(url, secs);
  await onScreen();
  const c = ctx, before = token;
  let sound: AudioBuffer;
  try {
    if (c.state !== 'running') await Promise.race([c.resume(), new Promise((r) => setTimeout(r, 400))]);
    sound = await c.decodeAudioData(await (await fetch(url)).arrayBuffer());
    if (c.state !== 'running') throw new Error('asleep');
  } catch { return before === token ? playUrl(url, secs) : false; }
  if (before !== token) return false; // somebody else is talking already
  const d = sound.getChannelData(0), step = Math.max(1, Math.round(sound.sampleRate * 0.03)), loud: number[] = [];
  for (let i = 0; i < d.length; i += step) {
    let sum = 0;
    const n = Math.min(step, d.length - i);
    for (let j = 0; j < n; j++) sum += d[i + j] ** 2;
    loud.push(Math.sqrt(sum / n));
  }
  const peak = Math.max(...loud, 0.001), voiced = loud.map((v) => v > peak * 0.22);
  const from = Math.max(0, voiced.indexOf(true) * 0.03 - 0.25), to = Math.min(sound.duration, (voiced.lastIndexOf(true) + 1) * 0.03 + 0.35);
  const my = begin();
  const { done, finish, watch } = line();
  const src = c.createBufferSource(), vol = c.createGain(), soft = c.createDynamicsCompressor();
  src.buffer = sound;
  vol.gain.value = Math.max(1, Math.min(8, 0.25 / peak));
  src.connect(vol).connect(soft).connect(c.destination);
  src.onended = () => { if (my === token) finish(true); };
  src.start(0, from, Math.max(0.2, to - from));
  watch(to - from + 1.5);
  done.then(() => { try { src.stop(); } catch { /* already over */ } });
  return done;
}

/** he has tapped already, so the phone lets the app talk */
export const canTalk = () => unlocked && !muted;
export const isCurrent = (t: number) => t === token;
export const currentToken = () => token;

/* ---------- small synthesized sounds (no files needed) ---------- */
function tone(freqs: number[], dur: number, type: OscillatorType = 'triangle', vol = 0.22) {
  if (!ctx || muted || away()) return;
  freqs.forEach((f, i) => {
    const o = ctx!.createOscillator();
    const g = ctx!.createGain();
    const t0 = ctx!.currentTime + i * dur;
    o.type = type;
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(ctx!.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  });
}
export const sfx = {
  yay: () => tone([523, 659, 784, 1046], 0.1),
  oops: () => tone([300, 240], 0.14, 'sine', 0.15),
  tap: () => tone([880], 0.05, 'sine', 0.12),
  pop: () => tone([660, 990], 0.05, 'sine', 0.15),
  whoosh: () => tone([200, 400, 800], 0.06, 'sawtooth', 0.05),
  /** clap-like noise burst for chants */
  clap: () => {
    if (!ctx || muted || away()) return;
    const len = 0.08 * ctx.sampleRate;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    const s = ctx.createBufferSource();
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1500;
    const g = ctx.createGain();
    g.gain.value = 0.6;
    s.buffer = buf;
    s.connect(f).connect(g).connect(ctx.destination);
    s.start();
  },
  drum: () => tone([110, 70], 0.09, 'sine', 0.5),
  /** your turn to talk */
  ding: () => tone([1175, 1568], 0.09, 'sine', 0.2),
  /** his words did it: something wonderful happens */
  magic: () => { tone([784, 988, 1175, 1568, 1976, 2349, 3136], 0.065, 'triangle', 0.2); setTimeout(() => tone([1568, 2093, 2637], 0.16, 'sine', 0.1), 420); },
  bell: () => tone([1318, 1046, 1318, 1046], 0.16, 'sine', 0.25),
  beep: () => tone([440, 440], 0.16, 'square', 0.08),
  /** something breaks or bumps */
  crack: () => { sfx.clap(); tone([220, 130, 70], 0.07, 'sawtooth', 0.12); },
  snore: () => { tone([70, 95], 0.55, 'sawtooth', 0.05); setTimeout(() => tone([520, 640], 0.28, 'sine', 0.05), 1250); },
  /** water runs away */
  flush: () => {
    if (!ctx || muted || away()) return;
    const secs = 1.7, buf = ctx.createBuffer(1, secs * ctx.sampleRate, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.min(1, i / 4000) * (1 - i / d.length);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(1800, ctx.currentTime);
    f.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + secs);
    g.gain.value = 0.35;
    s.buffer = buf;
    s.connect(f).connect(g).connect(ctx.destination);
    s.start();
  },
  /** everything turns to ice */
  ice: () => tone([1760, 1318, 880], 0.07, 'sine', 0.2),
  tick: (loud = false) => tone([loud ? 1200 : 800], 0.035, 'square', loud ? 0.09 : 0.05),
  /** one beat of the moving music; call it again and again with the next number */
  beat: (i: number, how = 'hop') => {
    const tune = [523, 659, 784, 659, 698, 880, 784, 587, 523, 659, 784, 1046, 880, 784, 659, 587];
    if (how === 'still') { if (i % 8 === 0) tone([523, 440, 349], 0.35, 'sine', 0.1); return; }
    if (how === 'sneak') { if (i % 2 === 0) tone([[196, 233, 261, 233][(i / 2) % 4]], 0.09, 'triangle', 0.2); return; }
    if (how === 'slow' || how === 'grow') { if (i % 4 === 0) tone([[130, 165, 196, 165][(i / 4) % 4]], 0.4, 'sine', 0.3); return; }
    if (how === 'stomp') { if (i % 4 === 0) tone([90, 60], 0.12, 'sine', 0.6); if (i % 4 === 2) tone([tune[(i / 2) % 16] / 2], 0.12, 'triangle', 0.16); return; }
    if (i % 4 === 0) tone([110, 70], 0.07, 'sine', 0.45);
    if (i % 4 === 2) sfx.clap();
    if (i % 2 === 0) tone([tune[(i / 2) % 16]], 0.13, how === 'march' ? 'square' : 'triangle', how === 'march' ? 0.05 : 0.15);
  },
};
