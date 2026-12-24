import { motion } from 'motion/react';
import { getProgress } from '../engine/store';
import { Pic } from '../ui/kit';

/** a certificate with his own name, for the fridge */
export function Certificate({ days }: { days: number }) {
  return (
    <motion.div className="paper9" initial={{ scale: 0, rotate: -8 }} animate={{ scale: 1, rotate: 0 }}>
      <small>★ Certificate ★</small><h3>{getProgress().name || 'Superstar'}</h3><p>can speak English!</p><div><Pic k="owl/happy" /><span>{days} days<br />{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span><Pic k="people/leo-jump" /></div>
    </motion.div>
  );
}
