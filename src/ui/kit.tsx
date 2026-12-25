import { motion, type TargetAndTransition, type Transition } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';
import { busy, say, sayWord, sfx } from '../engine/audio';
import { useIdle } from '../engine/idle';
import { layout, type Prep, type Spot } from '../content/places';
import type { Layer, MotionName, Scene, Sentence, Word } from '../content/types';

const BASE = import.meta.env.BASE_URL;

/* ---------- pictures ---------- */
/** Until a picture is drawn in ChatGPT, a placeholder emoji keeps development moving. */
const PLACEHOLDER: Record<string, string> = {
  'icon/star': '⭐',
  'icon/choc': '🍫',
  'icon/this': '👉',
  'icon/plus': '➕',
  'icon/dot': '⭐',
  'icon/yesterday': '📖',
  'icon/tomorrow': '🌙',
  'icon/please': '🙏',
  'icon/give': '🤲',
  'icon/because': '💭',
  'icon/first': '1️⃣',
  'icon/then': '2️⃣',
  'icon/last': '3️⃣',
  'icon/walk': '👣',
  'icon/yes': '👍',
  'icon/no': '👎',
  'icon/red': '🔴',
  'icon/blue': '🔵',
  'icon/yellow': '🟡',
  'icon/heart': '❤️',
  'icon/sun': '☀️',
  'icon/zzz': '💤',
  'icon/note': '🎵',
  'icon/drops': '💦',
  'icon/rain': '🌧️',
  'icon/toilet': '🚽',
  'icon/want': '✨',
  'icon/idea': '💡',
  'icon/ask': '❓',
  'icon/morning': '🌅',
  'icon/night': '🌙',
  'icon/there': '👀',
  'icon/more': '⬆️',
  'icon/but': '✋',
  'icon/dont': '🚫',
  'icon/must': '☝️',
  'icon/when': '⏰',
  'icon/soon': '⏳',
  'icon/quiet': '🤫',
  'icon/number': '🔢',
  'icon/snow': '❄️',
  'icon/wind': '💨',
  'icon/thumb': '👍',
  'icon/much': '‼️',
  'icon/less': '⬇️',
  'icon/hot': '🔥',
  'icon/heavy': '🏋️',
  'icon/loud': '🔊',
  'icon/soft': '🔈',
  'icon/high': '🪜',
  'icon/long': '📏',
  'icon/scarf': '🧣',
  'icon/sid': '🧢',
  'icon/sam': '🎀',
  'icon/hungry': '😋',
  'icon/that': '🧩',
  'icon/think': '🤔',
  'icon/animal': '🐾',
  'icon/thing': '📦',
  'icon/who': '🧑',
  'icon/what': '📦',
  'icon/where': '📍',
  'icon/why': '💭',
  'icon/put': '🥣',
  'icon/spell': '🪄',
  'icon/clock': '⏱️',
  'icon/you': '🫵',
  'icon/we': '👫',
  'icon/hands': '👐',
  'icon/slowly': '🐢',
};
const personal: Record<string, string> = {}; // art keys replaced on this device (child's own character pictures)
/** pictures a grown-up may replace on the device with their own child's cartoon */
export const PERSONAL_ART: [string, string][] = [['icon/me', '"I / me" (pointing at self)']];
export function setPersonalArt(key: string, url: string | null) {
  if (url) personal[key] = url;
  else delete personal[key];
}
export const artUrl = (key: string) => personal[key] || `${BASE}art/${key}.webp`;

/** where one to five things stand in a square: [left, bottom, size] in % */
const MANY: Record<number, [number, number, number][]> = {
  1: [[22, 0, 56]],
  2: [[0, 0, 50], [50, 0, 50]],
  3: [[0, 0, 48], [52, 0, 48], [26, 48, 48]],
  4: [[2, 0, 46], [52, 0, 46], [2, 48, 46], [52, 48, 46]],
  5: [[0, 0, 36], [32, 0, 36], [64, 0, 36], [14, 40, 36], [50, 40, 36]],
};

export const spotStyle = (s: Spot): React.CSSProperties => ({ left: `${s.x - s.s / 2}%`, bottom: `${s.b}%`, width: `${s.s}%`, zIndex: s.back ? 1 : 3, clipPath: s.clip ? `inset(-20% 0 ${s.clip}% 0)` : undefined });

