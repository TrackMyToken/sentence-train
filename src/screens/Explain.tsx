import { motion } from 'motion/react';
import type { Help } from '../content/help';

/** "What is this?" for the grown-up: everything waits, and the green button goes on. */
export function Explain({ help, onGo, go = 'Go on' }: { help: Help; onGo: () => void; go?: string }) {
  return (
    <motion.div className="explain9" role="dialog" aria-label={help.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.18 }}>
      <motion.section initial={{ y: 40 }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 24 }}>
        <span>{help.icon}</span>
        <h2>{help.title}</h2>
        {help.text.map((t) => <p key={t}>{t}</p>)}
      </motion.section>
      <button className="big yes" autoFocus onClick={onGo}>{go}</button>
    </motion.div>
  );
}
