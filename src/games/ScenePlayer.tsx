import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { busy, say, sayLast, sayWord, sfx, stop } from '../engine/audio';
import { clock } from '../engine/hold';
import { useAgain, useIdle, useStuck } from '../engine/idle';
import { recordAnswer, recordMagic } from '../engine/store';
import { PRAISE, SPELL } from '../content/lines';
import type { Actor, Beat, Cast, SceneStory, Sentence } from '../content/types';
import { Eyes, Mouth } from '../ui/faces';
import { deaf, letGo, type EarCtl } from '../engine/mic';
import { ExtraGame, type GameApi } from './Extra';
import { swell, wobble } from './rounds';
import { EarView, SpellPanel, hearChild, type Deed, type Ear } from './Talk';
import { Big, Pic, WordCard, Words, pick, shuffle, wait } from '../ui/kit';

interface ActorState extends Actor {
  secs: number; // duration of the current move
  soft?: boolean; // starts and ends gently (a glide, not a walk)
  enter?: 'left' | 'right' | 'top' | 'pop';
  cheer?: number; // bumps when the child found it
  shake?: number; // bumps on a wrong tap
}

interface Bubble {
  who: string;
  text?: string;
  s?: Sentence;
  lit: number;
  /** build game: how many words are placed so far */
  placed?: number;
  /** magic words */
  gold?: boolean;
}

type Panel =
  | { k: 'find'; b: Extract<Beat, { do: 'find' }>; misses: number }
  | { k: 'build'; b: Extract<Beat, { do: 'build' }> }
  | { k: 'judge'; b: Extract<Beat, { do: 'judge' }> }
  | { k: 'echo' }
  | { k: 'mystery'; box: string }
  | { k: 'sort'; b: Extract<Beat, { do: 'sort' }> }
  | { k: 'snap'; b: Extract<Beat, { do: 'snap' }>; /** the right one stands in the frame, and he needs help */ now?: boolean }
  | { k: 'pop'; b: Extract<Beat, { do: 'pop' }> }
  | { k: 'paint'; b: Extract<Beat, { do: 'paint' }> }
  | { k: 'act'; b: Extract<Beat, { do: 'act' }>; misses: number; left: number }
  | { k: 'game'; b: Extract<Beat, { do: 'game' }>; api: GameApi }
  | { k: 'face'; b: Extract<Beat, { do: 'face' }>; n: number }
  | { k: 'hide'; b: Extract<Beat, { do: 'seek' }>; found: number[]; cur: number; misses: number }
  | { k: 'board'; b: Extract<Beat, { do: 'board' }>; on: string[]; target?: string; misses: number; leaving: boolean }
  | { k: 'ask'; b: Extract<Beat, { do: 'ask' }> };

const sentenceText = (s: Sentence) => s.words.map((w) => w.t).join(' ') + s.end;
/** people are never tappable and stay when the scene is cleared */
const isPerson = (a?: Actor) => !!a && a.art.startsWith('people/');
const DEFAULT_CAST: Cast = {
  host: { id: 'mum', voice: 'mum', talk: 'people/mum-talk', stand: 'people/mum-stand' },
  kid: { id: 'leo', voice: 'kid', point: 'people/leo-point', stand: 'people/leo-stand', jump: 'people/leo-jump' },
};

/**
 * Plays a story scene: characters walk in, things appear, people talk in speech bubbles,
 * and practice happens inside the picture (tap the thing, help Leo say it, is Leo right?).
 */
