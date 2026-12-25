import { useRef, useState } from 'react';
import { setMuted, setNameClip } from '../engine/audio';
import { closeMic, openMic } from '../engine/mic';
import { saveBlob, update, useProgress } from '../engine/store';
import { PERSONAL_ART, setPersonalArt, Pic } from '../ui/kit';
import { DAYS } from '../content/course';
import { helpOf, type HelpKey } from '../content/help';
import { MAGIC } from '../content/magic';
import { WAY } from './Hello';

const ROLES: [string, string][] = [['who', 'who'], ['doing', 'is / doing'], ['thing', 'thing'], ['desc', 'describing'], ['where', 'where'], ['small', 'small words'], ['ask', 'question']];

/** in the order of a lesson */
const WHAT: HelpKey[] = ['hello', 'recap', 'recall', 'remember', 'friend', 'story', 'echo', 'chant', 'move', 'game', 'magic', 'talk', 'chat'];
const SIGNS: [string, string, string][] = [
  ['👂', 'Red ear:', 'now your child talks. The phone listens by itself.'],
  ['✅', 'Said it!', 'goes on, if the phone did not hear a soft voice.'],
  ['💡', 'Leo helps:', 'tap Leo’s face, and he says an answer. If somebody is still talking, he waits for a moment.'],
  ['⏸️', 'Pause:', 'everything stops, and goes on from the same place.'],
  ['🔥', 'Days in a row:', 'how many days your child played one after the other.'],
  ['⭐', 'Stars on the map:', 'three stars mean almost no mistakes. Your child can play every day again.'],
];

export function Grownups({ onBack }: { onBack: () => void }) {
  const p = useProgress();
  const [rec, setRec] = useState<'idle' | 'on' | 'saved' | 'no'>('idle');
  const mr = useRef<MediaRecorder | null>(null);

  const record = async () => {
    if (rec === 'on') { mr.current?.stop(); return; }
    const stream = await openMic();
    if (!stream) { setRec('no'); return; }
    try {
      const r = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = async () => {
        closeMic(stream);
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
      closeMic(stream);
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
        <h2>What is what?</h2>
        <p>Tap a line to read about it. In a lesson, the <b className="what9">?</b> beside the title explains the same.</p>
        {WHAT.map((k) => { const h = helpOf(k); return <details key={k}><summary><i>{h.icon}</i>{h.title}</summary>{h.text.map((t) => <p key={t}>{t}</p>)}</details>; })}
        <div className="signs9">
          {SIGNS.map(([icon, name, text]) => <p key={name}><i>{icon}</i><span><b>{name}</b> {text}</span></p>)}
        </div>

        <h2>How it works</h2>
        <p>One day = one short lesson of about 10 to 15 minutes. It always has the same parts. The first page of the lesson shows them in pictures, and the bar at the top shows where you are:</p>
        <p>{WAY.map((w) => <span key={w.id} className="part9"><i>{w.icon}</i><b>{w.name}</b></span>)}</p>
        <p>Everything in a lesson belongs together: the story, the games and the magic words happen in the same place, with the same friend and the same sentences.</p>
        <p><b>The big ear</b> 👂 means: now your child talks. The phone listens by itself and plays your child's own voice back, so nobody has to tap. If a very soft voice is not heard, tap <b>Said it!</b></p>
        <p>Sit with them when they talk. Count a full sentence as right even with small mistakes. If they say one word ("dog!"), say the full sentence back happily and let them copy it.</p>
        <p>One new day each day. If a day felt hard, play it again tomorrow instead of moving on. After Day 60 the first page brings back the lesson that your child played the longest ago. Every lesson starts with things from earlier days that your child has to remember, because that is what makes them stay.</p>
        <p><b>Break?</b> Tap the pause button at the top right, at any time. The voice, the music, the microphone and the pictures stop, and the green button goes on from the same place. If you leave the app, it takes a break by itself.</p>
        <p><b>No time to finish?</b> Just stop. The lesson keeps your place: the next time, <b>Go on</b> continues with the same game.</p>
        <p>The screen stays on during a lesson. If the phone still goes dark, choose a longer <b>Auto-Lock</b> (iPhone Settings, Display &amp; Brightness).</p>

        <h2>Magic words 🪄</h2>
        <p>Magic words are one short sentence that your child can use the same day: "Help me, please!", "My turn!", "What is this?" Every lesson has its own. Your child says them, and something happens in the picture: the box opens, the train starts, the friend helps. Children begin to talk with ready-made sentences like these, long before they can build their own.</p>
        <p>At the end of the lesson you find one small idea for home. It is the most important minute of the day: when the words work with you too, your child will use them. They come back by themselves at the start of later lessons, and on the first page your child can play them again.</p>
        {MAGIC.filter((m) => p.magic[m.id]).map((m) => <p key={m.id}><b>{m.say}</b> When {m.when}. {m.home}</p>)}

        <h2>What to expect</h2>
        <p><b>The first weeks:</b> a lot of listening, single words and magic words. A quiet child is learning too. Some children listen for weeks before they talk.</p>
        <p><b>After a few months</b> with the lessons and a little English at home every day: short sentences of their own, questions, small talks. Speaking like a child who grew up with English takes years, and people to talk to. This app is the start.</p>
        <p><b>Mistakes are steps forward.</b> "He like apples" and "I goed" are normal for a long time, for English children too. Do not correct. Say it back the right way and smile: "Yes, he likes apples!"</p>
        <p><b>The order</b> goes from things your child sees to who is doing what, where things are, what is mine and yours, then to yesterday and tomorrow, and at the end to comparing and explaining. The big English courses for children go the same way.</p>

        <h2>How your child starts to talk freely</h2>
        <p><b>Days 1 to 20</b> give your child the sentences. <b>From Day 21</b> a friend talks with your child at the end of every lesson. The friend asks three questions. Three pictures show what your child can say: tap one, Leo says it, your child says it too, and the friend answers back.</p>
        <p><b>From Day 41</b> your child leads the talk: has wishes and ideas, knocks and asks, talks on the phone, finds out who is the biggest. <b>From Day 51</b> your child explains: what is wrong, what comes first, what is going to happen, and why. On <b>Day 60</b> your child has a big show with the friends, and asks them the questions.</p>
        <p>There is no wrong answer here. At first your child says it after Leo. Later your child changes it: "I like dogs" becomes "I like cars". That is the moment when children start to talk by themselves, so smile, and wait a little.</p>
        <p><b>Every day has a moving game.</b> Put the phone on a table, stand back and do it together: walk like a duck, freeze, run and bring something red. Children keep a word much longer when their whole body has done it. No space, or in the car? Tap <b>Not now</b>. With the <b>Magic mirror</b> your child sees themselves in the front camera. The picture stays inside this phone and is never recorded.</p>
        <p>From Day 22 a friend from an earlier day also drops in with a question, so old topics keep coming back. On the first page you find <b>Talk with a friend</b>: two minutes in the car or before bed is perfect.</p>
        <p>The biggest help is you. Ask the same questions yourself during the day, wait a little longer than feels natural, and say the answer back in a full sentence. After Day 60, ten minutes of real talk in English every day matters more than any app.</p>
        <p>When a lesson starts, the phone may ask if it can use the microphone: tap <b>Allow</b>. Recordings are played back once and then forgotten. They are never saved and never sent anywhere. If you say no, the lessons still work: your child just says the answer out loud.</p>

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
        <button className="btn danger" onClick={() => { if (confirmReset()) update((x) => ({ ...x, done: {}, stickers: [], streak: 0, lastDay: '', seen: {}, magic: {}, half: {}, told: {} })); }}>Clear all progress</button>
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
