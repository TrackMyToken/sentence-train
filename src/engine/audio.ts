import { audioKey, normalize } from './hash';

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
const nameClip: { url: string | null } = { url: null };

export function setMuted(m: boolean) {
  muted = m;
  if (m) stop();
}
export function setNameClip(url: string | null) {
  nameClip.url = url;
}

export function unlockAudio() {
  if (unlocked || !player) return;
  unlocked = true;
  player.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA=';
  player.play().catch(() => {});
  try {
    ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  } catch {
    ctx = null;
  }
}

/**
 * The line being played. Anything that interrupts it must settle it (a paused clip never
 * fires "ended"), or whoever awaits it would wait for ever and the lesson would freeze.
 */
let settleCurrent: ((finished: boolean) => void) | null = null;
function begin(): number {
  const prev = settleCurrent;
  settleCurrent = null;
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
    if (settleCurrent === finish) settleCurrent = null;
    resolve(ok);
  };
  settleCurrent = finish;
  const watch = (secs: number) => { clearTimeout(timer); timer = setTimeout(() => finish(true), secs * 1000); };
  return { done, finish, watch };
}

export function stop() {
  begin();
}

export type WordTick = (index: number) => void;

/** weights for spreading highlight over a clip: longer words take longer */
function weights(words: string[]) {
  return words.map((w) => 0.6 + w.replace(/[^a-z]/gi, '').length * 0.25);
}

function schedule(words: string[], duration: number, onWord: WordTick | undefined, my: number) {
  if (!onWord || !words.length) return;
  const w = weights(words);
  const total = w.reduce((a, b) => a + b, 0);
  const usable = Math.max(0.3, duration - 0.25); // clips have a little silence at the end
  let t = 0.08;
  w.forEach((wi, i) => {
    const at = t;
    setTimeout(() => my === token && onWord(i), at * 1000);
    t += (wi / total) * usable;
  });
  setTimeout(() => my === token && onWord(-1), (duration + 0.05) * 1000);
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

/** Play one line. Resolves true when it finished, false if something else interrupted it. */
export function say(text: string, opts: { words?: string[]; onWord?: WordTick; rate?: number; voice?: string } = {}): Promise<boolean> {
  const my = begin();
  const clean = normalize(text);
  const words = opts.words ?? clean.split(' ');
  const rate = opts.rate ?? 1;
  const { done, finish, watch } = line();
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
  player.src = `${BASE}audio/${clipKey(clean, opts.voice)}.m4a`;
  watch(8);
  player.play().catch(fail);
  return done;
}

/** Play the grown-up's recording of the child's name (stored on the device) */
export function sayName(): Promise<boolean> {
  if (!nameClip.url || !player || muted) return Promise.resolve(true);
  const my = begin();
  const { done, finish, watch } = line();
  const end = () => { if (my === token) finish(true); };
  player.onerror = end;
  player.onloadedmetadata = null;
  player.onended = end;
  player.src = nameClip.url;
  watch(6);
  player.play().catch(end);
  return done;
}

export const isCurrent = (t: number) => t === token;
export const currentToken = () => token;

/* ---------- small synthesized sounds (no files needed) ---------- */
function tone(freqs: number[], dur: number, type: OscillatorType = 'triangle', vol = 0.22) {
  if (!ctx || muted) return;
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
    if (!ctx || muted) return;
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
};
