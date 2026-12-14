import { useRef, useState } from 'react';
import { setMuted, setNameClip } from '../engine/audio';
import { saveBlob, update, useProgress } from '../engine/store';
import { PERSONAL_ART, setPersonalArt, Pic } from '../ui/kit';
import { DAYS } from '../content/course';

const ROLES: [string, string][] = [['who', 'who'], ['doing', 'is / doing'], ['thing', 'thing'], ['desc', 'describing'], ['where', 'where'], ['small', 'small words'], ['ask', 'question']];

export function Grownups({ onBack }: { onBack: () => void }) {
  const p = useProgress();
  const [rec, setRec] = useState<'idle' | 'on' | 'saved' | 'no'>('idle');
  const mr = useRef<MediaRecorder | null>(null);

  const record = async () => {
    if (rec === 'on') { mr.current?.stop(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: r.mimeType });
        await saveBlob('name', blob);
        setNameClip(URL.createObjectURL(blob));
        setRec('saved');
      };
      mr.current = r;
      r.start();
      setRec('on');
      setTimeout(() => r.state === 'recording' && r.stop(), 2500);
    } catch {
      setRec('no');
    }
  };

  return (
    <div className="screen grown">
      <header className="bar">
        <button className="round" onClick={onBack} aria-label="Back">←</button>
        <h1>For grown-ups</h1>
      </header>
      <div className="sheet">
        <h2>How it works</h2>
        <p>One day = one short lesson of about 10 minutes. The app leads: a recap of earlier days, an animated story, saying it after Hoot, a clap-along chant, three kinds of games, and finally <b>Your turn</b>, where your child says sentences about pictures and you tap the tick.</p>
        <p>Sit with them for <b>Your turn</b>. Count a full sentence as right even with small mistakes. If they say one word ("dog!"), say the full sentence back happily and let them copy it.</p>
        <p>One new day each day. If a day felt hard, play it again tomorrow instead of moving on. The recap at the start of every day keeps old sentences fresh.</p>

        <h2>Word colours</h2>
        <div className="legend">{ROLES.map(([r, t]) => <span key={r} className={`r-${r}`}>{t}</span>)}</div>
        <p>The colours never change, so children start to see that sentences have parts that go in order.</p>

        <h2>Your child</h2>
        <label>Name (shown on screen, stays on this phone)
          <input value={p.name} maxLength={20} onChange={(e) => update((x) => ({ ...x, name: e.target.value }))} />
        </label>
        <p>Record yourself saying their name, and Hoot will use it when praising them.</p>
        <button className="btn" onClick={record}>{rec === 'on' ? '⏹ Stop' : '🎙️ Record the name'}</button>
        <span className="note">{rec === 'saved' ? ' Saved on this phone.' : rec === 'no' ? ' The microphone is not available here.' : ''}</span>

        <h2>Your child in the pictures</h2>
        <p>Make a cartoon of your child in ChatGPT (same picture-book style, plain white background) and add it here. It replaces the cartoon kid in the lessons. It is stored only on this phone and never uploaded.</p>
        <div className="personal">
          {PERSONAL_ART.map(([key, label]) => (
            <label key={key} className="pa">
              <span className="pathumb"><Pic k={key} /></span>
              <span>{label}</span>
              <input type="file" accept="image/*" onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                await saveBlob(`art:${key}`, f);
                setPersonalArt(key, URL.createObjectURL(f));
                update((x) => ({ ...x }));
              }} />
            </label>
          ))}
        </div>

        <h2>Sound</h2>
        <label className="row"><input type="checkbox" checked={!p.muted} onChange={(e) => { setMuted(!e.target.checked); update((x) => ({ ...x, muted: !e.target.checked })); }} /> Hoot's voice and sounds</label>

        <h2>Practise at home</h2>
        {DAYS.map((d) => <p key={d.id}><b>Day {d.n}, {d.title}:</b> {d.tip}</p>)}

        <h2>Reset</h2>
        <button className="btn danger" onClick={() => { if (confirmReset()) update((x) => ({ ...x, done: {}, stickers: [], streak: 0, lastDay: '', seen: {} })); }}>Clear all progress</button>
      </div>
    </div>
  );
}

let armed = 0;
function confirmReset() {
  // two taps within 3 seconds, no browser dialog
  const now = Date.now();
  if (now - armed < 3000) { armed = 0; return true; }
  armed = now;
  return false;
}
