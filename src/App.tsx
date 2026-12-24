import { useEffect, useState } from 'react';
import { setMuted, setNameClip, unlockAudio } from './engine/audio';
import { getProgress, loadBlob } from './engine/store';
import { DAYS, dayById } from './content/course';
import { PERSONAL_ART, setPersonalArt } from './ui/kit';
import { Grownups } from './screens/Grownups';
import { Home, Stickers } from './screens/Home';
import { SessionScreen } from './screens/SessionScreen';

type View = { v: 'home' } | { v: 'day'; id: string; t: number; visit?: boolean; fresh?: boolean } | { v: 'magic'; id: string; t: number } | { v: 'stickers' } | { v: 'grown' };

export default function App() {
  // while developing, ?day=d02&only=mystery opens one game straight away, ?spell=help:ab the magic words
  const test = import.meta.env.DEV ? new URLSearchParams(location.search) : null;
  const [view, setView] = useState<View>(() => (test?.get('day') ? { v: 'day', id: test.get('day')!, t: 0 } : test?.get('spell') ? { v: 'magic', id: test.get('spell')!, t: 0 } : { v: 'home' }));

  useEffect(() => {
    setMuted(getProgress().muted);
    loadBlob('name').then((b) => b && setNameClip(URL.createObjectURL(b)));
    PERSONAL_ART.forEach(([k]) => loadBlob(`art:${k}`).then((b) => b && setPersonalArt(k, URL.createObjectURL(b))));
    // iPhone: sound may only start when a finger is lifted; before the button itself gets the tap
    const taps = ['touchend', 'click', 'keydown'];
    const unlock = () => unlockAudio();
    taps.forEach((t) => window.addEventListener(t, unlock, true));
    return () => taps.forEach((t) => window.removeEventListener(t, unlock, true));
  }, []);

  const restart = () => setView((v) => (v.v === 'day' ? { ...v, t: Date.now(), fresh: true } : v));
  if (view.v === 'day') {
    const day = dayById(view.id);
    if (day) return <SessionScreen key={`${view.id}-${view.t}`} day={day} visit={view.visit} fresh={view.fresh} only={test?.get('only') ?? undefined} onExit={() => setView({ v: 'home' })} onRestart={restart} />;
  }
  if (view.v === 'magic') return <SessionScreen key={`${view.id}-${view.t}`} day={DAYS[0]} spell={view.id} onExit={() => setView({ v: 'home' })} />;
  if (view.v === 'stickers') return <Stickers onBack={() => setView({ v: 'home' })} />;
  if (view.v === 'grown') return <Grownups onBack={() => setView({ v: 'home' })} />;
  return <Home onPlay={(id, fresh) => setView({ v: 'day', id, t: Date.now(), fresh })} onVisit={(id) => setView({ v: 'day', id, t: Date.now(), visit: true })} onMagic={(id) => setView({ v: 'magic', id, t: Date.now() })} onStickers={() => setView({ v: 'stickers' })} onGrownups={() => setView({ v: 'grown' })} />;
}