export function ScenePlayer({ story, onDone, onMiss, onOver, onAgain }: {
  story: SceneStory;
  onDone: () => void;
  onMiss?: (card: string) => void;
  /** the story is over: ask him if he wants to see it again */
  onOver?: () => Promise<unknown>;
  onAgain?: () => void;
}) {
  const cast = story.cast || DEFAULT_CAST;
  const H = cast.host, K = cast.kid;
  const init = () => Object.fromEntries(story.actors.map((a) => [a.id, { ...a, secs: 0 }])) as Record<string, ActorState>;
  const [actors, setActors] = useState<Record<string, ActorState>>(init);
  const [bubble, setBubble] = useState<Bubble | null>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [run, setRun] = useState(0);
  /** the story has ended; the two buttons are there only now, because small children tap everything */
  const [over, setOver] = useState(false);
  const [clapping, setClapping] = useState(false);
  const [flash, setFlash] = useState(0);
  const [photo, setPhoto] = useState<string | null>(null);
  const [night, setNight] = useState(false);
  /** bumps when his words make magic */
  const [spark, setSpark] = useState(0);
  const snapRef = useRef<() => void>(() => {});
  const stageRef = useRef<HTMLDivElement>(null);
  /** the phone is listening to the child, or playing what he said */
  const [ear, setEar] = useState<Ear>(null);
  const [level, setLevel] = useState(0);
  const earRef = useRef<EarCtl>({});
  /** magic words: where the scene is, and what stands on the card (nothing: there is no card) */
  const [deed, setDeed] = useState<Deed>('watch');
  const words = story.spell && !story.spell.first ? story.spell.text : '';
  const [card, setCard] = useState(words);
  /** what the card says when he taps it ("I am …!" is said by Leo with his own name) */
  const cardSays = useRef(story.spell?.text ?? '');
  const resolver = useRef<(v?: unknown) => void>(() => {});
  const [face, setFace] = useState<{ eyes?: string; mouth?: string; done?: boolean }>({});
  const faceRef = useRef<(part: 'eyes' | 'mouth', feeling: string) => void>(() => {});
  const hideRef = useRef<(what: number | 'He' | 'She') => void>(() => {});
  const boardRef = useRef<(id: string) => void>(() => {});
  const actRef = useRef<(action: string) => void>(() => {});
  const paintRef = useRef<(colour: string) => void>(() => {});
  const tapRef = useRef<(id: string) => void>(() => {});
  const ref = useRef(actors);
  ref.current = actors;

  /** what the friend asked for before a free game ("Now you are the coach!") */
  const asked = useRef('');
  /** he does nothing: this he hears once more */
  const again = (): (() => unknown) | null => {
    if (over) return sayLast;
    const host = (t: string | Sentence) => () => say(typeof t === 'string' ? t : sentenceText(t), { voice: H.voice });
    switch (panel?.k) {
      case 'find': return host(panel.b.prompt);
      case 'mystery': return host(asked.current);
      case 'hide': return host(panel.cur < 0 ? panel.b.seek : panel.b.ask);
      case 'pop': return host(panel.b.s);
      case 'act': return host(panel.b.actions.find((a) => a.name === panel.b.answer)?.s ?? asked.current);
      case 'paint': return host(panel.b.colours.find((c) => c.name === panel.b.answer)?.s ?? asked.current);
      case 'face': return host(panel.b.faces.find((f) => f.feeling === panel.b.answer)?.s ?? asked.current);
      case 'board': { const c = !panel.leaving && panel.b.crowd.find((x) => x.id === panel.target); return c ? host(c.s) : null; }
      default: return null;
    }
  };
  useAgain(again());
  /** and then the right one shows itself */
  const stuck = useStuck(panel && 'misses' in panel ? panel.misses : 0);

  const patch = (id: string, p: Partial<ActorState>) => setActors((as) => (as[id] ? { ...as, [id]: { ...as[id], ...p } } : as));
  const until = () => new Promise((res) => { resolver.current = res; });

  /** a tap on the card with the magic words says them; when the phone is listening already, it listens once more afterwards */
  const hearCard = () => { if (ear === 'listen') letGo(earRef.current); else if (!busy()) say(cardSays.current, { voice: K.voice }); };

  useEffect(() => {
    let live = true;
    /** say a line in someone's bubble; sentences light up word by word */
    const speak = async (who: string, voice: string, line: { s?: Sentence; text?: string }) => {
      setBubble({ who, s: line.s, text: line.text, lit: -1 });
      await say(line.s ? sentenceText(line.s) : line.text || '', {
        voice,
        words: line.s ? line.s.words.map((w) => w.t) : undefined,
        onWord: line.s ? (i) => setBubble((bb) => (bb ? { ...bb, lit: i } : bb)) : undefined,
      });
      // a tap on Hoot may cut a line short; the story carries on and only stops when left
      return live;
    };
    (async () => {
      // he tapped these words on the start page: first of all he hears them
      if (story.spell?.aloud) { await wait(500); if (!live) return; await say(story.spell.text, { voice: K.voice }); await wait(400); }
      for (const b of story.beats) {
        if (!live) return;
        switch (b.do) {
          case 'move': {
            const a = ref.current[b.who];
            const secs = b.secs ?? Math.max(0.6, Math.abs(b.to - a.x) / 22);
            patch(b.who, { x: b.to, secs, soft: false, hidden: false });
            const walking = (async () => {
              if (b.walk) {
                let k = 0;
                const t0 = clock();
                while (live && clock() - t0 < secs * 1000) { patch(b.who, { art: b.walk[k++ % 2] }); await wait(230); }
                if (b.end) patch(b.who, { art: b.end });
              } else await wait(secs * 1000);
            })();
            if (!b.together) await walking;
            break;
          }
          case 'pose':
            if (b.splash) sfx.whoosh();
            patch(b.who, { art: b.art, ...(b.flip !== undefined ? { flip: b.flip } : {}), ...(b.motion ? { motion: b.motion } : {}), ...(b.splash ? { cheer: Date.now() } : {}) });
            await wait(150);
            break;
          case 'show':
            sfx.pop();
            patch(b.who, { hidden: false, enter: b.from || 'pop', ...(b.motion ? { motion: b.motion } : {}) });
            await wait(650);
            break;
          case 'hide':
            patch(b.who, { hidden: true });
            await wait(300);
            break;
          case 'add':
            sfx.pop();
            setActors((as) => ({ ...as, [b.actor.id]: { ...b.actor, secs: 0, enter: b.from || 'pop', hidden: false } }));
            await wait(450);
            break;
          case 'clear':
            setActors((as) => Object.fromEntries(Object.entries(as).filter(([id, a]) => isPerson(a) || (b.keep || []).includes(id))));
            await wait(250);
            break;
          case 'wait':
            await wait(b.ms);
            break;
          case 'go': {
            const secs = b.secs ?? 0.8, to = Object.fromEntries((['x', 'y', 'size'] as const).filter((k) => b[k] !== undefined).map((k) => [k, b[k]]));
            // a long, slow way goes at one speed, so nobody sees it slow down before it is stopped
            patch(b.who, { ...to, secs, soft: secs < 4, hidden: false });
            if (!b.together) await wait(secs * 1000);
            break;
          }
          case 'halt': {
            const stage = stageRef.current?.getBoundingClientRect(), it = stageRef.current?.querySelector(`[data-id="${b.who}"]`)?.getBoundingClientRect();
            if (stage && it) patch(b.who, { x: ((it.left + it.width / 2 - stage.left) / stage.width) * 100, y: 100 - ((stage.bottom - it.bottom) / stage.height) * 100, secs: 0 });
            break;
          }
          case 'light':
            setNight(b.to === 'night');
            await wait(700);
            break;
          case 'sound':
            sfx[b.s]();
            await wait(120);
            break;
          case 'watch':
            setDeed('watch');
            await wait(500);
            break;
          case 'spell': {
            const leo = async () => {
              setCard(b.show ?? b.text);
              setBubble({ who: K.id, text: b.text, lit: -1, gold: true });
              await say(b.text, { voice: K.voice });
              await wait(150);
              if (live) setBubble(null);
              return live;
            };
            setDeed('hear');
            cardSays.current = b.text;
            // Hoot says why it is time for them: "When you need help, say:"
            if (!(await speak('hoot', 'hoot', { text: b.ask }))) return;
            if ((b.how === 'new' || b.show) && !((await leo()) && (await speak('hoot', 'hoot', { text: SPELL.you })))) return;
            setBubble(null);
            setCard(b.show ?? b.text);
            setDeed('say');
            let alone = true;
            for (let quiet = 0, taps = 0; ;) {
              // remembering takes longer than saying it after somebody
              const said = await hearChild(b.how === 'new' ? 4500 : 6000, setEar, setLevel, (earRef.current = {}), true);
              if (!live) return;
              // no microphone: simply time to say it
              if (said === 'off') await wait(2800);
              if (!live) return;
              setEar(null);
              // `skip`: he tapped the card, because he wants to hear the words once more
              if ((said !== 'quiet' && said !== 'skip') || (said === 'quiet' && quiet++)) break;
              alone = false;
              // nothing came: Leo shows it, and he tries once more; the magic comes in any case
              if (!(await leo())) return;
              // he taps the card again and again: now the words were said often enough, and they work
              if (said === 'skip' && ++taps > 2) break;
            }
            if (!b.show) recordMagic(b.id, b.how === 'again', alone);
            // his words fly up into the picture, and something happens
            setDeed('magic');
            setCard('');
            sfx.magic();
            await wait(260);
            if (!live) return;
            setSpark(Date.now());
            await wait(750);
            break;
          }
          case 'clap': {
            setClapping(true);
            for (let k = 0; k < b.n && live; k++) { sfx.clap(); await wait(b.gap); }
            setClapping(false);
            break;
          }
          case 'say':
            if (b.who === H.id && b.text) asked.current = b.text;
            if (!(await speak(b.who, b.voice, { s: b.s, text: b.text }))) return;
            await wait(450);
            setBubble(null);
            break;

          case 'ask': {
            setBubble({ who: b.look, text: b.text, lit: -1 });
            await say(b.text, { voice: b.voice });
            if (!live) return;
            setPanel({ k: 'ask', b });
            await until();
            setPanel(null);
            setBubble(null);
            if (b.card) recordAnswer(b.card, true);
            break;
          }

          case 'find': {
            patch(b.who, { art: H.talk });
            if (!(await speak(b.who, b.voice, { text: b.prompt }))) return;
            let misses = 0;
            tapRef.current = async (id) => {
              if (isPerson(ref.current[id])) return;
              if (id === b.target) {
                tapRef.current = () => {};
                sfx.yay();
                patch(id, { cheer: Date.now() });
                setPanel(null);
                await say(pick(PRAISE));
                patch(K.id, { art: K.point });
                await speak(K.id, K.voice, { s: b.s });
                await wait(300);
                patch(K.id, { art: K.stand });
                resolver.current();
              } else {
                misses++;
                setPanel({ k: 'find', b, misses });
                sfx.oops();
                patch(id, { shake: Date.now() });
                await say(ref.current[id]?.id || '');
                if (live) await speak(b.who, b.voice, { text: b.prompt });
              }
            };
            setPanel({ k: 'find', b, misses });
            await until();
            patch(b.who, { art: H.stand });
            setBubble(null);
            recordAnswer(b.card, !misses);
            if (misses) onMiss?.(b.card);
            break;
          }

          case 'build': {
            // first he hears what Leo wants to say; then the words fall out of the bubble, and he puts them back
            patch(K.id, { art: K.point });
            if (!(await speak(b.who, b.voice, { s: b.s }))) return;
            await wait(500);
            if (!live) return;
            sfx.whoosh();
            patch(K.id, { art: K.stand });
            setBubble({ who: b.who, s: b.s, lit: -1, placed: 0 });
            setPanel({ k: 'build', b });
            patch(H.id, { art: H.talk });
            say(b.ask, { voice: H.voice }).then(() => { if (live) patch(H.id, { art: H.stand }); });
            const missed = (await until()) as boolean;
            setPanel(null);
            patch(K.id, { art: K.point });
            if (!(await speak(b.who, b.voice, { s: b.s }))) return;
            patch(K.id, { art: K.stand });
            setBubble(null);
            recordAnswer(b.card, !missed);
            if (missed) onMiss?.(b.card);
            break;
          }

          case 'judge': {
            patch(K.id, { art: K.point });
            if (!(await speak(b.who, b.voice, { s: b.said }))) return;
            await speak(H.id, H.voice, { text: b.judge });
            setBubble({ who: b.who, s: b.said, lit: -1 });
            setPanel({ k: 'judge', b });
            const missed = (await until()) as boolean;
            setPanel(null);
            const isTrue = b.said.id === b.truth.id;
            patch(H.id, { art: H.talk });
            await speak(H.id, H.voice, { text: isTrue ? b.right : b.fix });
            patch(H.id, { art: H.stand });
            if (!isTrue) { patch(K.id, { art: K.jump }); await speak(b.who, b.voice, { s: b.truth }); }
            patch(K.id, { art: K.stand });
            setBubble(null);
            recordAnswer(b.card, !missed);
            if (missed) onMiss?.(b.card);
            break;
          }

          case 'mystery': {
            // the box wobbles until the child taps it, then it opens and the thing jumps out
            patch(b.box, { motion: 'wiggle' });
            tapRef.current = (id) => { if (id === b.box) { tapRef.current = () => {}; resolver.current(); } };
            setPanel({ k: 'mystery', box: b.box });
            await until();
            setPanel(null);
            sfx.yay();
            const box = ref.current[b.box];
            patch(b.box, { art: b.openArt, motion: 'none', cheer: Date.now() });
            setActors((as) => ({ ...as, [b.thing.id]: { ...b.thing, x: box?.x ?? b.thing.x, secs: 0, enter: 'pop', hidden: false, cheer: Date.now() } }));
            await wait(900);
            break;
          }
          case 'sort': {
            if (!(await speak(H.id, H.voice, { text: b.prompt }))) return;
            setBubble(null);
            setPanel({ k: 'sort', b });
            const missed = (await until()) as boolean;
            setPanel(null);
            patch(K.id, { art: K.point });
            if (!(await speak(K.id, K.voice, { s: b.s }))) return;
            patch(K.id, { art: K.stand });
            setBubble(null);
            recordAnswer(b.card, !missed);
            if (missed) onMiss?.(b.card);
            break;
          }

          case 'snap': {
            // one animal at a time walks in, stops in the camera frame, walks out; repeat until snapped
            if (!(await speak(H.id, H.voice, { text: b.prompt }))) return;
            setBubble(null);
            let inFrame = '';
            let missed = false;
            let snapped = false;
            snapRef.current = async () => {
              if (snapped) return;
              sfx.whoosh();
              setFlash(Date.now());
              if (inFrame === b.target) {
                snapped = true;
                sfx.yay();
                patch(b.target, { cheer: Date.now() });
                setPhoto(ref.current[b.target]?.art || null);
                resolver.current();
              } else {
                missed = true;
                sfx.oops();
                if (inFrame) await say(inFrame);
                await say(b.again, { voice: H.voice });
              }
            };
            setPanel({ k: 'snap', b });
            const parade = (async () => {
              for (let lap = 0; lap < 6 && !snapped && live; lap++) {
                if (lap && !busy()) speak(H.id, H.voice, { text: b.prompt }).then(() => live && !snapped && setBubble(null));
                for (const a of b.parade) {
                  if (snapped || !live) break;
                  setActors((as) => ({ ...as, [a.id]: { ...a, x: 118, secs: 0, hidden: false, flip: true } }));
                  await wait(60);
                  patch(a.id, { x: 50, secs: 1.3 });
                  await wait(1300);
                  inFrame = a.id;
                  const help = a.id === b.target && lap > 0;
                  if (help) setPanel({ k: 'snap', b, now: true });
                  await wait(help ? 2600 : 1700);
                  inFrame = '';
                  if (help && !snapped) setPanel({ k: 'snap', b });
                  if (snapped) break;
                  patch(a.id, { x: -20, secs: 1.3 });
                  await wait(1300);
                }
              }
              if (!snapped) resolver.current();
            })();
            await until();
            snapped = true;
            await parade.catch(() => {});
            setPanel(null);
            await wait(300);
            patch(K.id, { art: K.jump });
            if (!(await speak(K.id, K.voice, { s: b.s }))) return;
            patch(K.id, { art: K.stand });
            setBubble(null);
            setPhoto(null);
            recordAnswer(b.card, !missed);
            if (missed) onMiss?.(b.card);
            break;
          }

          case 'face': {
            const right = b.faces.find((f) => f.feeling === b.answer);
            const made: { eyes?: string; mouth?: string } = {};
            let missed = false;
            let busy = false;
            const tell = async () => { if (!right) return; await speak(H.id, H.voice, { s: right.s }); if (live && !busy) setBubble(null); };
            faceRef.current = async (part, feeling) => {
              if (busy) return;
              busy = true;
              sfx.pop();
              setFace({ ...made, [part]: feeling });
              if (right && feeling !== right.feeling) {
                missed = true;
                sfx.oops();
                await speak(H.id, H.voice, { text: b.again });
                if (!live) return;
                setFace({ ...made });
                busy = false;
                await tell();
                return;
              }
              made[part] = feeling;
              if (part === 'eyes') { await wait(250); busy = false; return; }
              setFace({ ...made, done: true });
              sfx.yay();
              setBubble(null);
              const same = b.faces.find((f) => f.feeling === made.eyes && f.feeling === made.mouth);
              if (right) await say(pick(PRAISE));
              patch(K.id, { art: K.jump });
              if (same) await speak(K.id, K.voice, { s: same.s });
              else await speak('hoot', 'hoot', { text: b.silly });
              resolver.current();
            };
            setFace({});
            patch(H.id, { art: H.talk });
            setPanel({ k: 'face', b, n: Date.now() });
            tell();
            await until();
            if (!live) return;
            await wait(700);
            setPanel(null);
            patch(H.id, { art: H.stand });
            patch(K.id, { art: K.stand });
            setBubble(null);
            if (b.card) recordAnswer(b.card, !missed);
            if (b.card && missed) onMiss?.(b.card);
            break;
          }

          case 'seek': {
            const found: number[] = [];
            let cur = -1;
            let missed = false;
            let busy = false;
            let misses = 0;
            const draw = () => setPanel({ k: 'hide', b, found: [...found], cur, misses });
            draw();
            patch(H.id, { art: H.talk });
            speak(H.id, H.voice, { text: b.seek }).then(() => live && cur < 0 && setBubble(null));
            hideRef.current = async (what) => {
              if (busy) return;
              if (typeof what === 'number') {
                if (cur >= 0 || found.includes(what)) return;
                cur = what;
                missed = false;
                misses = 0;
                sfx.pop();
                draw();
                setBubble(null);
                busy = true;
                await wait(500);
                busy = false;
                await speak(H.id, H.voice, { text: b.ask });
                return;
              }
              const kid = b.kids[cur];
              if (!kid) return;
              busy = true;
              if (what !== kid.who) {
                missed = true;
                misses++;
                draw();
                sfx.oops();
                await speak(H.id, H.voice, { text: b.again });
                await speak(H.id, H.voice, { text: b.ask });
                busy = false;
                return;
              }
              sfx.yay();
              setBubble(null);
              await say(`${kid.who}!`);
              patch(K.id, { art: K.point });
              await speak(K.id, K.voice, { s: kid.s });
              if (!live) return;
              patch(K.id, { art: K.stand });
              recordAnswer(kid.card, !missed);
              if (missed) onMiss?.(kid.card);
              found.push(cur);
              cur = -1;
              setBubble(null);
              draw();
              busy = false;
              if (found.length === b.kids.length) resolver.current();
              else speak(H.id, H.voice, { text: b.seek }).then(() => live && cur < 0 && setBubble(null));
            };
            await until();
            if (!live) return;
            patch(H.id, { art: H.stand });
            patch(K.id, { art: K.jump });
            await say(pick(PRAISE));
            patch(K.id, { art: K.stand });
            setPanel(null);
            break;
          }

          case 'board': {
            const on: string[] = [];
            sfx.whoosh();
            setPanel({ k: 'board', b, on: [], misses: 0, leaving: false });
            await wait(1300);
            for (const id of b.order) {
              if (!live) return;
              const p = b.crowd.find((c) => c.id === id)!;
              let misses = 0;
              let busy = false;
              const draw = () => setPanel({ k: 'board', b, on: [...on], target: id, misses, leaving: false });
              // (the bubble goes away afterwards, so it never covers the train)
              const call = async () => { await speak(H.id, H.voice, { s: p.s }); if (live && !busy) setBubble(null); };
              boardRef.current = async (tapped) => {
                if (busy || on.includes(tapped)) return;
                busy = true;
                if (tapped !== id) {
                  misses++;
                  sfx.oops();
                  draw();
                  await say(tapped);
                  busy = false;
                  await call();
                  return;
                }
                boardRef.current = () => {};
                sfx.yay();
                setBubble(null);
                on.push(id);
                draw();
                await say(pick(PRAISE));
                patch(K.id, { art: K.point });
                await speak(K.id, K.voice, { s: p.s });
                patch(K.id, { art: K.stand });
                setBubble(null);
                resolver.current();
              };
              patch(H.id, { art: H.talk });
              draw();
              call();
              await until();
              if (!live) return;
              patch(H.id, { art: H.stand });
              recordAnswer(p.card, !misses);
              if (misses) onMiss?.(p.card);
              await wait(250);
            }
            await speak(H.id, H.voice, { text: b.go });
            if (!live) return;
            setBubble(null);
            patch(K.id, { art: K.jump });
            sfx.whoosh();
            setPanel({ k: 'board', b, on: [...on], misses: 0, leaving: true });
            await wait(2600);
            patch(K.id, { art: K.stand });
            setPanel(null);
            break;
          }

          case 'game': {
            let lineNo = 0, lineWho = '';
            const line = async (who: string, voice: string, l: Sentence | string, pose: string, rest: string, stay = false) => {
              if (!live) return;
              const my = ++lineNo;
              lineWho = who;
              patch(who, { art: pose });
              await speak(who, voice, typeof l === 'string' ? { text: l } : { s: l });
              // another line may already be in the bubble, perhaps by the same friend
              if (my !== lineNo) { if (who !== lineWho) patch(who, { art: rest }); return; }
              patch(who, { art: rest });
              if (!stay) setBubble(null);
            };
            setPanel({ k: 'game', b, api: {
              stage: stageRef.current!,
              host: (l, how) => line(H.id, H.voice, l, how?.pose === 'cheer' ? H.talk.replace('talk', 'cheer') : H.talk, H.stand, how?.stay),
              keep: (t) => { if (live) setBubble({ who: H.id, text: t, lit: -1 }); },
              kid: (l, jump) => line(K.id, K.voice, l, jump ? K.jump : K.point, K.stand),
              record: (card, ok) => { recordAnswer(card, ok); if (!ok) onMiss?.(card); },
              done: () => resolver.current(),
            } });
            await until();
            if (!live) return;
            setPanel(null);
            setBubble(null);
            break;
          }

          case 'act': {
            const right = b.actions.find((a) => a.name === b.answer);
            let misses = 0;
            let left = b.free ?? 1;
            let busy = false;
            const draw = () => setPanel({ k: 'act', b, misses, left });
            const tell = async () => { if (!right) return; await speak(H.id, H.voice, { s: right.s }); if (live && !busy) setBubble(null); };
            actRef.current = async (name) => {
              if (busy) return;
              busy = true;
              const a = b.actions.find((x) => x.name === name)!;
              const ok = !right || a === right;
              // whatever is picked, the animal does it, and Leo says what it is doing
              sfx.whoosh();
              patch(b.who, { art: a.art, cheer: Date.now() });
              if (ok) sfx.yay(); else { misses++; sfx.oops(); }
              draw();
              if (right && ok) await say(pick(PRAISE));
              patch(K.id, { art: ok ? K.jump : K.point });
              await speak(K.id, K.voice, { s: a.s });
              if (!live) return;
              await wait(ok ? 900 : 300);
              patch(K.id, { art: K.stand });
              if (ok && --left <= 0) { resolver.current(); return; }
              if (!ok) { await speak(H.id, H.voice, { text: b.again }); if (!live) return; patch(b.who, { art: b.stand }); }
              setBubble(null);
              draw();
              busy = false;
              await tell();
            };
            patch(H.id, { art: H.talk });
            draw();
            tell();
            await until();
            if (!live) return;
            setPanel(null);
            patch(H.id, { art: H.stand });
            setBubble(null);
            if (right) recordAnswer(right.card, !misses);
            if (right && misses) onMiss?.(right.card);
            break;
          }

          case 'paint': {
            const right = b.colours.find((c) => c.name === b.answer);
            let missed = false;
            let busy = false;
            paintRef.current = async (name) => {
              if (busy) return;
              busy = true;
              const c = b.colours.find((x) => x.name === name)!;
              sfx.whoosh();
              patch(b.who, { art: c.done, cheer: Date.now() });
              if (!right || c === right) {
                sfx.yay();
                await say(pick(PRAISE));
                patch(K.id, { art: K.jump });
                await speak(K.id, K.voice, { s: c.s });
                resolver.current();
                return;
              }
              // wrong colour: Leo says what it is now, then the paint is washed off
              missed = true;
              sfx.oops();
              patch(K.id, { art: K.point });
              await speak(K.id, K.voice, { s: c.s });
              patch(K.id, { art: K.stand });
              await speak(H.id, H.voice, { text: b.again });
              if (!live) return;
              patch(b.who, { art: b.base });
              busy = false;
              await speak(H.id, H.voice, { s: right.s });
              if (!busy) setBubble(null);
            };
            patch(H.id, { art: H.talk });
            setPanel({ k: 'paint', b });
            if (right) speak(H.id, H.voice, { s: right.s }).then(() => live && !busy && setBubble(null));
            await until();
            if (!live) return;
            await wait(500);
            setPanel(null);
            patch(H.id, { art: H.stand });
            patch(K.id, { art: K.stand });
            setBubble(null);
            if (right) recordAnswer(b.card, !missed);
            if (missed) onMiss?.(b.card);
            break;
          }

          case 'pop': {
            patch(H.id, { art: H.talk });
            setPanel({ k: 'pop', b });
            // the balloons are already rising while the sentence is said
            // (the bubble goes away afterwards, so it never covers a balloon)
            speak(H.id, H.voice, { s: b.s }).then(() => live && setBubble((bb) => (bb?.who === H.id ? null : bb)));
            const missed = (await until()) as boolean;
            if (!live) return;
            patch(H.id, { art: H.stand });
            patch(K.id, { art: K.jump });
            if (!(await speak(K.id, K.voice, { s: b.s }))) return;
            await wait(300);
            setPanel(null);
            patch(K.id, { art: K.stand });
            setBubble(null);
            recordAnswer(b.card, !missed);
            if (missed) onMiss?.(b.card);
            break;
          }

          case 'echo': {
            patch(K.id, { art: K.point });
            if (!(await speak(b.who, b.voice, { s: b.s }))) return;
            setBubble(null);
            setPanel({ k: 'echo' });
            for (let turn = 0; turn < 2; turn++) {
              const said = await hearChild(4500, setEar, setLevel, (earRef.current = {}));
              if (!live) return;
              // no microphone: simply time to say it
              if (said === 'off') await wait(3300);
              if (!live) return;
              setEar(null);
              if (said === 'heard') sfx.yay();
              if (said !== 'quiet' || turn) break;
              // nothing came: Leo shows it once more
              if (!(await speak(b.who, b.voice, { s: b.s }))) return;
              setBubble(null);
            }
            setPanel(null);
            if (!live) return;
            patch(K.id, { art: K.jump });
            if (!(await speak(b.who, b.voice, { s: b.s }))) return;
            patch(K.id, { art: K.stand });
            setBubble(null);
            break;
          }
        }
      }
      if (!live) return;
      await wait(500);
      if (live && onOver) {
        setBubble(null);
        setOver(true);
        await onOver();
        // nobody taps: the lesson simply goes on
        await wait(4500);
      }
      if (live) onDone();
    })();
    return () => { live = false; letGo(earRef.current); setEar(null); stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  return (
    <>
      <div ref={stageRef} className={`stage scene ${panel?.k === 'find' ? 'finding' : ''}`}>
        <Pic k={story.bg} className="bgpic" />
        {Object.values(actors).map((a) => (
          <ActorView key={a.id} a={a} hint={stuck && ((panel?.k === 'find' && a.id === panel.b.target) || (panel?.k === 'mystery' && a.id === panel.box))} bounce={clapping} tappable={(panel?.k === 'find' && !isPerson(a)) || (panel?.k === 'mystery' && a.id === panel.box)} onTap={() => tapRef.current(a.id)} />
        ))}
        <motion.div className="night9" initial={false} animate={{ opacity: night ? 1 : 0 }} transition={{ duration: 1.1 }} />
        {spark > 0 && <Sparks key={spark} />}
        <AnimatePresence>
          {bubble && (
            <SpeechBubble key={bubble.who + (bubble.text || bubble.s?.id) + (panel?.k || '')} a={actors[bubble.who]} all={Object.values(actors)} gold={bubble.gold}>
              {bubble.s ? (
                <span className="bwords">
                  {bubble.s.words.map((w, i) =>
                    bubble.placed !== undefined && i >= bubble.placed ? (
                      <b key={i} className={`bw slot r-${w.r}`}>&nbsp;</b>
                    ) : (
                      <b key={i} className={`bw r-${w.r} ${i === bubble.lit ? 'lit' : ''}`}>{w.t}{i === bubble.s!.words.length - 1 ? bubble.s!.end : ''}</b>
                    ),
                  )}
                </span>
              ) : (
                bubble.text
              )}
            </SpeechBubble>
          )}
        </AnimatePresence>
        {panel?.k === 'face' && (
          <motion.div key={panel.n} className="facemaker" initial={{ scale: 0 }} animate={face.done ? { scale: [1, 1.15, 1], rotate: [0, -6, 6, 0] } : { scale: 1 }}>
            <Pic k="face/blank" />
            {face.eyes && <motion.span key={`e${face.eyes}`} className="fpart e" initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }}><Eyes f={face.eyes} /></motion.span>}
            {face.mouth && <motion.span key={`m${face.mouth}`} className="fpart m" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }}><Mouth f={face.mouth} /></motion.span>}
          </motion.div>
        )}
        {panel?.k === 'hide' && panel.b.kids.map((kid, i) => {
          const up = panel.found.includes(i) || panel.cur === i;
          return (
            <div key={kid.card} className={`hiding ${panel.cur === i ? 'now' : ''}`} style={{ left: `${30 + i * 20}%` }}>
              <motion.div className="hkid" initial={false} animate={{ y: up ? '-62%' : '12%' }} transition={{ type: 'spring', stiffness: 220, damping: 12 }}>{up && <Pic k={kid.art} />}</motion.div>
              <motion.button className="bush" aria-label={`bush ${i + 1}`} data-hint={stuck && !up && panel.cur < 0 ? '' : undefined} animate={up ? { rotate: 0 } : stuck && panel.cur < 0 ? { rotate: [-3, 3], y: ['0%', '-12%'] } : { rotate: [-3, 3] }} transition={up ? { duration: 0.2 } : { duration: 0.5 + i * 0.12, repeat: Infinity, repeatType: 'mirror' }} onClick={() => hideRef.current(i)}><Pic k="sticker/bush" /></motion.button>
            </div>
          );
        })}
        {panel?.k === 'board' && (
          <>
            <motion.div key={panel.b.order.join()} className="train8" initial={{ x: '110%' }} animate={{ x: panel.leaving ? '-115%' : '0%' }} transition={panel.leaving ? { duration: 2.4, ease: 'easeIn' } : { duration: 1.2, ease: 'easeOut' }}>
              <motion.div className="loco" animate={{ y: ['0%', '-3%'] }} transition={{ duration: 0.3, repeat: Infinity, repeatType: 'mirror' }}><Pic k="train/engine" /></motion.div>
              {['blue', 'yellow', 'green', 'orange'].map((c, i) => {
                const rider = panel.b.crowd.find((x) => x.id === panel.on[i]);
                return (
                  <div key={c} className="wagon" style={{ left: `${24 + i * 19}%` }}>
                    {rider && <motion.div className="rider" initial={{ y: '160%', scale: 1.3 }} animate={{ y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 130, damping: 11 }}><Pic k={rider.art} /></motion.div>}
                    <Pic k={`train/wagon-${c}`} className="wfront" />
                  </div>
                );
              })}
            </motion.div>
            {panel.b.crowd.map((c, i) => !panel.on.includes(c.id) && (
              <motion.button key={c.id} className="waiting" aria-label={c.id} data-hint={stuck && c.id === panel.target ? '' : undefined} style={{ left: `${27 + i * 12}%` }}
                animate={stuck && c.id === panel.target ? { y: ['0%', '-18%'], scale: 1.12 } : { y: ['0%', '-4%'], scale: 1 }}
                transition={{ duration: stuck && c.id === panel.target ? 0.35 : 0.8 + i * 0.07, repeat: Infinity, repeatType: 'mirror' }} onClick={() => boardRef.current(c.id)}>
                <Pic k={c.art} />
              </motion.button>
            ))}
          </>
        )}
        {panel?.k === 'pop' && <Balloons key={panel.b.card + panel.b.target} b={panel.b} host={H.voice} onDone={(missed) => resolver.current(missed)} />}
        {panel?.k === 'snap' && <div className="viewfinder"><i /><i /><i /><i /></div>}
        {flash > 0 && Date.now() - flash < 400 && <motion.div key={flash} className="flash" initial={{ opacity: 0.9 }} animate={{ opacity: 0 }} transition={{ duration: 0.4 }} />}
        {photo && (
          <motion.div className="photo" initial={{ scale: 0.2, rotate: -20, opacity: 0 }} animate={{ scale: 1, rotate: -6, opacity: 1 }}>
            <Pic k={photo} />
          </motion.div>
        )}
      </div>

      {panel?.k === 'build' ? (
        <BuildPanel b={panel.b} onPlaced={(n) => setBubble((bb) => (bb ? { ...bb, placed: n } : bb))} onDone={(missed) => resolver.current(missed)} />
      ) : panel?.k === 'sort' ? (
        <SortPanel b={panel.b} host={H.voice} onDone={(missed) => resolver.current(missed)} />
      ) : panel?.k === 'snap' ? (
        <div className="ask">
          <div className="askq">📸 {panel.b.prompt}</div>
          <div className="actions"><motion.div className="grow8" {...swell(!!panel.now)}><Big onClick={() => snapRef.current()}>📸 SNAP!</Big></motion.div></div>
        </div>
      ) : panel?.k === 'face' ? (
        <FacePanel key={panel.n} b={panel.b} host={H.voice} step={face.done ? 'done' : face.eyes && !(panel.b.answer && face.eyes !== panel.b.answer) ? 'mouth' : 'eyes'} onPick={(p, f) => faceRef.current(p, f)} />
      ) : panel?.k === 'hide' ? (
        panel.cur < 0 ? (
          <div className="sceneline"><span className="hint big">🌳 Tap a bush!</span></div>
        ) : (
          <div className="ask">
            <div className="askq">🤔 He or she?</div>
            <div className="tf">
              {(['He', 'She'] as const).map((p) => (
                <motion.button key={p} className={`tfb ${p === 'He' ? 'he' : 'she'} sortb`} whileTap={{ scale: 0.94 }} {...wobble(stuck && p === panel.b.kids[panel.cur]?.who)} onClick={() => hideRef.current(p)}>
                  <span className="sortpic" style={{ width: 70 }}><Pic k={p === 'He' ? 'kids/sam-happy' : 'kids/zoe-happy'} /></span>{p}
                </motion.button>
              ))}
            </div>
          </div>
        )
      ) : panel?.k === 'board' ? (
        <div className="ask">
          <div className="askq">{panel.target && !panel.leaving ? '🚂 Who gets on?' : '🚂 Choo, choo!'}</div>
          {panel.target && !panel.leaving && (() => {
            const s = panel.b.crowd.find((c) => c.id === panel.target)!.s;
            return <><Words s={s} lit={-1} size="s" nopic /><div className="actions"><Big kind="soft" onClick={() => say(sentenceText(s), { voice: H.voice })}>🔊 Hear it</Big></div></>;
          })()}
        </div>
      ) : panel?.k === 'game' ? (
        <ExtraGame game={panel.b.game} api={panel.api} />
      ) : panel?.k === 'act' ? (
        <div className="ask">
          <div className="askq">{panel.b.answer ? '👂 Listen! Pick the action!' : `📣 You are the coach! ${'⭐'.repeat(Math.max(0, panel.left))}`}</div>
          <div className={`acts n${panel.b.actions.length} ${stuck && !panel.b.answer ? 'pick9' : ''}`}>
            {panel.b.actions.map((a) => {
              const hint = a.name === panel.b.answer && stuck;
              return (
                <motion.button key={a.name} className="actb" aria-label={a.name} whileTap={{ scale: 0.88 }}
                  {...wobble(hint)} onClick={() => actRef.current(a.name)}><Pic k={a.icon} /></motion.button>
              );
            })}
          </div>
          {(() => {
            const r = panel.b.actions.find((a) => a.name === panel.b.answer);
            return r && <div className="actions"><Big kind="soft" onClick={() => say(sentenceText(r.s), { voice: H.voice })}>🔊 Hear it</Big></div>;
          })()}
        </div>
      ) : panel?.k === 'paint' ? (
        <PaintPanel key={panel.b.card} b={panel.b} host={H.voice} onPick={(c) => paintRef.current(c)} />
      ) : panel?.k === 'pop' ? (
        <div className="ask">
          <div className="askq">🎈 Pop the right balloon!</div>
          <Words s={panel.b.s} lit={-1} size="s" nopic />
          <div className="actions"><Big kind="soft" onClick={() => say(sentenceText(panel.b.s), { voice: H.voice })}>🔊 Hear it</Big></div>
        </div>
      ) : panel?.k === 'judge' ? (
        <JudgePanel b={panel.b} host={H.voice} onDone={(missed) => resolver.current(missed)} />
      ) : panel?.k === 'ask' ? (
        <AskPanel beat={panel.b} onAnswered={() => resolver.current()} />
      ) : (
        <>
          <div className="sceneline">
            {over ? null : story.spell ? <SpellPanel deed={deed} card={card} when={card === story.spell.text ? story.spell.when : undefined} ear={ear} level={level} onCard={hearCard} />
              : panel?.k === 'find' ? <span className="hint big">👆 Tap it in the picture!</span>
              : panel?.k === 'mystery' ? <span className="hint big">🎁 Tap the box!</span>
              : panel?.k === 'echo' && ear ? <EarView ear={ear} level={level} />
              : bubble?.s ? <Words s={bubble.s} lit={bubble.lit} /> : <span className="hint">👀 Watch and listen</span>}
          </div>
          {over && (
            <motion.div className="actions" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
              <Big kind="soft" onClick={() => { stop(); onAgain?.(); setOver(false); setBubble(null); setPanel(null); setDeed('watch'); setCard(words); setActors(init()); setRun((r) => r + 1); }}>↺ Watch again</Big>
              <Big onClick={() => { stop(); onDone(); }}>Next ▶</Big>
            </motion.div>
          )}
        </>
      )}
      {!over && <button className="skip" onClick={() => { stop(); onDone(); }}>Skip ▶</button>}
    </>
  );
}

