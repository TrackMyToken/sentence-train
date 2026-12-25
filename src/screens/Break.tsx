import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { Pic } from '../ui/kit';

export const PauseIcon = () => <svg viewBox="0 0 24 24" aria-hidden><rect x="5.6" y="4.4" width="4.6" height="15.2" rx="1.7" /><rect x="13.8" y="4.4" width="4.6" height="15.2" rx="1.7" /></svg>;
export const StartIcon = () => <svg viewBox="0 0 24 24" aria-hidden><rect x="4.6" y="5" width="3.2" height="14" rx="1.4" /><path d="M19.4 6.2v11.6a1.2 1.2 0 0 1-1.86 1l-8.7-5.8a1.2 1.2 0 0 1 0-2l8.7-5.8a1.2 1.2 0 0 1 1.86 1Z" /></svg>;
const PlayIcon = () => <svg viewBox="0 0 24 24" aria-hidden><path d="M7 4.9v14.2a1.5 1.5 0 0 0 2.3 1.26l11-7.1a1.5 1.5 0 0 0 0-2.52l-11-7.1A1.5 1.5 0 0 0 7 4.9Z" /></svg>;

/** Everything stands still and Leo has a nap. The big green button (or Leo himself) goes on; the small ones are for grown-ups. */
export function Break({ onGo, tools, what }: { onGo: () => void; tools: { icon: ReactNode; label: string; onClick: () => void }[]; /** the part that is waiting: a tap explains it */ what?: { title: string; onClick: () => void } }) {
  return (
    <motion.div className="break9" role="dialog" aria-label="Break" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.18 }}>
      {what && <button className="why9" onClick={what.onClick}><i>?</i>{what.title}</button>}
      <button className="nap9" aria-label="Wake up Leo" onClick={onGo}>
        <motion.span animate={{ scale: [1, 1.035] }} transition={{ duration: 1.7, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}><Pic k="leo-do/sleep" /></motion.span>
        {[0, 1, 2].map((i) => <motion.i key={i} style={{ fontSize: 20 + i * 9, left: `${54 + i * 11}%` }} initial={{ opacity: 0, y: 14 }} animate={{ opacity: [0, 1, 0], y: [14, -26 - i * 12] }} transition={{ duration: 3.4, delay: i * 0.7, repeat: Infinity }}>z</motion.i>)}
      </button>
      <button className="go9" aria-label="Go on" autoFocus onClick={onGo}><PlayIcon /></button>
      <b>Go on</b>
      <div className="tools9">{tools.map((t) => <button key={t.label} onClick={t.onClick}><i>{t.icon}</i>{t.label}</button>)}</div>
    </motion.div>
  );
}
