import { S } from '../build';
import type { SceneStory } from '../types';

// Day 1 situation story: Leo walks in the park with Mum and says what he sees.
const sees = (n: string) => S(`I:who@icon/me see:doing@icon/eyes a:small ${n}:thing@${n}`, '!');
const W = (n: number) => `people/leo-walk${n}`;
const LEO_WALK: [string, string] = [W(1), W(2)];

export const parkStory: SceneStory = {
  title: 'Leo goes to the park',
  bg: 'bg/park',
  actors: [
    { id: 'leo', art: W(1), x: -12, y: 95, size: 24, z: 5 },
    { id: 'mum', art: 'people/mum-stand', x: -28, y: 95, size: 31, z: 4 },
    { id: 'duck', art: 'sticker/duck', x: 80, y: 80, size: 15, hidden: true },
    { id: 'dog', art: 'sticker/dog', x: 112, y: 96, size: 18, hidden: true },
    { id: 'ball', art: 'sticker/ball', x: 58, y: 96, size: 11, hidden: true },
    { id: 'bird', art: 'sticker/bird', x: 84, y: 40, size: 14, hidden: true },
  ],
  beats: [
    { do: 'say', who: 'hoot', voice: 'hoot', text: 'Leo and Mum go to the park.' },
    { do: 'move', who: 'mum', to: 15, walk: ['people/mum-stand', 'people/mum-talk'], end: 'people/mum-stand', together: true },
    { do: 'move', who: 'leo', to: 38, walk: LEO_WALK, end: 'people/leo-stand' },
    { do: 'show', who: 'duck', from: 'pop', motion: 'wiggle' },
    { do: 'pose', who: 'mum', art: 'people/mum-talk' },
    { do: 'say', who: 'mum', voice: 'mum', text: 'Leo, what do you see?' },
    { do: 'pose', who: 'leo', art: 'people/leo-point' },
    { do: 'say', who: 'leo', voice: 'kid', s: sees('duck') },
    { do: 'say', who: 'duck', voice: 'hoot', text: 'Quack, quack!' },
    { do: 'pose', who: 'mum', art: 'people/mum-stand' },
    { do: 'say', who: 'mum', voice: 'mum', text: 'Yes! A duck!' },
    { do: 'pose', who: 'leo', art: 'people/leo-stand' },
    { do: 'show', who: 'dog', from: 'right' },
    { do: 'move', who: 'dog', to: 64, secs: 1.2 },
    { do: 'pose', who: 'leo', art: 'people/leo-point' },
    { do: 'say', who: 'leo', voice: 'kid', s: sees('dog') },
    { do: 'say', who: 'dog', voice: 'hoot', text: 'Woof, woof!' },
    { do: 'show', who: 'ball', from: 'top', motion: 'bounce' },
    { do: 'pose', who: 'leo', art: 'people/leo-jump' },
    { do: 'say', who: 'leo', voice: 'kid', s: sees('ball') },
    { do: 'pose', who: 'leo', art: 'people/leo-stand' },
    { do: 'show', who: 'bird', from: 'top', motion: 'float' },
    { do: 'pose', who: 'mum', art: 'people/mum-talk' },
    { do: 'say', who: 'mum', voice: 'mum', text: 'Look up, Leo! What do you see?' },
    { do: 'pose', who: 'leo', art: 'people/leo-point' },
    { do: 'say', who: 'leo', voice: 'kid', s: sees('bird') },
    { do: 'pose', who: 'leo', art: 'people/leo-wave' },
    { do: 'ask', voice: 'mum', look: 'mum', text: 'Now you! What do you see?', s: sees('tree') },
    { do: 'pose', who: 'leo', art: 'people/leo-jump' },
    { do: 'say', who: 'hoot', voice: 'hoot', text: 'Well done! You said it like Leo!' },
  ],
};
