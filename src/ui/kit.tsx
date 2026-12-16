import { motion, type TargetAndTransition, type Transition } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';
import { say, sfx } from '../engine/audio';
import { layout, type Prep, type Spot } from '../content/places';
import type { Layer, MotionName, Scene, Sentence, Word } from '../content/types';

const BASE = import.meta.env.BASE_URL;

/* ---------- pictures ---------- */
/** Until a picture is drawn in ChatGPT, a placeholder emoji keeps development moving. */
const PLACEHOLDER: Record<string, string> = {
  'icon/star': '⭐',
  'icon/this': '👉',
};
const personal: Record<string, string> = {}; // art keys replaced on this device (child's own character pictures)
/** pictures a grown-up may replace on the device with their own child's cartoon */
export const PERSONAL_ART: [string, string][] = [['icon/me', '"I / me" (pointing at self)']];
export function setPersonalArt(key: string, url: string | null) {
  if (url) personal[key] = url;
  else delete personal[key];
}
export const artUrl = (key: string) => personal[key] || `${BASE}art/${key}.webp`;

export const spotStyle = (s: Spot): React.CSSProperties => ({ left: `${s.x - s.s / 2}%`, bottom: `${s.b}%`, width: `${s.s}%`, zIndex: s.back ? 1 : 3, clipPath: s.clip ? `inset(-20% 0 ${s.clip}% 0)` : undefined });

export function Pic({ k, className, style }: { k: string; className?: string; style?: React.CSSProperties }) {
  const [bad, setBad] = useState(false);
  useEffect(() => setBad(false), [k]);
  if (bad || (PLACEHOLDER[k] && !personal[k])) {
    return <span className={`pic ph ${className || ''}`} style={style}>{PLACEHOLDER[k] || '❔'}</span>;
  }
  // pictures made of other pictures: "trio:a|b|c" (a group), "likes:kid|food" (a thought), and badges
  const made = /^(trio|likes|like|yuck|can|cant|lost):(.+)$/.exec(k);
  if (made) {
    const [, kind, rest] = made;
    const badge = { like: '😋', yuck: '🤢', can: '✅', cant: '❌', lost: '❓' }[kind];
    return (
      <span className={`pic made ${kind} ${className || ''}`} style={style}>
        {rest.split('|').map((x, i) => <span key={i} className={`m${i}`}><Pic k={x} /></span>)}
        {badge && <b>{badge}</b>}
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
      onClick={onClick ?? (() => { sfx.tap(); say(w.t); })}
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

export function OwlSays({ text, mood, talking, onOwl }: { text: string; mood?: Mood; talking?: boolean; onOwl?: () => void }) {
  return (
    <div className="owlsays">
      <Owl mood={mood} talking={talking} onClick={onOwl} />
      <motion.div className="bubble" key={text} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        {text}
      </motion.div>
    </div>
  );
}

/* ---------- buttons, confetti ---------- */
export function Big({ children, onClick, kind = 'go', disabled }: { children: ReactNode; onClick: () => void; kind?: 'go' | 'soft' | 'yes' | 'no'; disabled?: boolean }) {
  return (
    <motion.button className={`big ${kind}`} whileTap={{ scale: 0.94, y: 3 }} onClick={onClick} disabled={disabled}>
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
export const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
