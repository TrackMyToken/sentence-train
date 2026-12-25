/*
 * What is this? One short line under the title of every part, and a page behind the "?", for the grown-up beside the child.
 * Hoot tells the child the same with his voice; these texts are only written.
 */
export interface Help {
  icon: string;
  title: string;
  /** the line under the title, while it plays */
  sub?: string;
  text: string[];
}

const EAR = 'The red ear 👂 means: now your child talks. The phone listens by itself.';
const HEARS = 'The phone does not check the words. It only hears that your child is talking.';

const PICS = 'Three pictures show what your child can say. Tap one: Leo says it, and then your child says it. That is a good answer! And if your child only taps and stays quiet, the picture is the answer.';
const OWN = 'Your child can also say something else. Every answer is right, and one word is okay, too: “Dogs!”';

export const HELP = {
  hello: { icon: '🗺️', title: 'What comes today', sub: 'Every lesson has the same parts', text: ['🔁 Remember: a picture, magic words and one question from earlier days.', '📖 The new story: a little film with the new sentences. Your child only watches.', '🎲 Games: your child plays, moves, and says the new sentences.', '🪄 Magic words: one short sentence for every day, like “Help me, please!”.', '💬 Talk: your child talks alone. From Day 21 on, a friend asks three questions.', 'The same signs stand in the bar at the top. No time for all of it? Tap ⏸ and stop. Next time it goes on at the same place.'] },
  intro: { icon: '🧩', title: 'The sentence of today', sub: 'Tap a picture to hear it again', text: ['This is what your child learns to say today: the sentence and its picture. Every few days there are more of them, from the last lessons.', 'Tap a picture or a word to hear it again. Then tap “Let’s start!”.'] },
  recap: { icon: '🔁', title: 'Find the picture', sub: 'A sentence from an earlier day', text: ['Hoot says a sentence from an earlier day. Your child taps the right picture.', 'Old sentences come back every day. That is how they stay.'] },
  recall: { icon: '🪄', title: 'Do you remember the magic words?', sub: 'From an earlier day', text: ['Your child learned these magic words on an earlier day. The little story shows when people say them.', 'Hoot asks “What do you say?”. Then the red ear 👂 comes, and your child says the words.', 'Your child is quiet? Leo says the words, and your child tries again. You can also tap the purple card to hear them.'] },
  friend: { icon: '💬', title: 'A friend is here', sub: 'One question. Tap a picture, or just talk', text: ['A friend from an earlier day comes back and asks one question.', PICS, `${EAR} Then your child hears their own voice, and the friend answers.`, OWN, HEARS] },
  late: { icon: '🪄', title: 'Magic words', sub: 'From an earlier day, but new for your child', text: ['Your child played that day before it had magic words. So these words come now: one in every second lesson, until your child has met them all.', 'A little scene shows when people say them. Leo says them first. Then the red ear 👂 comes, and your child says them.', 'You do not want to wait? On the start page, all of them are under “My magic words”.'] },
  remember: { icon: '🔁', title: 'Do you remember this?', sub: 'A sentence from yesterday', text: ['Somebody asks about a picture from yesterday. Your child answers with a whole sentence: “It is a ball.”', `${EAR} If your child is quiet, the sentence comes, and your child tries again.`, '“Help” says the sentence. “Said it!” goes on, if the phone did not hear a soft voice.'] },
  story: { icon: '📖', title: 'The story of today', sub: 'Just watch and listen', text: ['Your child only watches and listens. There is nothing to do yet.', 'All new sentences of today are in this story. You can watch it again at the end.'] },
  echo: { icon: '👂', title: 'Say it with Leo', sub: 'First Leo, then your child', text: ['Leo says a sentence. Then your child says it, too.', `${EAR} Afterwards your child hears their own voice, and Leo says it once more.`] },
  chant: { icon: '👏', title: 'Clap and chant', sub: 'Clap along, and say it, too', text: ['Clap along and say the sentences together. The second time it is faster.', 'With a rhythm, sentences come out of the mouth more easily.'] },
  magic: { icon: '🪄', title: 'Magic words', sub: 'A short sentence for every day', text: ['Magic words are a short sentence that your child can use at home the same day, like “Help me, please!”. Every lesson has its own.', '1. A little scene shows when people say it.', '2. Leo says it. Then the red ear 👂 comes, and your child says it.', '3. It works! Somebody helps, a door opens, the sun comes up.', 'Then something else happens in the same place, and your child says the words again, this time without Leo.', 'Your child does not have to read. Tap the purple card to hear the words.'] },
  talk: { icon: '🗣️', title: 'Your turn to talk', sub: 'Now your child says the sentence', text: ['Somebody asks about a picture. Now your child says the whole sentence alone.', `${EAR} If nothing comes, the sentence is said, and your child tries again.`, '“Help” says the sentence. “Said it!” goes on, if the phone did not hear a soft voice.', 'Small mistakes are fine. Count it as right.'] },
  chat: { icon: '💬', title: 'Talk with a friend', sub: 'Three questions. Tap a picture, or just talk', text: ['The friend of today asks three questions, and your child answers. This is the most important part: here your child learns to talk.', PICS, `${EAR} Then your child hears their own voice, and the friend answers.`, OWN, HEARS] },
  again: { icon: '🔁', title: 'Once more', sub: 'These sentences were hard today', text: ['Your child made a mistake with these sentences today. So they come once more, before “Your turn to talk”.', EAR] },
  move: { icon: '🤸', title: 'The moving game', text: ['Put the phone on a table, so that it stands. Your child stands two steps away and does what the friend says: jump, freeze, run and bring something.', `${EAR} It works from two steps away, too.`, '“Magic mirror”: your child sees themselves in the front camera. The picture stays in this phone and is never recorded.', 'No space, or in the car? Tap “Not now”.'] },
  game: { icon: '🎲', title: 'A game with the sentences of today', text: ['Every day has new games. The friend in the picture says what to do, and your child listens and taps.', 'A wrong tap is no problem: the friend says it again. After two wrong taps the right one moves.', 'Your child just sits there? After a few seconds the friend asks again, and then the right one moves, too.', '“Hear it” says the sentence again. “Skip” goes to the next part.'] },

  /* ---------- the start page ---------- */
  friends: { icon: '💬', title: 'Talk with a friend', sub: 'Tap a friend. They ask, your child answers.', text: ['These are the friends from the lessons. Tap one for a little talk: about two minutes, good for the car or before bed.', 'The friend asks three questions.', PICS, `${EAR} ${OWN}`, 'Every lesson from Day 21 on brings a new friend.'] },
  words: { icon: '🪄', title: 'My magic words', sub: 'Tap one, say it, and something happens.', text: ['Magic words are short sentences for every day, like “Help me, please!”. Every lesson has its own, and here your child can play them again.', 'Tap a picture. First your child hears the words, then a little scene comes. When the red ear 👂 comes, your child says the words, and something happens.', '“New” means: your child has not met these words yet.', 'Use them at home, too. That is when they become your child’s own words.'] },
} satisfies Record<string, Help>;
export type HelpKey = keyof typeof HELP;
export const helpOf = (k: HelpKey): Help => HELP[k];