const FAMILY = ['people/leo-stand', 'people/mum-stand', 'people/dad-stand', 'people/nana-stand', 'people/gpa-stand'];
/** pictures made of others: what stands beside, and a little badge */
const MADE = /^(trio|likes|like|yuck|can|cant|lost|big|small|duo|have|near|far|shadow|was|now|will|ate|saw|went|why|want|lets|ask|morn|noon|night|of|but|no|must|when|did|didnt|soon|quest):(.+)$/;
const WITH: Record<string, string> = { near: 'people/leo-point', far: 'people/leo-point', saw: 'people/leo-point', ate: 'people/leo-jump', want: 'people/leo-stand', ask: 'people/muffin-talk' };
const BADGE: Record<string, string> = { like: '😋', yuck: '🤢', can: '✅', cant: '❌', lost: '❓', saw: '👀', want: '✨', ask: '❓', lets: '💡', morn: '🌅', noon: '☀️', night: '🌙', did: '❓', didnt: '❌', soon: '⏳', quest: '❓' };
export const WEATHER: Record<string, string> = { rain: '🌧️', snow: '❄️', sun: '☀️', wind: '💨', dark: '🌙', cold: '🥶', hungry: '😋', tired: '🥱', happy: '😄' };

export function Pic({ k, className, style }: { k: string; className?: string; style?: React.CSSProperties }) {
  const [bad, setBad] = useState(false);
  useEffect(() => setBad(false), [k]);
  if (bad || (PLACEHOLDER[k] && !personal[k])) {
    return <span className={`pic ph ${className || ''}`} style={style}>{PLACEHOLDER[k] || '❔'}</span>;
  }
  // pictures made of other pictures: "trio:a|b|c" (a group), "likes:kid|food" (a thought), and badges
  const made = MADE.exec(k);
  if (made) {
    const [, kind, rest] = made;
    // Leo points at something near or far, eats it, sees it, dreams of it, or stands in a place
    const parts = WITH[kind] ? [WITH[kind], rest] : rest.split('|');
    if (kind === 'went' && parts.length < 2) parts.push('people/leo-wave');
    if (kind === 'lets') parts.push('people/gogo-cheer');
    // "when:rain|leo-do/puddle": the weather is a badge
    const badge = kind === 'when' ? WEATHER[parts.shift()!] : BADGE[kind];
    return (
      <span className={`pic made ${kind} ${className || ''}`} style={style}>
        {parts.map((x, i) => <span key={i} className={`m${i}`}><Pic k={x} /></span>)}
        {badge && <b><u>{badge}</u></b>}
      </span>
    );
  }
  // "there:3|sticker/frog|bg/kitchen": one to five things in a place
  const there = /^there:(\d)\|([^|]+)\|(.+)$/.exec(k);
  if (there) return <span className={`pic made there ${className || ''}`} style={style}><span className="m0"><Pic k={there[3]} /></span><span className="m1"><Pic k={there[1] === '1' ? there[2] : `many:${there[1]}|${there[2]}`} /></span></span>;
  // "num:4": the number with its dots; "fam:4": so many people in a house
  const num = /^(num|fam):(\d)$/.exec(k);
  if (num) return num[1] === 'num' ? <span className={`pic made num ${className || ''}`} style={style}><strong>{num[2]}</strong><em style={{ fontSize: `${Math.min(15, 80 / +num[2])}cqw` }}>{'●'.repeat(+num[2])}</em></span>
    : <span className={`pic made fam f${num[2]} ${className || ''}`} style={style}>{FAMILY.slice(0, +num[2]).map((x) => <span key={x}><Pic k={x} /></span>)}</span>;
  // "than:big|sticker/elephant|sticker/mouse": the first one is meant, so it stands on a star
  const than = /^than:(\w+)\|([^|]+)\|(.+)$/.exec(k);
  if (than) return <span className={`pic made than t-${than[1]} ${className || ''}`} style={style}><span className="m0"><Pic k={than[2]} /></span><span className="m1"><Pic k={than[3]} /></span><b><u>{than[1] === 'fast' ? '💨' : '⭐'}</u></b></span>;
  // "best:0|a|b|c": three in a row, and one of them wears the crown
  const best = /^best:(\d)\|(.+)$/.exec(k);
  if (best) return <span className={`pic made best ${className || ''}`} style={style}>{best[2].split('|').map((x, i) => { const [art, size] = x.split('*'); return <span key={i} style={{ width: `${size ?? 36}%` }}>{i === +best[1] && <i><Pic k="sticker/crown" /></i>}<Pic k={art} /></span>; })}</span>;
  // "step:1|leo-do/wash": a picture with its number
  const step = /^step:(\d)\|(.+)$/.exec(k);
  if (step) return <span className={`pic made step ${className || ''}`} style={style}><span className="m0"><Pic k={step[2]} /></span><em>{step[1]}</em></span>;
  // "many:3|sticker/duck": one to five of the same thing
  const many = /^many:(\d)\|(.+)$/.exec(k);
  if (many) {
    const spots = MANY[+many[1]];
    return (
      <span className={`pic made many ${className || ''}`} style={style}>
        {spots.map(([x, b, s], i) => <span key={i} style={{ left: `${x}%`, bottom: `${b}%`, width: `${s}%`, zIndex: 5 - Math.round(b / 20) }}><Pic k={many[2]} /></span>)}
      </span>
    );
  }
  // "pos:under|sticker/cat|home/bed": a thing on, in, under, next to or behind something
  if (k.startsWith('pos:')) {
    const [prep, thing, place] = k.slice(4).split('|');
    const { w, x, spot } = layout(prep as Prep, place);
    return (
      <span className={`pic made pos ${className || ''}`} style={style}>
        <span style={{ left: `${x}%`, bottom: 0, width: `${w}%`, zIndex: 2 }}><Pic k={place} /></span>
        <span style={spotStyle(spot)}><Pic k={thing} /></span>
      </span>
    );
  }
  // action pictures ("act/dog-run") are two frames that take turns, so the animal really moves
  if (k.startsWith('act/')) {
    return (
      <span className={`pic moving ${k.endsWith('sleep') ? 'slow' : ''} ${className || ''}`} style={style}>
        {[1, 2].map((n) => <img key={n} src={artUrl(`${k}${n}`)} alt="" draggable={false} onError={() => setBad(true)} />)}
      </span>
    );
  }
  return <img className={`pic ${className || ''}`} style={style} src={artUrl(k)} alt="" draggable={false} onError={() => setBad(true)} />;
}

