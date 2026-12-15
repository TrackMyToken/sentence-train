import type { ReactNode } from 'react';

/* Eyes and mouths for the face maker, drawn in the same thick brown line as the pictures. */
const INK = '#4a2410';
const line = { stroke: INK, strokeWidth: 7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };

const ball = (x: number, r = 15) => (
  <g key={x}>
    <ellipse cx={x} cy={52} rx={r} ry={r * 1.2} fill="#3a1c0c" />
    <circle cx={x + r * 0.3} cy={52 - r * 0.45} r={r * 0.33} fill="#fff" />
  </g>
);

const EYES: Record<string, ReactNode> = {
  happy: <><path d="M32 58q18-30 36 0M132 58q18-30 36 0" {...line} /><path d="M34 20q15-10 30-2M136 18q15-8 30 2" {...line} strokeWidth={5} /></>,
  sad: <>{ball(50)}{ball(150)}<path d="M28 28q16-2 34-18M138 10q18 16 34 18" {...line} strokeWidth={6} /><path d="M168 66q13 18 0 24q-13-6 0-24z" fill="#5cb8f5" stroke="#2b7fc0" strokeWidth={3} /></>,
  angry: <>{ball(50)}{ball(150)}<path d="M24 10l48 22M176 10l-48 22" {...line} strokeWidth={10} /></>,
  sleepy: <><path d="M30 50q20 20 40 0M130 50q20 20 40 0" {...line} /><path d="M36 60l-5 9M50 64v10M64 60l5 9M136 60l-5 9M150 64v10M164 60l5 9" {...line} strokeWidth={4} /></>,
  surprised: <>{[50, 150].map((x) => <g key={x}><circle cx={x} cy={54} r={27} fill="#fff" stroke={INK} strokeWidth={6} /><circle cx={x} cy={54} r={11} fill="#3a1c0c" /><circle cx={x + 4} cy={49} r={4} fill="#fff" /></g>)}<path d="M30 14q20-14 40 0M130 14q20-14 40 0" {...line} strokeWidth={6} /></>,
};

const MOUTHS: Record<string, ReactNode> = {
  happy: <><path d="M22 18q38 12 76 0q-4 46-38 46t-38-46z" fill="#8c2f24" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d="M42 54q18-14 36 0q-8 10-18 10t-18-10z" fill="#f58a8a" /></>,
  sad: <path d="M28 54q32-36 64 0" {...line} strokeWidth={8} />,
  angry: <><rect x={22} y={20} width={76} height={32} rx={12} fill="#fff" stroke={INK} strokeWidth={6} /><path d="M41 22v28M60 22v28M79 22v28M24 36h72" {...line} strokeWidth={4} /></>,
  sleepy: <><ellipse cx={60} cy={38} rx={29} ry={28} fill="#8c2f24" stroke={INK} strokeWidth={6} /><path d="M44 52q16-14 32 0q-6 10-16 10t-16-10z" fill="#f58a8a" /></>,
  surprised: <ellipse cx={60} cy={36} rx={14} ry={19} fill="#8c2f24" stroke={INK} strokeWidth={6} />,
};

export const Eyes = ({ f }: { f: string }) => <svg className="eyes" viewBox="0 0 200 100">{EYES[f]}</svg>;
export const Mouth = ({ f }: { f: string }) => <svg className="mouth" viewBox="0 0 120 72">{MOUTHS[f]}</svg>;