function ActorView({ a, tappable, onTap, bounce, hint }: { a: ActorState; tappable?: boolean; onTap: () => void; bounce?: boolean; hint?: boolean }) {
  const from = a.enter;
  const initial = from === 'left' ? { x: '-60vw', opacity: 1 } : from === 'right' ? { x: '60vw', opacity: 1 } : from === 'top' ? { y: '-40vh', opacity: 1 } : { scale: 0, opacity: 0 };
  if (a.hidden) return null;
  const idle = bounce ? { y: ['0%', '-10%'] } : a.motion === 'fly' ? { x: ['-170%', '170%'], y: ['0%', '-25%', '0%'] } : a.motion === 'bob' ? { y: ['0%', '-5%'] } : a.motion === 'wiggle' ? { rotate: [-5, 5] } : a.motion === 'float' ? { y: ['4%', '-8%'] } : a.motion === 'bounce' ? { y: ['0%', '-35%'] } : {};
  return (
    <motion.div
      className={`actor ${tappable ? 'tap' : ''}`}
      data-id={a.id}
      style={{ zIndex: a.z ?? 3, ['--w' as string]: a.size }}
      initial={{ left: `${a.x}%`, bottom: `${100 - a.y}%`, width: `${a.size}%` }}
      animate={{ left: `${a.x}%`, bottom: `${100 - a.y}%`, width: `${a.size}%` }}
      transition={{ duration: a.secs, ease: a.soft ? 'easeInOut' : 'linear' }}
      onClick={tappable ? onTap : undefined}
    >
      <motion.div initial={from ? initial : false} animate={{ x: 0, y: 0, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 140, damping: 14, opacity: { duration: 0.15 } }}>
        <motion.div key={`${a.cheer}-${a.shake}`} animate={a.cheer && Date.now() - a.cheer < 1500 ? { scale: [1, 1.35, 1], rotate: [0, -8, 8, 0] } : a.shake && Date.now() - a.shake < 1500 ? { x: ['0%', '-12%', '12%', '-6%', '0%'] } : {}} transition={{ duration: 0.6 }}>
          <motion.div key={bounce ? 'clap' : a.motion || 'idle'} animate={idle} transition={{ duration: bounce ? 0.25 : a.motion === 'fly' ? 3.2 + (a.size % 3) * 0.5 : a.motion === 'bounce' ? 0.45 : 0.9, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}>
            <Pic k={a.art} className={`${a.flip ? 'flip' : ''} ${hint ? 'hint9' : ''}`} />
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/** his words come up into the picture: stars fly from there to everywhere */
function Sparks() {
  return (
    <div className="sparks9" aria-hidden>
      {Array.from({ length: 16 }, (_, i) => (
        <motion.i key={i} initial={{ left: '46%', top: '88%', scale: 0.3, opacity: 1 }} animate={{ left: `${8 + ((i * 37) % 86)}%`, top: `${12 + ((i * 53) % 74)}%`, scale: [0.3, 1.5, 0], rotate: 220, opacity: [1, 1, 0] }} transition={{ duration: 0.9 + (i % 4) * 0.12, ease: 'easeOut' }}>{i % 3 ? '✨' : '⭐'}</motion.i>
      ))}
    </div>
  );
}

/** stage is 16:10, so an actor's height in % of stage height is about size * 1.6 */
const topOf = (a: ActorState) => a.y - a.size * 1.6;
/** a crown, a hat, a snail: does `h` sit on the head of `a`? */
const wears = (a: ActorState, h: ActorState) => h.id !== a.id && !h.hidden && h.size < a.size && Math.abs(h.x - a.x) < 7 && h.y > topOf(a) - 3 && h.y < topOf(a) + a.size * 0.9 && topOf(h) < topOf(a) - 2;

/** somebody with a face */
const ALIVE = /^(people|kids|act|do|leo-\w+)\/|^sticker\/(elephant|dog|cat|lion|cow|duck|bird|frog|mouse|giraffe|zebra|bunny|bear|monkey|snail|chick|hippo|rabbit|penguin|spider|pig|horse|sheep|tiger|teddy|robot|doll|snowman)$/;
/** a piece of the picture, and how much it matters that he sees it */
interface Box { l: number; r: number; t: number; b: number; w: number }
const over = (a: Box, b: Omit<Box, 'w'>) => (Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t))) / ((a.r - a.l) * (a.b - a.t));
/** what a bubble should not cover: the faces of the others, whatever sits on a head, and the things they talk about */
function inTheWay(all: ActorState[], who: string): Box[] {
  const here = all.filter((o) => !o.hidden && o.x > -2 && o.x < 102), alive = here.filter((o) => ALIVE.test(o.art) || o.id === who);
  return here.flatMap((o) => {
    if (o.id === who) return [];
    const box = (wide: number, high: number, w: number): Box => ({ l: o.x - o.size * wide, r: o.x + o.size * wide, t: topOf(o), b: topOf(o) + o.size * 1.6 * high, w });
    if (alive.some((x) => wears(x, o))) return box(0.42, 0.95, 1);
    return alive.includes(o) ? box(0.3, 0.47, 1) : box(0.4, 0.9, 0.6);
  });
}

/** and the pictures that a game has put into the scene: he should see what they are talking about */
function shown(stage: HTMLElement): Box[] {
  const s = stage.getBoundingClientRect(), x = (v: number) => ((v - s.left) / s.width) * 100, y = (v: number) => ((v - s.top) / s.height) * 100;
  return [...stage.querySelectorAll('img')].flatMap((i) => {
    if (i.closest('.bgpic,.actor,.banchor,[data-who]')) return [];
    const p = i.getBoundingClientRect(), b = { l: x(p.left), r: x(p.right), t: y(p.top), b: y(p.bottom), w: 0.8 };
    if (i.src.includes('/people/')) b.b = b.t + (b.b - b.t) * 0.42; // the face
    return b.r - b.l < 6 || b.b < 4 || b.t > 96 || b.r < 2 || b.l > 98 ? [] : [b];
  });
}

interface Seen { boxes: Box[]; again?: boolean; /** where the game itself draws the talker */ at?: { x: number; top: number }; /** he flies around: no tail */ away?: boolean }
function look(stage: HTMLElement, who = ''): Seen {
  const s = stage.getBoundingClientRect(), own = stage.querySelector(`[data-who="${who}"]`)?.getBoundingClientRect();
  return { boxes: shown(stage), away: !!stage.querySelector(`[data-away="${who}"]`), at: own && { x: ((own.left + own.width / 2 - s.left) / s.width) * 100, top: ((own.top - s.top) / s.height) * 100 } };
}

function SpeechBubble({ a, all, gold, children }: { a?: ActorState; all: ActorState[]; gold?: boolean; children: React.ReactNode }) {
  // half the bubble's width and its height, in % of the stage, so it never sticks out and never covers a face
  const anchor = useRef<HTMLDivElement>(null);
  const [{ half, high, px }, setSize] = useState({ half: 25, high: 14, px: 2.2 });
  // somebody flies high up: a broad bubble needs less room above him
  const [broad, setBroad] = useState(false), room = a ? topOf(a) - 4 : 100;
  const [seen, setSeen] = useState<Seen>({ boxes: [] });
  useLayoutEffect(() => {
    const el = anchor.current, stage = el?.parentElement;
    if (!el || !stage?.clientWidth) return;
    const h = Math.round((el.offsetHeight / stage.clientHeight) * 100);
    if (h > room - 1) setBroad(true); // and then it is measured once more
    setSize({ half: Math.round((el.offsetWidth / stage.clientWidth) * 50), high: h, px: stage.clientHeight / 100 });
    setSeen((s) => ({ ...look(stage, a?.id), again: s.again }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [children, broad]);
  // some pictures pop up a little later than the bubble: look again when they are there
  useEffect(() => {
    let on = true;
    (async () => {
      for (const ms of [350, 500, 900]) {
        await wait(ms, 'by');
        const stage = anchor.current?.parentElement;
        if (!on || !stage) return;
        setSeen({ ...look(stage, a?.id), again: true });
      }
    })();
    return () => { on = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!a) {
    return (
      <div className="banchor" style={{ left: '50%', top: '4%' }}>
        <motion.div className="sbubble narr" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}>
          <span className="narrowl"><Pic k="owl/talk" /></span>{children}
        </motion.div>
      </div>
    );
  }
  const x = seen.at?.x ?? a.x, left = Math.min(98 - half, Math.max(2 + half, x));
  // right above the head; when a face, a hat or a thing is in the way, above that; not too far away, and always inside the picture
  const things = [...inTheWay(all, a.id), ...seen.boxes], head = Math.max(3, seen.at ? seen.at.top - 3 : topOf(a) - 4);
  const cost = (t: number) => things.reduce((n, o) => n + o.w * over(o, { l: left - half, r: left + half, t: t - high, b: t }), (head - t) * 0.006);
  const best = [head, ...things.map((o) => Math.max(o.t - 2, high + 2)).filter((t) => t < head)].reduce((b, t) => (cost(t) < cost(b) - 0.04 ? t : b));
  const top = Math.max(high + 1.5, best);
  const far = head - top;
  return (
    // the anchor does the centring; the inner bubble animates (motion would override a transform here)
    <div ref={anchor} className="banchor" style={{ left: `${left}%`, bottom: `${100 - top}%`, ...(broad && { maxWidth: '90%' }), ...(seen.again && { transition: 'bottom .25s' }) }}>
      <motion.div className={`sbubble ${gold ? 'gold9' : ''}`} initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 18, opacity: { duration: 0.15 } }}>
        {children}
        {!seen.away && <i className="tail" style={{ left: `${Math.min(88, Math.max(12, 50 + ((x - left) / (2 * half)) * 100))}%`, ...(far > 2 && { borderTopWidth: 9 + far * px * 0.8, bottom: -(9 + far * px * 0.8) }) }} />}
      </motion.div>
    </div>
  );
}

/** "Help Leo say it!": tap the words in order; they fill Leo's speech bubble */
function BuildPanel({ b, onPlaced, onDone }: { b: Extract<Beat, { do: 'build' }>; onPlaced: (n: number) => void; onDone: (missed: boolean) => void }) {
  const s = b.s;
  const pool = useMemo(() => {
    let p: number[];
    do p = shuffle(s.words.map((_, i) => i)); while (p.length > 1 && p.every((v, i) => v === i));
    return p;
  }, [s]);
  const [placed, setPlaced] = useState(0);
  const [used, setUsed] = useState<number[]>([]);
  const [hint, setHint] = useState(-1);
  const [shake, setShake] = useState(-1);
  const misses = useRef(0);
  const same = (a: number, c: number) => s.words[a].t.toLowerCase() === s.words[c].t.toLowerCase();
  const next = () => pool.find((p) => !used.includes(p) && same(p, placed)) ?? -1;
  // he does not know how to go on: Leo says it again, and the next word shows itself
  const hear = () => say(sentenceText(s), { voice: 'kid' });
  useAgain(hear);
  const idle = useIdle(), show = hint >= 0 ? hint : idle ? next() : -1;

  const tap = async (idx: number) => {
    if (used.includes(idx) || placed >= s.words.length) return;
    if (same(idx, placed)) {
      sfx.pop(); sayWord(s.words[idx].t);
      setUsed((u) => [...u, idx]); setHint(-1);
      const n = placed + 1; setPlaced(n); onPlaced(n);
      if (n === s.words.length) { await wait(400); sfx.yay(); onDone(misses.current > 1); }
    } else {
      misses.current++; sfx.oops(); setShake(idx); setTimeout(() => setShake(-1), 450);
      await sayWord(s.words[idx].t);
      if (next() >= 0) setHint(next());
    }
  };
  return (
    <div className="ask">
      <div className="askq">🧩 Help Leo say it!</div>
      <div className="pool">
        {pool.map((idx, k) => (
          <motion.div key={idx} initial={{ y: -230, rotate: k % 2 ? 50 : -50, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 130, damping: 13, delay: k * 0.09 }}>
          <motion.div data-hint={show === idx ? '' : undefined} animate={shake === idx ? { x: [0, -10, 10, -6, 0] } : show === idx ? { scale: [1, 1.12, 1] } : { scale: 1 }} transition={show === idx ? { repeat: Infinity, duration: 0.8 } : {}}>
            <WordCard w={s.words[idx]} hidden={used.includes(idx)} onClick={() => tap(idx)} />
          </motion.div>
          </motion.div>
        ))}
      </div>
      <div className="actions"><Big kind="soft" onClick={hear}>🔊 Hear Leo</Big></div>
    </div>
  );
}

/** pick the eyes, then the mouth */
function FacePanel({ b, host, step, onPick }: { b: Extract<Beat, { do: 'face' }>; host: string; step: 'eyes' | 'mouth' | 'done'; onPick: (part: 'eyes' | 'mouth', feeling: string) => void }) {
  const right = b.faces.find((f) => f.feeling === b.answer);
  // after two wrong picks for a part the right one wiggles
  const [misses, setMisses] = useState({ eyes: 0, mouth: 0 });
  const part = step === 'eyes' ? 'eyes' : 'mouth';
  const stuck = useStuck(misses[part]);
  const list = part === 'eyes' ? b.options.eyes : b.options.mouths;
  return (
    <div className="ask">
      <div className="askq">{part === 'eyes' ? '👀 Pick the eyes!' : '👄 Pick the mouth!'}</div>
      <div className={`parts n${list.length} ${stuck && !right ? 'pick9' : ''}`}>
        {list.map((f) => {
          const hint = f === b.answer && stuck;
          return (
            <motion.button key={part + f} className="part" aria-label={`${f} ${part}`} disabled={step === 'done'} whileTap={{ scale: 0.88 }}
              {...wobble(hint)}
              onClick={() => { if (b.answer && f !== b.answer) setMisses((m) => ({ ...m, [part]: m[part] + 1 })); onPick(part, f); }}>
              {part === 'eyes' ? <Eyes f={f} /> : <Mouth f={f} />}
            </motion.button>
          );
        })}
      </div>
      {right && <div className="actions"><Big kind="soft" onClick={() => say(sentenceText(right.s), { voice: host })}>🔊 Hear it</Big></div>}
    </div>
  );
}

/** paint pots to choose from; listening rounds can be heard again */
function PaintPanel({ b, host, onPick }: { b: Extract<Beat, { do: 'paint' }>; host: string; onPick: (colour: string) => void }) {
  const right = b.colours.find((c) => c.name === b.answer);
  // after two wrong pots the right one wiggles
  const [misses, setMisses] = useState(0);
  const stuck = useStuck(misses), hint = right && stuck;
  return (
    <div className="ask">
      <div className="askq">{right ? '🎨 Listen and paint it!' : '🎨 Any colour you like!'}</div>
      <div className={`pots n${b.colours.length} ${stuck && !right ? 'pick9' : ''}`}>
        {b.colours.map((c) => (
          <motion.button key={c.name} className="pot" aria-label={c.name} whileTap={{ scale: 0.88 }} {...wobble(!!hint && c === right)}
            onClick={() => { if (right && c !== right) setMisses((m) => m + 1); onPick(c.name); }}><Pic k={c.art} /></motion.button>
        ))}
      </div>
      {right && <div className="actions"><Big kind="soft" onClick={() => say(sentenceText(right.s), { voice: host })}>🔊 Hear it</Big></div>}
    </div>
  );
}

/** balloons rise again and again, each carrying a thing; the right one bursts */
function Balloons({ b, host, onDone }: { b: Extract<Beat, { do: 'pop' }>; host: string; onDone: (missed: boolean) => void }) {
  const [popped, setPopped] = useState(false);
  const [shake, setShake] = useState('');
  const missed = useRef(false);
  const [misses, setMisses] = useState(0);
  const stuck = useStuck(misses);
  const tap = async (id: string) => {
    if (popped) return;
    if (id === b.target) {
      setPopped(true); sfx.clap(); sfx.yay();
      await say(pick(PRAISE));
      onDone(missed.current);
    } else {
      missed.current = true; setMisses((m) => m + 1); sfx.oops(); setShake(id); setTimeout(() => setShake(''), 500);
      await say(id);
      await say(sentenceText(b.s), { voice: host });
    }
  };
  return (
    <div className={`balloons ${popped ? 'stopped' : ''}`}>
      {b.balloons.map((x, i) => {
        const hit = popped && x.id === b.target;
        return (
          <div key={x.id} className="balloon" style={{ left: `${30 + i * 20}%`, animationDuration: `${8 + i}s`, animationDelay: `${-2.2 - ((i * 2) % 3) * 1.1}s` }}>
            <motion.button aria-label={x.id} className={popped && !hit ? 'faded' : ''} onPointerDown={() => tap(x.id)} animate={shake === x.id ? { x: [0, -8, 8, -5, 0] } : {}} transition={{ duration: 0.4 }}>
              <Pic k={x.balloon} className={hit ? 'gone' : ''} />
              {!hit && <span className="cargo"><Pic k={x.art} className={stuck && !popped && x.id === b.target ? 'hint9' : ''} /></span>}
              {hit && <span className="burst">{['🎉', '✨', '⭐', '🎊', '✨', '⭐'].map((e, k) => (
                <motion.i key={k} initial={{ x: 0, y: 0, opacity: 1 }} animate={{ x: Math.cos(k * 1.05) * 46, y: Math.sin(k * 1.05) * 46, opacity: 0 }} transition={{ duration: 0.9 }}>{e}</motion.i>
              ))}</span>}
            </motion.button>
          </div>
        );
      })}
      {popped && (
        <div className="prize">
          <motion.div initial={{ scale: 0.2, rotate: -15 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 10 }}>
            <Pic k={b.balloons.find((x) => x.id === b.target)!.art} />
          </motion.div>
        </div>
      )}
    </div>
  );
}

/** two big choices, e.g. Big or Small */
function SortPanel({ b, onDone, host }: { b: Extract<Beat, { do: 'sort' }>; onDone: (missed: boolean) => void; host: string }) {
  const [shake, setShake] = useState('');
  const missed = useRef(false);
  useAgain(() => say(b.prompt, { voice: host }));
  const stuck = useStuck();
  const answer = async (v: string) => {
    if (v === b.answer) { sfx.yay(); await say(pick(PRAISE)); onDone(missed.current); }
    else { missed.current = true; sfx.oops(); setShake(v); setTimeout(() => setShake(''), 450); await say(b.again, { voice: host }); }
  };
  return (
    <div className="ask">
      <div className="askq">🤔 {b.prompt}</div>
      <div className="tf">
        {b.options.map((o, i) => (
          <motion.button key={o.value} className={`tfb ${i ? 's' : 't'} sortb`} whileTap={{ scale: 0.94 }} {...(shake === o.value ? { animate: { x: [0, -10, 10, 0] } } : wobble(stuck && o.value === b.answer))} onClick={() => answer(o.value)}>
            <span className="sortpic" style={{ width: `${i ? 34 : 64}px` }}><Pic k={o.art} /></span>{o.label}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

/** "Is Leo right?" */
function JudgePanel({ b, onDone, host }: { b: Extract<Beat, { do: 'judge' }>; onDone: (missed: boolean) => void; host: string }) {
  const isTrue = b.said.id === b.truth.id;
  const [shakeBtn, setShakeBtn] = useState('');
  const missed = useRef(false);
  useAgain(async () => { if (await say(sentenceText(b.said), { voice: 'kid' })) say(b.judge, { voice: host }); });
  const stuck = useStuck();
  const answer = async (saysTrue: boolean) => {
    if (saysTrue === isTrue) { sfx.yay(); await say(pick(PRAISE)); onDone(missed.current); }
    else {
      missed.current = true; sfx.oops(); setShakeBtn(saysTrue ? 't' : 's'); setTimeout(() => setShakeBtn(''), 450);
      await say(b.again, { voice: host });
      await say(sentenceText(b.said), { voice: 'kid' });
    }
  };
  return (
    <div className="ask">
      <div className="askq">🤔 Is Leo right?</div>
      <div className="tf">
        <motion.button className="tfb t" whileTap={{ scale: 0.94 }} {...(shakeBtn === 't' ? { animate: { x: [0, -10, 10, 0] } } : wobble(stuck && isTrue))} onClick={() => answer(true)}><span>👍</span>Right</motion.button>
        <motion.button className="tfb s" whileTap={{ scale: 0.94 }} {...(shakeBtn === 's' ? { animate: { x: [0, -10, 10, 0] } } : wobble(stuck && !isTrue))} onClick={() => answer(false)}><span>🤪</span>Silly</motion.button>
      </div>
    </div>
  );
}

/** the story's question to the child: he says it and the phone hears it (or a grown-up taps the tick, or asks for help) */
function AskPanel({ beat, onAnswered }: { beat: Extract<Beat, { do: 'ask' }>; onAnswered: () => void }) {
  const [show, setShow] = useState(false);
  const [lit, setLit] = useState(-1);
  const [ear, setEar] = useState<Ear>(null);
  const [level, setLevel] = useState(0);
  const ctl = useRef<EarCtl>({});
  const over = useRef(false);
  const model = () => { setShow(true); return say(sentenceText(beat.s), { words: beat.s.words.map((w) => w.t), onWord: setLit }); };
  const quiet = () => { letGo(ctl.current); ctl.current = {}; setEar(null); };
  const finish = async () => { if (over.current) return; over.current = true; quiet(); sfx.yay(); await model(); onAnswered(); };
  /** the phone listens by itself; if nothing comes, he hears the sentence and tries once more */
  const turn = async (more: number) => {
    const c = ctl.current;
    const said = await hearChild(6000, setEar, setLevel, c);
    if (over.current || c !== ctl.current || said === 'off') return;
    setEar(null);
    if (said === 'heard') finish();
    else if (said === 'quiet' && more) { await model(); if (!over.current && c === ctl.current) turn(more - 1); }
  };
  const hear = async () => { quiet(); const c = ctl.current; await model(); if (!over.current && c === ctl.current) turn(0); };
  // still nothing: the same once more, and without a microphone he hears the question again
  useAgain(() => { if (over.current || ear === 'listen' || ear === 'you') return; if (deaf()) say(beat.text, { voice: beat.voice }); else hear(); });
  useEffect(() => {
    over.current = false;
    turn(1);
    return () => { over.current = true; quiet(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="ask">
      {ear ? <EarView ear={ear} level={level} /> : <div className="askq">🗣️ Your turn!</div>}
      {show ? <Words s={beat.s} lit={lit} size="s" /> : (
        <div className="words">{beat.s.words.map((w, i) => <span key={i} className={`blank s r-${w.r}`} />)}</div>
      )}
      <div className="actions">
        <Big kind="soft" onClick={hear}>🔊 Help</Big>
        <Big kind="yes" onClick={finish}>✅ Said it!</Big>
      </div>
    </div>
  );
}
