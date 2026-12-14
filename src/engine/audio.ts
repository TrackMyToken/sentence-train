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

export function stop() {
  token++;
  player?.pause();
  if ('speechSynthesis' in window) speechSynthesis.cancel();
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

/** Play one line. Resolves true when it finished, false if something else interrupted it. */
/** the key a clip is stored under: Hoot's lines by text, other voices prefixed with the voice */
export const clipKey = (text: string, voice = 'hoot') => audioKey(voice === 'hoot' ? normalize(text) : `${voice}|${normalize(text)}`);

export function say(text: string, opts: { words?: string[]; onWord?: WordTick; rate?: number; voice?: string } = {}): Promise<boolean> {
  const my = ++token;
  player?.pause();
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  if (muted || !player) return Promise.resolve(true);
  const clean = normalize(text);
  const words = opts.words ?? clean.split(' ');
  const rate = opts.rate ?? 1;
  return new Promise((res) => {
    const src = `${BASE}audio/${clipKey(clean, opts.voice)}.m4a`;
    let started = false;
    const fail = () => { if (!started && my === token) fallbackSpeak(clean, rate, words, opts.onWord, my).then(res); };
    player.onerror = fail;
    player.onloadedmetadata = () => {
      if (my !== token) return;
      started = true;
      player.playbackRate = rate;
      schedule(words, player.duration / rate, opts.onWord, my);
    };
    player.onended = () => res(my === token);
    player.src = src;
    player.play().catch(fail);
  });
}

/** Play the grown-up's recording of the child's name (stored on the device) */
export function sayName(): Promise<boolean> {
  if (!nameClip.url || !player || muted) return Promise.resolve(true);
  const my = ++token;
  return new Promise((res) => {
    player.onerror = () => res(true);
    player.onloadedmetadata = null;
    player.onended = () => res(my === token);
    player.src = nameClip.url!;
    player.play().catch(() => res(true));
  });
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