/* ---------- scene ---------- */
const loop = (d: number, extra: Transition = {}): Transition => ({ duration: d, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut', ...extra });
const MOTIONS: Record<MotionName, { animate: TargetAndTransition; transition: Transition }> = {
  none: { animate: {}, transition: {} },
  bob: { animate: { y: ['0%', '-4%'] }, transition: loop(1.4) },
  bounce: { animate: { y: ['0%', '-38%'], scaleY: [0.9, 1.04] }, transition: loop(0.45, { ease: 'easeOut' }) },
  wiggle: { animate: { rotate: [-5, 5] }, transition: loop(0.6) },
  float: { animate: { y: ['3%', '-8%'], x: ['-6%', '6%'] }, transition: loop(1.8) },
  swim: { animate: { x: ['-18%', '18%'], rotate: [4, -4] }, transition: loop(2.2) },
  drive: { animate: { x: ['-22%', '22%'], y: ['0%', '-2%'] }, transition: loop(2.4) },
  pop: { animate: { scale: [1, 1.07] }, transition: loop(0.7) },
  fly: { animate: { x: ['-60%', '60%'], y: ['0%', '-12%'] }, transition: loop(2.6) },
};

export function LayerView({ l }: { l: Layer }) {
  const m = MOTIONS[l.motion || 'none'];
  return (
    <div className="layer" style={{ left: `${l.x}%`, bottom: `${100 - l.y}%`, width: `${l.size}%`, zIndex: l.z ?? 2 }}>
      <motion.div animate={m.animate} transition={{ ...m.transition, delay: l.delay || 0 }} style={{ transformOrigin: '50% 100%' }}>
        <Pic k={l.art} className={l.flip ? 'flip' : ''} />
      </motion.div>
    </div>
  );
}

export function Stage({ scene, children, small }: { scene: Scene; children?: ReactNode; small?: boolean }) {
  const painted = scene.bg.startsWith('bg/');
  return (
    <div className={`stage ${painted ? '' : 'bd-' + scene.bg} ${small ? 'small' : ''}`}>
      {painted && <Pic k={scene.bg} className="bgpic" />}
      {scene.anim ? (
        <Pic k={scene.anim} className="anim" />
      ) : (
        scene.layers.map((l, i) => <LayerView key={i} l={l} />)
      )}
      {children}
    </div>
  );
}

/* ---------- words ---------- */
export function WordCard({ w, last, end, lit, onClick, hidden, size = 'm', nopic }: { w: Word; last?: boolean; end?: string; lit?: boolean; onClick?: () => void; hidden?: boolean; size?: 's' | 'm'; nopic?: boolean }) {
  return (
    <motion.button
      className={`word r-${w.r} ${lit ? 'lit' : ''} ${size}`}
      style={{ visibility: hidden ? 'hidden' : 'visible' }}
      whileTap={{ scale: 0.92 }}
      animate={lit ? { y: -8, scale: 1.1 } : { y: 0, scale: 1 }}
      onClick={onClick ?? (() => { if (busy()) return; sfx.tap(); sayWord(w.t); })}
    >
      {!nopic && <span className="wpic">{w.pic ? <Pic k={w.pic} /> : null}</span>}
      <span className="wt">{w.t}{last ? end : ''}</span>
    </motion.button>
  );
}

/** nopic: hide pictures on the cards, so listening games are not solved by matching pictures */
export function Words({ s, lit = -1, size, nopic }: { s: Sentence; lit?: number; size?: 's' | 'm'; nopic?: boolean }) {
  return (
    <div className="words">
      {s.words.map((w, i) => (
        <WordCard key={i} w={w} last={i === s.words.length - 1} end={s.end} lit={i === lit} size={size} nopic={nopic} />
      ))}
    </div>
  );
}

/** say a sentence with its word cards lighting up */
export function useReader() {
  const [lit, setLit] = useState(-1);
  const read = (s: Sentence, rate?: number) => say(s.words.map((w) => w.t).join(' ') + s.end, { words: s.words.map((w) => w.t), onWord: setLit, rate });
  return { lit, read };
}

/* ---------- Owl ---------- */
export type Mood = 'talk' | 'happy' | 'think' | 'wow';
export function Owl({ mood = 'talk', talking, onClick }: { mood?: Mood; talking?: boolean; onClick?: () => void }) {
  return (
    <motion.button className="owl" onClick={onClick} animate={talking ? { rotate: [-4, 4], y: [0, -3] } : { rotate: 0, y: 0 }} transition={talking ? loop(0.35) : { duration: 0.2 }} aria-label="Hoot the owl">
      <Pic k={`owl/${mood}`} />
    </motion.button>
  );
}

export function OwlSays({ text, sub, mood, talking, wizard, onOwl, onHelp }: { text: string; /** a small line for the grown-up */ sub?: string; mood?: Mood; talking?: boolean; /** magic words: Hoot wears his hat */ wizard?: boolean; onOwl?: () => void; onHelp?: () => void }) {
  return (
    <div className="owlsays">
      {wizard && <motion.i className="hat9" initial={{ y: -40, rotate: -40, opacity: 0 }} animate={{ y: 0, rotate: -8, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }}>🎩</motion.i>}
      <Owl mood={mood} talking={talking} onClick={onOwl} />
      <motion.div className="bubble" key={text} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <span>{text}{sub && <small>{sub}</small>}</span>
        {onHelp && <button className="what9" aria-label="What is this?" onClick={onHelp}>?</button>}
      </motion.div>
    </div>
  );
}

/* ---------- buttons, confetti ---------- */
export function Big({ children, onClick, kind = 'go', disabled }: { children: ReactNode; onClick: () => void; kind?: 'go' | 'soft' | 'yes' | 'no'; disabled?: boolean }) {
  // he does nothing: the button to go on shows itself
  const now = useIdle() > 0 && kind !== 'soft' && !disabled;
  return (
    <motion.button className={`big ${kind} ${now ? 'now9' : ''}`} whileTap={{ scale: 0.94, y: 3 }} onClick={onClick} disabled={disabled}>
      {children}
    </motion.button>
  );
}

export function Confetti({ n = 28 }: { n?: number }) {
  const bits = Array.from({ length: n }, (_, i) => i);
  const colours = ['#ffd23f', '#ff5a3c', '#2fb36d', '#2f8fd8', '#e8478b', '#8a5cf6'];
  return (
    <div className="confetti" aria-hidden>
      {bits.map((i) => (
        <motion.i
          key={i}
          style={{ left: `${(i * 37) % 100}%`, background: colours[i % colours.length] }}
          initial={{ y: '-10vh', rotate: 0, opacity: 1 }}
          animate={{ y: '110vh', rotate: 540 + i * 20, opacity: [1, 1, 0.6] }}
          transition={{ duration: 1.8 + (i % 5) * 0.25, delay: (i % 7) * 0.06, ease: 'easeIn' }}
        />
      ))}
    </div>
  );
}

export const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
export function shuffle<T>(a: T[]): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
export { wait } from '../engine/hold';
