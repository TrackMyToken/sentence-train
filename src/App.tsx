import { useEffect, useState } from 'react';
import { setMuted, setNameClip, unlockAudio } from './engine/audio';
import { getProgress, loadBlob } from './engine/store';
import { dayById } from './content/course';
import { PERSONAL_ART, setPersonalArt } from './ui/kit';
import { Grownups } from './screens/Grownups';
import { Home, Stickers } from './screens/Home';
import { SessionScreen } from './screens/SessionScreen';

type View = { v: 'home' } | { v: 'day'; id: string; t: number } | { v: 'stickers' } | { v: 'grown' };

export default function App() {
  // while developing, ?day=d02&only=mystery opens one game straight away
  const test = import.meta.env.DEV ? new URLSearchParams(location.search) : null;
  const [view, setView] = useState<View>(() => (test?.get('day') ? { v: 'day', id: test.get('day')!, t: 0 } : { v: 'home' }));

  useEffect(() => {
    setMuted(getProgress().muted);
    loadBlob('name').then((b) => b && setNameClip(URL.createObjectURL(b)));
    PERSONAL_ART.forEach(([k]) => loadBlob(`art:${k}`).then((b) => b && setPersonalArt(k, URL.createObjectURL(b))));
    // iPhone: sound may only start after a tap
    const unlock = () => unlockAudio();
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  if (view.v === 'day') {
    const day = dayById(view.id);
    if (day) return <SessionScreen key={`${view.id}-${view.t}`} day={day} only={test?.get('only') ?? undefined} onExit={() => setView({ v: 'home' })} />;
  }
  if (view.v === 'stickers') return <Stickers onBack={() => setView({ v: 'home' })} />;
  if (view.v === 'grown') return <Grownups onBack={() => setView({ v: 'home' })} />;
  return <Home onPlay={(id) => setView({ v: 'day', id, t: Date.now() })} onStickers={() => setView({ v: 'stickers' })} onGrownups={() => setView({ v: 'grown' })} />;
}
