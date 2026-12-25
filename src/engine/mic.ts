import { busy, sfx, soundMachine, soundMode } from './audio';
import { away, clock, onBreak, onScreen, wait } from './hold';

/*
 * The child's own voice: record a few seconds and hand back a link to play it.
 * The recording lives only in the page's memory; it is never saved or sent anywhere.
 */

export interface Heard { /** link to play it */ url: string | null; /** was there a voice? */ heard: boolean }
/** lets go of the microphone early: call `stop`, and set `gone` in case it is still opening */
export interface EarCtl { stop?: () => void; gone?: boolean }
export const letGo = (c: EarCtl) => { c.gone = true; c.stop?.(); };

/** what the grown-up answered when the phone asked; asked again only after the app is opened anew */
let allowed: boolean | null = null;
/** true when there is no microphone to listen with: then the child simply gets time to say it */
export const deaf = () => allowed === false || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined';
export async function openMic(): Promise<MediaStream | null> {
  if (deaf()) return null;
  soundMode('play-and-record');
  try { const s = await navigator.mediaDevices.getUserMedia({ audio: true }); allowed = true; return s; } catch (e) {
    if ((e as DOMException)?.name === 'NotAllowedError') allowed = false;
    soundMode('playback');
    return null;
  }
}
export function closeMic(s: MediaStream | null) {
  if (!s) return;
  s.getTracks().forEach((t) => t.stop());
  soundMode('playback');
}
/** asks for the microphone while a grown-up still holds the phone, not later when the child is dancing */
export async function askMic(): Promise<void> {
  if (allowed === null) closeMic(await openMic());
}

/** is this a breath? The longer he tries, the softer it may be */
export function puffs() {
  const from = clock();
  return (level: number) => level > Math.max(0.1, 0.35 - (clock() - from) / 60000);
}
/** listens for blowing (a long loud breath) and tells how strong it is, 0 to 1; resolves to a stop function */
export async function listenBlow(onLevel: (v: number) => void): Promise<(() => void) | null> {
  const stream = await openMic();
  if (!stream) return null;
  const own = soundMachine() ? null : new AudioContext(), ctx = soundMachine() ?? own!;
  ctx.resume().catch(() => {});
  const node = ctx.createAnalyser(), ear = ctx.createMediaStreamSource(stream);
  node.fftSize = 512;
  ear.connect(node);
  const buf = new Uint8Array(node.fftSize);
  const t = setInterval(() => {
    node.getByteTimeDomainData(buf);
    let sum = 0;
    for (const v of buf) sum += ((v - 128) / 128) ** 2;
    onLevel(Math.min(1, Math.sqrt(sum / buf.length) * 3));
  }, 90);
  return () => { clearInterval(t); closeMic(stream); ear.disconnect(); own?.close().catch(() => {}); };
}

/**
 * Hands-free: listens until the child has said something and is quiet again.
 * Resolves null when the microphone is not there, not allowed, or let go before it opened.
 * `think`: how long to wait for the first word; `quiet`: the pause that means "finished"; `max`: the longest talk;
 * `least`: how much voice counts as saying something (one short word is over quickly).
 */
interface How { think?: number; quiet?: number; max?: number; least?: number; onLevel?: (v: number) => void }
export async function listen(how: How = {}, ctl: EarCtl = {}): Promise<Heard | null> {
  for (let back = false; ; back = true) {
    // a break: afterwards he hears the question once more, then the phone listens anew
    await onScreen();
    if (back) {
      while (busy() && !ctl.gone) await wait(80);
      if (ctl.gone) return null;
      sfx.ding();
      await wait(320);
    }
    const h = await once(how, ctl);
    if (h !== 'away') return h;
    how.onLevel?.(0);
  }
}
async function once({ think = 5000, quiet: rest = 1100, max = 6000, least = 200, onLevel }: How, ctl: EarCtl): Promise<Heard | null | 'away'> {
  if (ctl.gone) return null;
  const stream = await openMic();
  if (!stream) return null;
  const off = () => closeMic(stream);
  if (ctl.gone) { off(); return null; }
  const own = soundMachine() ? null : new AudioContext(), ctx = soundMachine() ?? own!;
  let ear: MediaStreamAudioSourceNode | null = null;
  let left = away();
  const shut = () => { off(); ear?.disconnect(); own?.close().catch(() => {}); };
  if (left) { shut(); return 'away'; }
  try {
    const r = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    r.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    ctx.resume().catch(() => {});
    const node = ctx.createAnalyser();
    node.fftSize = 1024;
    ear = ctx.createMediaStreamSource(stream);
    ear.connect(node);
    const buf = new Uint8Array(node.fftSize);
    return await new Promise<Heard | 'away'>((res) => {
      const t0 = performance.now();
      let voice = 0, silence = 0, floor = 0.02, alive = false, over = false, last = 0, top = 0;
      const end = () => {
        if (over) return;
        over = true;
        clearInterval(timer);
        unbreak();
        if (r.state === 'recording') r.stop(); else r.onstop?.(new Event('stop'));
      };
      r.onstop = () => {
        shut();
        if (left && !ctl.gone) return res('away');
        // a phone that will not let us measure still has the recording: trust the child
        const heard = !alive || voice >= least;
        const url = heard && chunks.length ? URL.createObjectURL(new Blob(chunks, { type: r.mimeType })) : null;
        // the phone needs a moment to turn its loudspeaker up again
        setTimeout(() => res({ heard, url }), 220);
      };
      r.onerror = end;
      ctl.stop = end;
      const unbreak = onBreak((gone) => { if (gone) { left = true; end(); } });
      const timer = setInterval(() => {
        node.getByteTimeDomainData(buf);
        let sum = 0;
        for (const v of buf) sum += ((v - 128) / 128) ** 2;
        // real time, so a busy phone does not wait longer than a quick one
        const level = Math.sqrt(sum / buf.length), t = performance.now() - t0, step = Math.min(400, t - last);
        last = t;
        if (level > 0) { alive = true; floor = Math.min(floor, Math.max(0.004, level)); }
        // a voice is louder than the room, and the sound of a fan afterwards is much softer than the voice was
        if (level > Math.max(0.016, floor * 2.5, top * 0.25)) { voice += step; silence = 0; top = Math.max(top, level); } else if (voice) silence += step;
        onLevel?.(Math.min(1, level * 7));
        // said something and then a little silence; or nothing at all; or it gets too long
        if ((voice >= least && silence >= rest) || (voice < least && t > think) || t > think + max) end();
      }, 80);
      r.start();
    });
  } catch { shut(); return null; }
}
