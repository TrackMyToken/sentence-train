import { SPELL } from './lines';
import { LEO_MUM } from './practice';
import { at, clap, day, fr, go, halt, hearts, hide, hoot, it, leo, look, many, night, off, says, show, showHearts, sound, spell, tell, turn, wait, with_, type Spell } from './stage';
import { TODAY } from './today';
import type { Beat, SceneStory, Voice } from './types';

/*
 * Magic words: one short sentence a day that a small child can use the same evening.
 * He says it, and his voice makes something happen: the giraffe brings the ball, the bus stops, the sun comes up.
 *
 * Children do not build their first conversations word by word. They pick up a few ready-made sentences,
 * use them to get into a game, and that brings them more English. So these come from the first day on,
 * beside the sentence patterns of the lessons, the most useful and the shortest ones first.
 *
 * Every day has its own. He learns them in the place of the day, with the friend and the things of the day (today.ts).
 * On later days they come back (first after a day, then after longer and longer breaks): the first time in the scene
 * that he knows, and then in another place (`a`, `b` below), as soon as he has been there and has met everybody in it.
 */

export interface Magic {
  id: string;
  say: string;
  /** when people say it: "When you need help, say: Help me, please!" */
  when: string;
  /** the same in the middle of the story, if it sounds different there: "Oops! That was you!" */
  now?: string;
  /** the picture in his row of magic words */
  pic: string;
  a: Spell;
  b: Spell;
  /** one small thing to do at home today */
  home: string;
}

const WORDS: Magic[] = [
  {
    id: 'help', say: 'Help me, please!', when: 'you need help', pic: 'sticker/giraffe',
    a: {
      bg: 'bg/beach', cast: [leo(24, 'leo-do/pull', 26), at('chest', 'prop/chest', 53, 27), off(fr('zoom'))],
      before: says('Oh no! This is too heavy!', 'leo-do/pull'),
      after: [show('zoom', 'top'), ...tell('zoom', 'Captain Zoom is here! Hop!', 'cheer'), turn('chest', 'prop/chest-open'), ...says('Wow! Thank you!', 'jump')],
    },
    b: {
      bg: 'bg/park', cast: [leo(), at('tree', 'sticker/tree', 54, 46, 97), at('kite', 'sticker/kite', 55, 22, 62, { z: 5 }), off(fr('gigi'))],
      before: says('My kite! It is up in the tree!'),
      after: [show('gigi', 'right'), ...tell('gigi', 'No problem! I am very tall!', 'cheer'), go('kite', { x: 34, y: 82 }), ...says('My kite! Thank you!', 'jump')],
    },
    home: 'Before you help today, wait three seconds and smile. The words may come by themselves.',
  },
  {
    id: 'what', say: 'What is this?', when: 'you see something new', pic: 'sticker/gift-closed',
    a: {
      bg: 'bg/garden', cast: [leo(), at('box', 'sticker/gift-closed', 50, 25, 96, { motion: 'wiggle' }), off(at('frog', 'sticker/frog', 50, 20, 74)), fr('dilly')],
      before: says('Oh! The box is moving!'),
      after: [turn('box', 'sticker/gift-open'), show('frog', 'pop', 'bounce'), ...tell('dilly', 'It is a frog! A happy frog!', 'cheer'), ...says('Ha ha! Hello, frog!', 'leo-is/laugh')],
    },
    b: {
      bg: 'bg/museum', cast: [leo(), at('egg', 'museum/egg', 50, 26, 96, { motion: 'wiggle' }), off(at('chick', 'sticker/chick', 50, 17, 70, { z: 5 })), fr('dina')],
      before: says('Wow! It is so big!'),
      after: [...tell('dina', 'It is an egg! A dinosaur egg!'), sound('crack'), show('chick', 'pop', 'bob'), ...tell('dina', 'Oh! It is a little chick!', 'wow')],
    },
    home: 'Hide something in a bag and shake it. When they ask, pull it out: "It is a spoon!" This question brings them a new word every time.',
  },
  {
    id: 'come', say: 'Come here!', when: 'you want somebody to come', pic: 'act/dog-run',
    a: {
      bg: 'bg/park', cast: [leo(), at('dog', 'sticker/dog', 60, 9, 71)],
      before: says('Look! A dog! It is far away!'),
      after: [look('dog', 'act/dog-run', { flip: true }), go('dog', { x: 46, y: 96, size: 28, secs: 1.7 }), { do: 'pose', who: 'dog', art: 'sticker/dog', flip: false }, ...it('dog', 'bear', 'Woof! Woof!'), ...says('Hello, dog!', 'jump')],
    },
    b: {
      bg: 'bg/lake', cast: [leo(), at('d1', 'sticker/duck', 84, 9, 62), off(at('d2', 'sticker/duck', 118, 12, 66)), off(at('d3', 'sticker/duck', 122, 12, 66)), off(at('ella', 'act/elephant-swim', 130, 34, 76, { flip: true, z: 3 }))],
      before: says('Look! A little duck!'),
      after: [go('d1', { x: 34, y: 72, size: 14, secs: 1.4 }), go('d2', { x: 48, y: 70, size: 13, secs: 1.2 }, with_), go('d3', { x: 60, y: 72, size: 13, secs: 1.5 }), go('ella', { x: 80, secs: 1.4 }), ...it('ella', 'mammoth', 'Here I am!'), ...says('Ha ha! Hello, elephant!', 'leo-is/laugh')],
    },
    home: 'Play it in the living room: they call "Come here!" and you come as a dog, then as an elephant.',
  },
  {
    id: 'thanks', say: 'Thank you!', when: 'somebody gives you something', pic: 'sticker/crown',
    a: {
      bg: 'bg/street', cast: [leo(), fr('lolly'), off(at('ice', 'sticker/ice-cream', 68, 14, 74)), off(at('ice2', 'sticker/ice-cream', 68, 14, 74))],
      before: [show('ice'), ...tell('lolly', 'Hello, Leo! This is for you!'), go('ice', { x: 31, y: 76 })],
      after: [...tell('lolly', 'You are welcome! Here is one more!', 'cheer'), show('ice2'), go('ice2', { x: 42, y: 78 }), ...says('Two! Yummy, yummy!', 'jump')],
    },
    b: {
      bg: 'bg/livingroom', cast: [leo(), fr('nana'), off(at('gift', 'sticker/gift-closed', 62, 21, 94)), off(at('teddy', 'sticker/teddy', 38, 20, 78, { z: 5 }))],
      before: [show('gift'), ...tell('nana', 'This is for you, my dear!'), go('gift', { x: 38 })],
      after: [turn('gift', 'sticker/gift-open'), show('teddy'), ...tell('nana', 'You are welcome, my dear!', 'laugh'), ...says('A teddy! I love it!', 'jump')],
    },
    home: 'Say it to each other all day long, even for tiny things: the spoon, the towel, the open door.',
  },
  {
    id: 'again', say: 'Again, please!', when: 'something is fun', now: 'That was fun!', pic: 'act/elephant-dance',
    a: {
      bg: 'bg/disco', cast: [leo(), at('ele', 'act/elephant-dance', 55, 32), off(at('cat', 'act/cat-dance', 78, 21, 92)), off(at('dog', 'act/dog-dance', 91, 21, 97, { flip: true }))],
      before: [clap(5), { do: 'pose', who: 'ele', art: 'do/elephant' }, ...says('Ha ha! That was funny!', 'leo-is/laugh')],
      after: [{ do: 'pose', who: 'ele', art: 'act/elephant-dance' }, show('cat'), show('dog'), look('leo', 'leo-do/dance'), clap(9), ...it('ele', 'mammoth', 'Dance with me!')],
    },
    b: {
      bg: 'bg/space', cast: [leo(16, 'leo-do/astronaut', 25), at('rocket', 'sticker/rocket', 56, 27), off(at('cow', 'sticker/cow', 78, 24, 96))],
      before: [sound('whoosh'), go('rocket', { y: -25, secs: 1.1 }), ...says('Wow! So fast!', 'leo-do/astronaut'), go('rocket', { y: 96, secs: 1.1 })],
      after: [sound('whoosh'), go('rocket', { y: -25, secs: 1.1 }), wait(500), go('rocket', { y: 96, secs: 1 }), show('cow'), ...it('cow', 'mammoth', 'Moo! That was fun!')],
    },
    home: 'Do something they love (a swing, a tickle, a silly face), stop, and wait. No "Again, please!", no more.',
  },
  {
    id: 'look', say: 'Look at me!', when: 'you want somebody to look', pic: 'leo-do/oneleg',
    a: {
      bg: 'bg/livingroom', cast: [leo(22, 'leo-do/oneleg', 27), fr('mum', 84)],
      before: [...says('Mum! I am standing on one leg!', 'leo-do/oneleg'), ...tell('mum', 'Hmm! Where is my phone?')],
      after: [look('mum', 'stand', { flip: true }), ...tell('mum', 'Wow, Leo! That is so good!'), look('leo', 'leo-do/spin'), wait(900)],
    },
    b: {
      bg: 'bg/disco', cast: [leo(20, 'leo-as/robot', 26), fr('polly', 84, { flip: true })],
      before: says('Beep, beep! I am a robot!', 'leo-as/robot'),
      after: [look('polly', 'wow', { flip: false }), ...tell('polly', 'Ha ha! What a funny robot!', 'cheer'), look('leo', 'leo-as/robot'), clap(6)],
    },
    home: 'When they show you something, look up at once and say what you see: "Wow, you are jumping!"',
  },
  {
    id: 'stop', say: 'Stop!', when: 'you want it to stop', pic: 'prop/stop',
    a: {
      bg: 'bg/station', cast: [leo(10), at('snail', 'sticker/snail', 32, 13, 76), at('train', 'train/engine', 124, 34, 78, { z: 3 })],
      before: [sound('whoosh'), go('train', { x: 100, secs: 0.9 }), ...says('Oh no! Look! A little snail!'), go('train', { x: 58, secs: 13 }, with_)],
      after: [halt('train'), sound('crack'), ...it('train', 'bear', 'Phew! Sorry, little snail!'), ...it('snail', 'mouse', 'Thank you, Leo!')],
    },
    b: {
      bg: 'bg/bedroom', cast: [leo(13, 'leo-is/scared', 23), at('bed', 'home/bed', 60, 44, 98), at('ele', 'act/elephant-jump', 61, 27, 75, { motion: 'bounce', z: 5 })],
      before: [sound('drum'), wait(500), sound('drum'), ...says('Oh no! My bed!', 'leo-is/scared'), sound('drum')],
      after: [{ do: 'pose', who: 'ele', art: 'do/elephant', motion: 'none' }, ...it('ele', 'mammoth', 'Oops! Sorry! Your bed is so nice!'), ...says('Ha ha! Silly elephant!', 'leo-is/laugh')],
    },
    home: 'You are a car. You drive around the room until they say "Stop!" Then swap.',
  },
  {
    id: 'go', say: 'Let’s go!', when: 'everybody is ready', pic: 'train/engine',
    a: {
      bg: 'bg/busstop', cast: [{ ...leo(60, 'wave', 17), y: 62, z: 3 }, at('bus', 'prop/openbus', 56, 48, 98), fr('hetty', 90)],
      before: tell('hetty', 'Hello, Leo! Are you ready?'),
      after: [sound('beep'), go('leo', { x: -26, secs: 2 }, with_), go('bus', { x: -30, secs: 2 }), ...tell('hetty', 'Oh! Wait! I am the driver!', 'wow')],
    },
    b: {
      bg: 'bg/space', cast: [leo(16, 'leo-do/astronaut', 25), at('rocket', 'sticker/rocket', 50, 28), fr('zib')],
      before: tell('zib', 'The rocket is ready!'),
      after: [go('leo', { x: 50, y: 84, size: 8, secs: 0.8 }), hide('leo'), sound('whoosh'), go('rocket', { y: -25, secs: 1.4 }), ...tell('zib', 'Bye-bye, Leo! Have fun!', 'cheer')],
    },
    home: 'They are the driver today. Nobody leaves the house, the shop or the car before they say "Let’s go!"',
  },
  {
    id: 'want', say: 'I want some water, please!', when: 'you are thirsty', pic: 'cure/water',
    a: {
      bg: 'bg/desert', cast: [leo(16, 'leo-is/tired', 24), fr('cami'), off(at('water', 'cure/water', 66, 14, 74)), off(at('drops', 'icon/drops', 34, 14, 56, { z: 8 }))],
      before: says('Phew! It is so hot!', 'leo-is/tired'),
      after: [show('water'), ...tell('cami', 'Here you are! Nice, cold water!'), go('water', { x: 34, y: 80 }), show('drops'), ...says('Ahh! That is good!', 'jump')],
    },
    b: {
      say: 'I want some milk, please!',
      bg: 'bg/kitchen', cast: [leo(), fr('pippo'), off(at('cow', 'sticker/cow', 60, 27, 96)), off(at('milk', 'food/milk', 50, 13, 72, { z: 6 }))],
      before: [...tell('pippo', 'Good morning, Leo! Are you thirsty?')],
      after: [show('cow', 'right'), show('milk'), ...it('cow', 'mammoth', 'Moo! Here is my milk!'), go('milk', { x: 31, y: 80 }), ...tell('pippo', 'Oh! A cow in my kitchen!', 'wow')],
    },
    home: 'At the table, a pointing finger gets a question: "What do you want?" Wait for "I want some…, please!"',
  },
  {
    id: 'turn', say: 'My turn!', when: 'you want to do it now', pic: 'prop/mic',
    a: {
      bg: 'bg/playground', cast: [leo(15), at('ball', 'sticker/ball', 66, 14, 96, { motion: 'bounce' }), fr('kiki', 86)],
      before: tell('kiki', 'Hop, hop, hop! I have the ball!', 'cheer'),
      after: [...tell('kiki', 'Okay! Here you are!'), go('ball', { x: 33, secs: 0.6 }), hide('ball'), look('leo', 'leo-do/kick'), sound('whoosh'), ...tell('kiki', 'Wow! What a kick!', 'surprised')],
    },
    b: {
      bg: 'bg/studio', cast: [leo(18), fr('olive'), off(at('n1', 'icon/note', 40, 10, 50, { motion: 'float' })), off(at('n2', 'icon/note', 54, 10, 36, { motion: 'float' }))],
      before: tell('olive', 'La, la, la! I love singing!', 'cheer'),
      after: [...tell('olive', 'Okay! You sing now!'), look('leo', 'leo-do/sing'), show('n1'), show('n2'), ...says('La, la, la, la!', 'leo-do/sing'), ...tell('olive', 'Bravo! Bravo!', 'cheer')],
    },
    home: 'Roll a ball or build a tower together, one block each. You take two turns by mistake and wait.',
  },
  {
    id: 'open', say: 'Open it, please!', when: 'something is closed', now: 'It is closed!', pic: 'prop/chest',
    a: {
      bg: 'bg/livingroom', cast: [leo(16), at('bottle', 'school/bottle', 38, 17, 80, { motion: 'wiggle' }), fr('dad'), off(at('drops', 'icon/drops', 66, 22, 58, { z: 8 }))],
      before: says('Hmm! I can’t open my bottle!'),
      after: [go('bottle', { x: 68, y: 78, secs: 0.7 }), sound('crack'), show('drops'), ...tell('dad', 'Pop! Oh! Now I am wet!', 'laugh'), ...says('Ha ha! Thank you, Dad!', 'leo-is/laugh')],
    },
    b: {
      bg: 'bg/castle', cast: [leo(), at('chest', 'prop/chest', 50, 28), fr('hopper'), off(at('key', 'home/key', 76, 11, 72, { z: 6 })), off(at('sock', 'wash/sock', 50, 16, 68, { z: 6 }))],
      before: tell('hopper', 'Look! An old box! And I have the key!'),
      after: [show('key'), go('key', { x: 52, y: 88, size: 7 }), hide('key'), turn('chest', 'prop/chest-open'), show('sock'), ...tell('hopper', 'Gold! And my old sock!', 'wow')],
    },
    home: 'Close a box or a banana (you hold it shut) and offer it. Open it as soon as they ask.',
  },
  {
    id: 'toilet', say: 'I need the toilet!', when: 'you need to pee', now: 'You need to pee! Quick!', pic: 'icon/toilet',
    a: {
      bg: 'bg/classroom', cast: [leo(20, 'leo-do/tiptoe', 24), fr('rosie')],
      before: [look('leo', 'leo-do/tiptoe', { motion: 'wiggle' }), ...says('Uh oh! Uh oh!', 'leo-do/tiptoe'), ...tell('rosie', 'What is it, Leo?')],
      after: [...tell('rosie', 'Okay! Run, Leo! Quick!'), look('leo', 'leo-do/run', { flip: true, motion: 'none' }), go('leo', { x: -20, secs: 0.7 }), wait(300), sound('flush'), wait(1700), look('leo', 'leo-is/happy', { flip: false }), go('leo', { x: 20, secs: 0.8 }), ...says('Ahh! Much better!', 'leo-is/happy')],
    },
    b: {
      bg: 'bg/space', cast: [leo(18, 'leo-do/astronaut', 25), fr('zib'), off(at('wc', 'icon/toilet', 52, 20, 96))],
      before: [...tell('zib', 'What a nice moon!'), look('leo', 'leo-do/astronaut', { motion: 'wiggle' }), ...says('Uh oh! Uh oh!', 'leo-do/astronaut')],
      after: [...tell('zib', 'Oh no! On the moon? Quick!', 'wow'), show('wc', 'top'), ...tell('zib', 'Here is my space toilet!', 'cheer'), sound('flush'), wait(1200)],
    },
    home: 'Teach the teacher too: this is the first sentence they need at school.',
  },
  {
    id: 'play', say: 'Let’s play!', when: 'you want to play with somebody', pic: 'sticker/bear',
    a: {
      bg: 'bg/playground', cast: [leo(), at('zoe', 'kids/zoe-sad', 74, 26, 97, { z: 5 }), off(at('ball', 'sticker/ball', 44, 15, 96))],
      before: hoot('Look! This is Zoe. She is all alone.'),
      after: [turn('zoe', 'kids/zoe-happy'), ...it('zoe', 'girl', 'Yes! Let’s play!'), show('ball', 'top', 'bounce'), look('leo', 'jump'), clap(6)],
    },
    b: {
      bg: 'bg/garden', cast: [leo(), at('ball', 'sticker/ball', 31, 13, 96), at('dog', 'act/dog-sleep', 70, 28, 97)],
      before: [sound('snore'), ...says('Hey, dog! I have a ball!')],
      after: [{ do: 'pose', who: 'dog', art: 'act/dog-jump', splash: true }, ...it('dog', 'bear', 'Woof! Yes, yes, yes!'), go('ball', { x: 120, y: 80, secs: 0.8 }, with_), { do: 'pose', who: 'dog', art: 'act/dog-run' }, go('dog', { x: 125, secs: 1 }), wait(400), { do: 'pose', who: 'dog', art: 'act/dog-run', flip: true }, go('ball', { x: 34, y: 96, secs: 1.2 }, with_), go('dog', { x: 58, secs: 1.2 })],
    },
    home: 'At the park, say it with them first, to one child. One friend is the best English teacher there is.',
  },
  {
    id: 'idk', say: 'I don’t know!', when: 'you don’t know the answer', pic: 'people/hopper-wow',
    a: {
      bg: 'bg/lab', cast: [leo(), fr('spike')],
      before: tell('spike', 'Leo! What is seven times eight?'),
      after: [...tell('spike', 'That is okay! It is fifty-six!', 'cheer'), ...says('Wow! You are so clever!', 'jump')],
    },
    b: {
      bg: 'bg/forest', cast: [leo(), fr('hopper', 80), at('snail', 'sticker/snail', 80, 13, 60, { z: 6 })],
      before: tell('hopper', 'Where is my little snail?'),
      after: [...it('snail', 'mouse', 'Hello! I am up here!'), ...tell('hopper', 'Oh! You are on my hat!', 'wow'), ...says('Ha ha ha!', 'leo-is/laugh')],
    },
    home: 'Ask a silly question: "How many cars are there in our city?" It is fine not to know, and it keeps the talk going.',
  },
  {
    id: 'metoo', say: 'Me too!', when: 'it is the same for you', pic: 'food/carrot',
    a: {
      bg: 'bg/street', cast: [leo(), fr('lolly'), at('ice', 'sticker/ice-cream', 68, 14, 76), off(at('ice2', 'sticker/ice-cream', 34, 15, 76))],
      before: tell('lolly', 'I like ice cream!', 'cheer'),
      after: [show('ice2', 'top'), ...tell('lolly', 'Then this one is for you!'), ...says('Yummy!', 'jump')],
    },
    b: {
      bg: 'bg/pond', cast: [leo(20, 'stand', 24), at('frog', 'sticker/frog', 68, 27, 96, { motion: 'bounce' })],
      before: it('frog', 'frog', 'Ribbit! I am a frog!'),
      after: [look('leo', 'leo-as/frog', { motion: 'bounce' }), ...says('Ribbit! Ribbit!', 'leo-as/frog'), ...it('frog', 'frog', 'Ha ha! You are my brother!')],
    },
    home: 'Say what you like at dinner: "I like rice!" Let them join in: "Me too!" Then they start, and you say it.',
  },
  {
    id: 'wait', say: 'Wait for me!', when: 'they go without you', pic: 'sticker/duck',
    a: {
      bg: 'bg/busstop', cast: [leo(13, 'leo-do/run', 24), at('bus', 'sticker/bus', 58, 38, 96, { flip: true })],
      before: [sound('beep'), go('bus', { x: 92, secs: 12 }, with_), ...says('Oh no! The bus!', 'leo-do/run')],
      after: [halt('bus'), sound('crack'), go('bus', { x: 52, secs: 1 }), ...it('bus', 'hippo', 'Oh! Come in, Leo!'), go('leo', { x: 48, size: 12, secs: 0.6 }), hide('leo'), sound('beep'), go('bus', { x: 135, secs: 1.2 })],
    },
    b: {
      bg: 'bg/farm', cast: [leo(12), ...many(3, (i) => at(`duck${i}`, 'sticker/duck', 74 - i * 17, 15, 96, { flip: true, motion: 'bob' }))],
      before: [go('duck0', { x: 92, secs: 14 }, with_), go('duck1', { x: 75, secs: 14 }, with_), go('duck2', { x: 58, secs: 14 }, with_), ...says('Look! The ducks go for a walk!')],
      after: [halt('duck0'), halt('duck1'), halt('duck2'), { do: 'pose', who: 'duck2', art: 'sticker/duck', flip: false }, ...it('duck2', 'duck', 'Quack! Come with us!'), { do: 'pose', who: 'duck2', art: 'sticker/duck', flip: true }, look('leo', 'leo-as/duck'), go('duck0', { x: 128, secs: 2.4 }, with_), go('duck1', { x: 116, secs: 2.4 }, with_), go('duck2', { x: 104, secs: 2.4 }, with_), go('leo', { x: 80, secs: 2.4 })],
    },
    home: 'Walk one step ahead on the way to the shop. Stop dead when you hear the words.',
  },
  {
    id: 'sorry', say: 'Sorry!', when: 'you make a mistake', now: 'Oops! That was you!', pic: 'museum/vase',
    a: {
      bg: 'bg/park', cast: [leo(16), off(at('ball', 'sticker/ball', 34, 13, 90, { z: 6 })), fr('pippo', 84)],
      before: [look('leo', 'leo-do/kick'), show('ball'), go('ball', { x: 80, y: 60, secs: 0.45 }), sound('drum'), ...tell('pippo', 'Ouch! My head!', 'wow', 'wow'), look('leo', 'leo-is/scared')],
      after: [go('ball', { x: 60, y: 96, secs: 0.6 }, with_), ...tell('pippo', 'It is okay! Nice ball!', 'cheer'), ...says('Phew!', 'leo-is/happy')],
    },
    b: {
      bg: 'bg/library', cast: [leo(18), fr('drago'), at('book', 'sticker/book', 66, 14, 80, { z: 6 })],
      before: [...says('La, la, la! La, la, la!', 'leo-do/sing'), ...tell('drago', 'Shh! I am reading!', 'wow')],
      after: [...tell('drago', 'That is okay! Read with me!', 'cheer'), hide('book'), look('leo', 'leo-do/read'), ...says('Oh! It is a dragon book!', 'leo-do/read')],
    },
    home: 'Say it yourself when something falls or you are late. Children copy this one from you, not from an app.',
  },
  {
    id: 'more', say: 'One more, please!', when: 'you want one more', pic: 'sticker/cookie',
    a: {
      bg: 'bg/kitchen', cast: [leo(13), fr('pippo'), off(at('c0', 'sticker/cookie', 40, 15)), ...many(6, (i) => off(at(`c${i + 1}`, 'sticker/cookie', [53, 66, 46, 60, 53, 50][i], 15, [96, 96, 76, 76, 57, 38][i])))],
      before: [show('c0'), ...tell('pippo', 'Here is a cookie for you!')],
      after: [show('c1', 'top'), ...tell('pippo', 'Okay! One more! And one more!'), ...many(5, () => at('', '', 0, 0)).map((_, i): Beat => show(`c${i + 2}`, 'top')), ...says('Oh! That is a cookie house!', 'leo-is/laugh')],
    },
    b: {
      bg: 'bg/party', cast: [leo(24, 'leo-do/stretch', 24), fr('dad'), ...many(4, (i) => off(at(`b${i}`, `sticker/balloon-${['red', 'blue', 'yellow', 'green'][i]}`, [24, 14, 34, 24][i], 15, [54, 52, 52, 34][i], { z: 5 })))],
      before: [show('b0'), ...tell('dad', 'Here is a balloon for you!')],
      after: [show('b1'), ...tell('dad', 'Okay! And one more! And one more!'), show('b2'), show('b3'), ...['b0', 'b1', 'b2', 'b3'].map((b, i): Beat => go(b, { y: [28, 26, 26, 8][i], secs: 1.8 }, with_)), go('leo', { y: 71, secs: 1.8 }), ...tell('dad', 'Oh! Leo! You are flying!', 'laugh')],
    },
    home: 'Give one grape, one cracker, one page of the book. Keep the rest in your hand.',
  },
  {
    id: 'where', say: 'Where are you?', when: 'you are looking for somebody', pic: 'leo-do/search',
    a: {
      bg: 'bg/forest', cast: [leo(16, 'leo-do/search', 25), at('bush', 'home/bush', 62, 32, 98, { z: 5, motion: 'wiggle' }), off(at('momo', 'people/momo-jump', 62, 23, 92, { z: 4 }))],
      before: it('bush', 'monkey', 'Hee hee hee! Find me!'),
      after: [{ do: 'show', who: 'momo', from: 'pop' }, go('momo', { y: 68, secs: 0.35 }), ...it('momo', 'monkey', 'Here I am!'), ...says('Ha ha! Hello, Momo!', 'jump')],
    },
    b: {
      bg: 'bg/bedroom', cast: [leo(16, 'leo-do/search', 25), at('box', 'home/box', 60, 32, 97, { z: 5, motion: 'wiggle' }), off(at('cat', 'sticker/cat', 60, 20, 84, { z: 4 }))],
      before: [...it('box', 'cat', 'Meow! Meow!'), ...says('Kitty?', 'leo-do/search')],
      after: [show('cat'), go('cat', { y: 64, secs: 0.35 }), ...it('cat', 'cat', 'Meow! Here I am!'), ...says('My little cat!', 'jump')],
    },
    home: 'Hide badly, behind a curtain with your feet showing. Come out with "Here I am!" Then they hide.',
  },
  {
    id: 'can', say: 'I can do it!', when: 'you don’t need help', pic: 'leo-do/lift',
    a: {
      bg: 'bg/sports', cast: [leo(16), at('car', 'paint/car-blue', 46, 29, 96), fr('kiki')],
      before: tell('kiki', 'This car is so heavy! Do you need help?'),
      after: [hide('car'), look('leo', 'leo-do/lift'), go('leo', { x: 34, size: 34, secs: 0.6 }), sound('drum'), ...tell('kiki', 'Wow! You are so strong!', 'surprised'), wait(300)],
    },
    b: {
      bg: 'bg/bedroom', cast: [leo(20, 'stand', 25), at('shirt', 'wash/shirt', 46, 17, 82), fr('mum', 84, { flip: true })],
      before: tell('mum', 'Can I help you with your shirt?'),
      after: [hide('shirt'), look('leo', 'leo-do/dress', { motion: 'wiggle' }), ...says('Hey! Where is my head?', 'leo-do/dress'), look('leo', 'jump', { motion: 'none' }), ...says('Here it is!', 'jump'), ...tell('mum', 'Well done, Leo!')],
    },
    home: 'Shoes, zip, spoon: hold back your hands. When it works, say "You did it!"',
  },
  {
    id: 'morning', say: 'Good morning!', when: 'it is morning', pic: 'icon/sun',
    a: {
      bg: 'bg/farm', cast: [leo(13), at('cow', 'sticker/cow', 78, 28, 97), at('chick', 'sticker/chick', 45, 15, 96), at('z1', 'icon/zzz', 66, 10, 54, { z: 8, motion: 'float' }), at('z2', 'icon/zzz', 50, 8, 66, { z: 8, motion: 'float' }), off(at('sun', 'icon/sun', 40, 17, 60, { z: 1 }))],
      before: [night, sound('snore'), ...hoot('It is dark. Everybody is sleeping.')],
      after: [day, show('sun'), go('sun', { y: 26, secs: 1.1 }), hide('z1'), hide('z2'), sound('bell'), ...it('chick', 'mouse', 'Cheep! Good morning!'), ...it('cow', 'mammoth', 'Moo! Good morning, Leo!')],
    },
    b: {
      bg: 'bg/bedroom', cast: [leo(), fr('kobi', 66), at('z1', 'icon/zzz', 82, 11, 50, { z: 8, motion: 'float' })],
      before: [sound('snore'), wait(900), ...hoot('Kobi is still sleeping!')],
      after: [hide('z1'), look('kobi', 'wow'), ...tell('kobi', 'Oh! Good morning, Leo!', 'cheer'), ...tell('kobi', 'And now, good night!'), show('z1'), sound('snore'), ...says('Ha ha! Oh, Kobi!', 'leo-is/laugh')],
    },
    home: 'Tomorrow they wake up the whole house: the sun, the teddy, the toothbrush. "Good morning, toothbrush!"',
  },
  {
    id: 'name', say: 'What is your name?', when: 'you meet somebody new', pic: 'monster/green',
    a: {
      bg: 'bg/park', cast: [leo(), off(fr('zib', 74))],
      before: [sound('whoosh'), show('zib', 'top'), ...says('Oh! Who are you?', 'leo-is/scared', 'stand')],
      after: [...tell('zib', 'I am Zib! And what is your name?', 'cheer'), spell('name', 'I am Leo!', 'I am …!'), ...tell('zib', 'What a nice name! Hello, my friend!', 'cheer')],
    },
    b: {
      bg: 'bg/playground', cast: [leo(), off(at('zoe', 'kids/zoe-happy', 72, 26, 97, { z: 5 }))],
      before: [show('zoe', 'right'), ...says('Look! A new girl!')],
      after: [...it('zoe', 'girl', 'I am Zoe! Let’s play!'), look('leo', 'jump'), clap(6)],
    },
    home: 'Let every toy have a name. They ask, you answer for the teddy: "I am Mister Bear!"',
  },
  {
    id: 'no', say: 'No, thank you!', when: 'you don’t want it', pic: 'wash/sock',
    a: {
      bg: 'bg/kitchen', cast: [leo(), at('sock', 'wash/sock', 54, 17, 68, { z: 3 }), at('soup', 'food/soup', 54, 27, 97), fr('pippo')],
      before: tell('pippo', 'Sock soup! Do you want some?', 'cheer'),
      after: [...tell('pippo', 'No? Then it is all for me!'), go('soup', { x: 78, y: 84, size: 14, secs: 0.6 }, with_), go('sock', { x: 78, y: 69, size: 9, secs: 0.6 }), ...tell('pippo', 'Mmm! My sock is so yummy!', 'cheer'), ...says('Yuck! Ha ha!', 'leo-is/laugh')],
    },
    b: {
      bg: 'bg/farm', cast: [leo(), at('pizza', 'food/pizza', 54, 28, 97), at('snail', 'sticker/snail', 54, 14, 72, { z: 6 }), fr('gus')],
      before: tell('gus', 'Snail pizza! Do you want some?'),
      after: [...it('snail', 'mouse', 'Phew! Thank you, Leo!'), go('snail', { x: -20, y: 84, secs: 1.3 }, with_), go('pizza', { x: -20, secs: 1.3 }), ...tell('gus', 'Hey! My pizza is running away!', 'wow')],
    },
    home: 'Offer funny food: "Do you want a shoe for lunch?" Being able to say no politely makes children brave.',
  },
  {
    id: 'okay', say: 'Are you okay?', when: 'something bad happens to somebody', now: 'Oh no! Your friend needs you!', pic: 'kids/sam-sad',
    a: {
      bg: 'bg/park', cast: [leo(), at('tree', 'sticker/tree', 62, 46, 96, { z: 3 }), { ...fr('momo', 62), art: 'people/momo-jump', y: 54 }],
      before: [...it('momo', 'monkey', 'Look! I can fly!'), go('momo', { y: 97, secs: 0.45 }), sound('drum'), ...tell('momo', 'Ouch!', 'sad', 'sad')],
      after: [...tell('momo', 'Yes! I am okay! Thank you!', 'jump'), ...says('Monkeys can’t fly!', 'leo-is/laugh')],
    },
    b: {
      bg: 'bg/snow', cast: [leo(), fr('pingo', 78), off(at('snow', 'prop/snowball', 78, 24, 76, { z: 6 }))],
      before: [show('snow', 'top'), sound('drum'), ...it('pingo', 'penguin', 'Brr! I can’t see!')],
      after: [go('snow', { x: 50, y: 97, size: 15, secs: 0.6 }), ...tell('pingo', 'Yes! It was only snow! Ha ha!', 'cheer')],
    },
    home: 'Fall over your own feet, very slowly. Let them come to you and ask.',
  },
  {
    id: 'excuse', say: 'Excuse me!', when: 'somebody does not see you', pic: 'do/elephant',
    a: {
      bg: 'bg/castle', cast: [leo(12), at('ele', 'do/elephant', 60, 46, 98)],
      before: says('A big elephant! I can’t go!'),
      after: [...it('ele', 'mammoth', 'Oh! Sorry! Please go!'), go('ele', { x: 135, secs: 1.3 }), { do: 'move', who: 'leo', to: 62, walk: ['people/leo-walk1', 'people/leo-walk2'], end: 'people/leo-wave' }, ...says('Thank you!', 'wave')],
    },
    b: {
      bg: 'bg/shop', cast: [leo(), fr('toto', 62, { flip: true }), fr('ella', 87), off(at('banana', 'sticker/banana', 38, 14, 78, { z: 6 }))],
      before: [...tell('ella', 'Bla, bla, bla, bla!'), ...tell('toto', 'Bla, bla! Bla, bla, bla!')],
      after: [look('toto', 'stand', { flip: false }), ...tell('ella', 'Yes, Leo? What do you need?'), ...says('Where are the bananas?', 'point', 'stand'), show('banana', 'top'), ...tell('toto', 'Here is one for you!', 'cheer')],
    },
    home: 'Two grown-ups talk, a child wants something: do not answer to pulling. Turn round at once for "Excuse me!"',
  },
  {
    id: 'doing', say: 'What are you doing?', when: 'somebody does something funny', pic: 'people/spike-cheer',
    a: {
      bg: 'bg/livingroom', cast: [leo(18, 'stand', 24), at('ele', 'act/elephant-dance', 66, 36)],
      before: [clap(4), ...says('Oh! Hello, elephant!')],
      after: [...it('ele', 'mammoth', 'I am dancing! Dance with me!'), look('leo', 'leo-do/dance'), clap(9)],
    },
    b: {
      bg: 'bg/playroom', cast: [leo(), { ...fr('momo', 72), art: 'people/momo-eat', size: 27 }],
      before: [...it('momo', 'monkey', 'Mmm! Yum, yum, yum!')],
      after: [...it('momo', 'monkey', 'I am eating your banana!'), ...says('Hey! My banana!', 'leo-is/angry'), ...tell('momo', 'Oops! Sorry!', 'sad', 'sad')],
    },
    home: 'Do something strange (a sock on your ear) and say nothing. They will ask. Answer in a whole sentence.',
  },
  {
    id: 'hurts', say: 'It hurts!', when: 'you hurt yourself', pic: 'cure/plaster',
    a: {
      bg: 'bg/clinic', cast: [leo(18, 'leo-is/sad', 24), fr('zuri'), off(at('plaster', 'cure/plaster', 66, 14, 74, { z: 7 }))],
      before: [...tell('zuri', 'Hello, Leo! What is wrong?'), ...says('My leg! Ouch!', 'leo-is/sad')],
      after: [show('plaster'), ...tell('zuri', 'Here is a plaster!'), go('plaster', { x: 19, y: 92, size: 9 }), sound('yay'), ...says('Oh! It is better now!', 'leo-is/happy')],
    },
    b: {
      bg: 'bg/playground', cast: [leo(16, 'leo-do/run', 24), at('rock', 'home/rock', 44, 13, 97), fr('nana'), ...hearts(3, 40)],
      before: [go('leo', { x: 34, secs: 0.6 }), sound('drum'), ...says('Ouch! My foot!', 'leo-is/sad')],
      after: [go('nana', { x: 62, secs: 0.8 }), ...tell('nana', 'Oh, my dear! Here is a kiss!'), ...showHearts(3), ...says('Thank you, Nana!', 'leo-is/happy')],
    },
    home: 'Play doctor with the teddy: "It hurts!" "Where does it hurt?" "My ear!" Know it before you need it.',
  },
  {
    id: 'too', say: 'Can I play too?', when: 'they play without you', pic: 'sticker/ball',
    a: {
      bg: 'bg/playground', cast: [leo(), at('sam', 'kids/sam-happy', 58, 25, 97, { z: 5 }), at('zoe', 'kids/zoe-happy', 88, 25, 97, { z: 5 }), at('ball', 'sticker/ball', 64, 12, 66, { z: 6 })],
      before: [...hoot('Sam and Zoe have a ball!'), go('ball', { x: 82, secs: 0.5 }), go('ball', { x: 64, secs: 0.5 }), go('ball', { x: 82, secs: 0.5 })],
      after: [...it('zoe', 'girl', 'Yes! Come and play!'), go('ball', { x: 30, y: 70, secs: 0.7 }), look('leo', 'jump'), clap(7)],
    },
    b: {
      bg: 'bg/playroom', cast: [leo(18, 'stand', 24), at('blocks', 'sticker/blocks', 56, 24), fr('mia', 84)],
      before: tell('mia', 'I am building a castle!'),
      after: [...tell('mia', 'Yes! You can play too!', 'jump'), hide('blocks'), look('leo', 'leo-do/play'), go('leo', { x: 40, size: 34, secs: 0.5 }), ...tell('mia', 'Wow! It is so tall!', 'laugh')],
    },
    home: 'The most useful sentence at any playground. Practise it with toys first: a car wants to play with the dolls.',
  },
  {
    id: 'careful', say: 'Be careful!', when: 'something is dangerous', now: 'Oh no! Quick!', pic: 'film/tower',
    a: {
      bg: 'bg/street', cast: [leo(12, 'leo-is/scared', 23), at('rock', 'home/rock', 44, 16, 98), fr('hopper', 100), at('book', 'sticker/book', 90, 13, 80, { z: 6 })],
      before: [go('hopper', { x: 90, secs: 0.8 }, with_), go('book', { x: 80, secs: 0.8 }), ...tell('hopper', 'What a good book!'), go('hopper', { x: 64, secs: 13 }, with_), go('book', { x: 54, secs: 13 }, with_), ...says('Oh no! A big rock!', 'leo-is/scared')],
      after: [halt('hopper'), halt('book'), ...tell('hopper', 'Oh! A rock! Thank you, Leo!', 'wow')],
    },
    b: {
      bg: 'bg/kitchen', cast: [leo(), fr('pippo', 76), at('cake', 'prop/bigcake', 74, 32, 60, { z: 6, motion: 'wiggle' })],
      before: [...it('pippo', 'pig', 'Oh! Oh! My big cake!')],
      after: [{ do: 'pose', who: 'cake', art: 'prop/bigcake', motion: 'none' }, go('cake', { x: 46, y: 97, secs: 0.9 }), ...tell('pippo', 'Phew! Thank you! Cake for everybody!', 'cheer'), ...says('Yummy!', 'jump')],
    },
    home: 'Carry a very full glass of water, slowly. Let them warn you, and thank them.',
  },
  {
    id: 'done', say: 'I am finished!', when: 'it is all done', pic: 'paint/flower-pink',
    a: {
      bg: 'bg/kitchen', cast: [leo(26, 'leo-do/breakfast', 34), fr('mum', 84, { flip: true }), off(at('ice', 'food/icecream', 60, 16, 76, { z: 6 }))],
      before: says('Mmm! Yum, yum!', 'leo-do/breakfast'),
      after: [...tell('mum', 'Great! Here is a surprise!'), show('ice'), go('ice', { x: 46, y: 80 }), ...says('Ice cream! Wow!', 'jump')],
    },
    b: {
      bg: 'bg/artroom', cast: [leo(26, 'leo-do/paint', 34), fr('rosie')],
      before: says('And a little bit of red!', 'leo-do/paint'),
      after: [...tell('rosie', 'Oh! What a beautiful picture!'), look('leo', 'leo-do/medal'), sound('yay'), ...tell('rosie', 'This is for you!', 'laugh')],
    },
    home: 'After dinner or in the bathroom, wait for the words before you take the plate or open the door.',
  },
  {
    id: 'back', say: 'Give it back, please!', when: 'somebody takes your things', now: 'Somebody has your things!', pic: 'sticker/hat',
    a: {
      bg: 'bg/zoo', cast: [leo(14), at('shoe', 'home/shoe', 60, 15, 72, { z: 6 }), fr('momo', 74)],
      before: tell('momo', 'Hee hee! I have your shoe!', 'jump'),
      after: [...tell('momo', 'Okay! It is very stinky!', 'talk'), go('shoe', { x: 31, y: 96 }), ...says('Ha ha! Thank you!', 'leo-is/laugh')],
    },
    b: {
      bg: 'bg/beach', cast: [leo(14, 'leo-is/sad', 23), at('bird', 'sticker/bird', 66, 21, 56, { motion: 'float', z: 6 }), at('ice', 'sticker/ice-cream', 66, 13, 74, { motion: 'float' })],
      before: says('Hey! That is my ice cream!', 'leo-is/sad'),
      after: [...it('bird', 'parrot', 'Tweet! Oh! Sorry!'), go('ice', { x: 32, y: 80, secs: 0.8 }), ...says('Thank you, bird!', 'jump')],
    },
    home: 'Be a cheeky monkey and take their cap. Give it back at once when they ask with words.',
  },
  {
    id: 'how', say: 'How are you?', when: 'you meet a friend', pic: 'prop/phone',
    a: {
      bg: 'bg/street', cast: [leo(), off(fr('zoom', 72))],
      before: [show('zoom', 'top'), ...tell('zoom', 'Hello, Leo!', 'cheer')],
      after: [...tell('zoom', 'I am great! I can fly!', 'cheer'), sound('whoosh'), go('zoom', { y: -20, secs: 0.9 }), ...says('Bye-bye, Captain Zoom!', 'wave')],
    },
    b: {
      bg: 'bg/bedroom', cast: [leo(), fr('kobi', 74), off(at('z1', 'icon/zzz', 88, 11, 50, { z: 8, motion: 'float' }))],
      before: tell('kobi', 'Oh! Hello, my friend!'),
      after: [...tell('kobi', 'I am very sleepy! And how are you?'), spell('how', 'I am happy!', 'I am …!'), ...tell('kobi', 'That is good!'), show('z1'), sound('snore'), wait(900)],
    },
    home: 'Ask each other every evening. Answer with a real word: happy, tired, hungry, a little bit sad.',
  },
  {
    id: 'say', say: 'Say it again, please!', when: 'you don’t hear it well', now: 'You did not hear it well!', pic: 'paint/fish-orange',
    a: {
      bg: 'bg/space', cast: [leo(16, 'leo-do/astronaut', 25), fr('zib', 80), ...hearts(3, 56)],
      before: tell('zib', 'Blip, blop, bloop, blip!'),
      after: [...tell('zib', 'Oh! Sorry! I like you, Leo!', 'cheer'), ...showHearts(3), wait(700)],
    },
    b: {
      bg: 'bg/bedroom', cast: [leo(), fr('kobi', 74), at('pillow', 'wash/pillow', 73, 21, 76, { z: 6 })],
      before: it('kobi', 'koala', 'Mmm, mm, mmm, mm!'),
      after: [go('pillow', { x: 48, y: 97, secs: 0.6 }), ...tell('kobi', 'Good night! I want to sleep!'), ...says('Oh! Good night, Kobi!', 'wave')],
    },
    home: 'Say something with your mouth full or very fast. This sentence keeps a talk alive when a word is missing.',
  },
  {
    id: 'ready', say: 'Ready, steady, go!', when: 'you start a race', now: 'You start it!', pic: 'sticker/snail',
    a: {
      bg: 'bg/sports', cast: [leo(10), at('dog', 'do/dog', 56, 18, 76, { z: 3 }), at('bunny', 'sticker/bunny', 43, 15, 87, { z: 4 }), at('snail', 'sticker/snail', 30, 15, 98)],
      before: hoot('The big race! You start it, please!'),
      after: [{ do: 'pose', who: 'dog', art: 'act/dog-run' }, sound('whoosh'), go('dog', { x: 125, secs: 1.3 }, with_), go('bunny', { x: 125, secs: 1.7 }, with_), go('snail', { x: 48, secs: 2.2 }), ...it('snail', 'mouse', 'Hey! Wait for me!'), ...says('Run, little snail!', 'jump')],
    },
    b: {
      bg: 'bg/space', cast: [leo(14, 'leo-do/astronaut', 24), at('rocket', 'sticker/rocket', 48, 27), at('cow', 'sticker/cow', 48, 17, 62, { z: 5, motion: 'bob' }), fr('zib')],
      before: tell('zib', 'The cow wants to fly! You start it!'),
      after: [sound('whoosh'), go('cow', { y: -60, secs: 1.5 }, with_), go('rocket', { y: -26, secs: 1.5 }), ...tell('zib', 'Look! A flying cow!', 'cheer')],
    },
    home: 'A race to the door, to the bath, to the car. They start it, every time.',
  },
  {
    id: 'happened', say: 'What happened?', when: 'something is wrong', pic: 'prop/vase',
    a: {
      bg: 'bg/kitchen', cast: [leo(), fr('pippo', 76), off(at('egg', 'food/egg', 74, 15, 60, { z: 7 }))],
      before: [show('egg', 'top'), sound('crack'), ...tell('pippo', 'Oh no! Oh no!', 'wow', 'wow')],
      after: [...tell('pippo', 'The egg jumped on my head!', 'talk'), go('egg', { x: 52, y: 97, secs: 0.6 }), ...says('Ha ha ha!', 'leo-is/laugh')],
    },
    b: {
      bg: 'bg/attic', cast: [leo(), fr('ella', 82), off(at('mouse', 'sticker/mouse', 50, 18)), off(at('cookie', 'sticker/cookie', 38, 9, 92, { z: 6 }))],
      before: tell('ella', 'Oh dear! My cake is gone!', 'wow', 'wow'),
      after: [...tell('ella', 'A mouse ate my cake!'), show('mouse', 'left'), ...it('mouse', 'mouse', 'Yum! Sorry! Here is a cookie!'), show('cookie'), ...tell('ella', 'Oh! Thank you, little mouse!', 'cheer')],
    },
    home: 'Make something fall in the next room: "Oh no!" Then tell them the whole story, with your hands.',
  },
  {
    id: 'read', say: 'Read to me, please!', when: 'you want to hear a story', pic: 'leo-do/read',
    a: {
      bg: 'bg/livingroom', cast: [leo(18, 'leo-do/sit', 23), fr('nana'), at('book', 'sticker/book', 62, 18, 84), off(at('frog', 'sticker/frog', 46, 17, 84, { z: 6 }))],
      before: tell('nana', 'Look! I have a new book!'),
      after: [...tell('nana', 'Once upon a time, there was a little frog.'), show('frog', 'pop', 'bounce'), ...it('frog', 'frog', 'Ribbit! Hello!'), ...says('Ha ha! He is real!', 'leo-is/laugh')],
    },
    b: {
      bg: 'bg/library', cast: [leo(18, 'leo-do/sit', 23), fr('drago'), at('book', 'sticker/book', 62, 18, 84), off(at('lion', 'sticker/lion', 42, 23, 96)), off(at('mouse', 'sticker/mouse', 57, 9, 97, { z: 6 }))],
      before: tell('drago', 'I love books! Do you?', 'cheer'),
      after: [show('lion'), ...tell('drago', 'Once upon a time, there was a big lion.'), show('mouse'), ...tell('drago', 'His best friend was a very small mouse!', 'cheer')],
    },
    home: 'Ten minutes with an English picture book do more than any app. Let them choose the same book again and again.',
  },
  {
    id: 'why', say: 'Why?', when: 'you want to know more', pic: 'sticker/teddy',
    a: {
      bg: 'bg/pond', cast: [leo(), at('duck', 'sticker/duck', 50, 20, 96), at('umb', 'cure/umbrella', 50, 25, 72, { z: 5 }), fr('dilly'), off(at('rain', 'icon/rain', 50, 20, 30, { z: 8 }))],
      before: tell('dilly', 'Look! My duck has an umbrella!'),
      after: [show('rain', 'top'), ...tell('dilly', 'Because it is raining!'), spell('why', 'Why?'), ...tell('dilly', 'Because the cloud is full!'), spell('why', 'Why?'), ...tell('dilly', 'Because… oh! I don’t know!', 'wow'), ...says('Ha ha ha!', 'leo-is/laugh')],
    },
    b: {
      bg: 'bg/bedroom', cast: [leo(18, 'stand', 24), fr('mum', 84, { flip: true }), off(at('bed', 'leo-do/sleep', 32, 38, 98, { z: 6 })), off(at('z1', 'icon/zzz', 46, 10, 58, { z: 8, motion: 'float' }))],
      before: tell('mum', 'It is time for bed, Leo!'),
      after: [night, ...tell('mum', 'Because it is dark!'), spell('why', 'Why?'), ...tell('mum', 'Because the sun is tired too!'), hide('leo'), show('bed'), show('z1'), sound('snore'), ...tell('mum', 'Good night, Leo!')],
    },
    home: 'Answer three "Why?" in a row with "Because…". Then you ask three.',
  },
  {
    id: 'worry', say: 'Don’t worry!', when: 'somebody is scared', pic: 'people/gigi-wow',
    a: {
      bg: 'bg/bedroom', cast: [leo(), fr('tilly', 76, { art: 'people/tilly-wow', size: 24 }), off(at('torch', 'prop/torch', 40, 18, 82, { flip: true, z: 8 }))],
      before: [night, ...tell('tilly', 'Eek! It is so dark!', 'wow', 'wow')],
      after: [show('torch'), day, ...tell('tilly', 'Oh! Light! Thank you, Leo!', 'cheer')],
    },
    b: {
      bg: 'bg/zoo', cast: [leo(12), at('mouse', 'sticker/mouse', 42, 14, 97, { z: 5 }), at('lion', 'sticker/lion', 78, 32, 97, { motion: 'wiggle' }), ...hearts(3, 60)],
      before: it('lion', 'bear', 'Eek! Help! A mouse!'),
      after: [{ do: 'pose', who: 'lion', art: 'sticker/lion', motion: 'none' }, ...it('mouse', 'mouse', 'Hello! I am your friend!'), ...it('lion', 'bear', 'Oh! You are so sweet!'), ...showHearts(3), wait(500)],
    },
    home: 'The teddy is afraid of the dark. They look after him. Children who comfort others talk a lot.',
  },
  {
    id: 'love', say: 'I love you!', when: 'you love somebody', pic: 'icon/heart',
    a: {
      bg: 'bg/livingroom', cast: [leo(24, 'stand', 25), fr('mum', 76, { flip: true }), ...hearts(5, 50)],
      before: tell('mum', 'Come here, my big boy!'),
      after: [go('mum', { x: 48, secs: 0.6 }), ...showHearts(5), ...tell('mum', 'I love you too, Leo!'), wait(500)],
    },
    b: {
      bg: 'bg/bedroom', cast: [leo(18, 'stand', 25), at('teddy', 'sticker/teddy', 56, 26, 97), ...hearts(3, 46)],
      before: says('This is my old teddy!'),
      after: [...it('teddy', 'bear', 'I love you too!'), ...says('Teddy! You can talk!', 'jump'), hide('teddy'), look('leo', 'leo-do/hug'), go('leo', { x: 40, size: 34, secs: 0.4 }), ...showHearts(3), wait(600)],
    },
    home: 'You know what to do with this one.',
  },
  {
    id: 'tomorrow', say: 'See you tomorrow!', when: 'you go home', now: 'It is time to go home!', pic: 'people/leo-wave',
    a: {
      bg: 'bg/station', cast: [leo(12), at('train', 'train/engine', 48, 34, 78, { z: 3 }), fr('bruno')],
      before: tell('bruno', 'It is late! The train goes home now!'),
      after: [look('leo', 'wave'), ...tell('bruno', 'See you tomorrow, Leo!', 'cheer'), sound('whoosh'), go('train', { x: -40, secs: 1.8 }), night, wait(500)],
    },
    b: {
      bg: 'bg/classroom', cast: [leo(), at('bag', 'school/bag', 36, 18, 96), fr('rosie')],
      before: [sound('bell'), ...tell('rosie', 'That is all for today!')],
      after: [look('leo', 'wave'), ...tell('rosie', 'See you tomorrow, Leo!', 'laugh'), hide('bag'), look('leo', 'leo-do/run', { flip: true }), go('leo', { x: -20, secs: 1 })],
    },
    home: 'Say it to the park, to the teacher, to the moon.',
  },
  /* ---------- Days 41 to 50 ---------- */
  {
    id: 'hungry', say: 'I am hungry!', when: 'your tummy is empty', pic: 'prop/marshmallow',
    a: {
      bg: 'bg/forest', cast: [leo(), fr('bruno'), off(at('soup', 'food/soup', 50, 23, 97))],
      before: says('Grrr! What was that? A lion? No! It is my tummy!'),
      after: [...tell('bruno', 'Me too! Come and eat with me!', 'cheer'), show('soup'), ...says('Mmm! Bear soup! Thank you!', 'jump')],
    },
    b: {
      bg: 'bg/space', cast: [leo(16, 'leo-do/astronaut', 25), fr('zib'), off(at('moon', 'food/cheese', 50, 34, 74))],
      before: tell('zib', 'Beep! The moon is far away! We fly and fly!'),
      after: [show('moon', 'top'), ...tell('zib', 'Look! The moon is a big cheese!', 'cheer'), ...says('Yummy! Can I have a bite?', 'leo-is/laugh')],
    },
    home: 'Wait with the snack until the words come. Then ask back: "What do you want to eat?"',
  },
  {
    id: 'idea', say: 'Good idea!', when: 'you like somebody’s idea', now: 'You like that!', pic: 'icon/idea',
    a: {
      bg: 'bg/beach', cast: [leo(), fr('hetty'), off(at('drops', 'icon/drops', 52, 26, 90))],
      before: tell('hetty', 'It is so hot! Let’s jump into the water!'),
      after: [go('hetty', { x: 56, y: 88, secs: 0.6 }), sound('whoosh'), show('drops'), ...tell('hetty', 'Splash! Now everybody is wet!', 'cheer'), ...says('Ha ha! Even the sun!', 'leo-is/laugh')],
    },
    b: {
      bg: 'bg/livingroom', cast: [leo(), fr('dad'), off(at('tent', 'home/tent', 50, 34, 97))],
      before: tell('dad', 'Let’s make a tent with this blanket!'),
      after: [show('tent'), ...tell('dad', 'Come in! It is our secret house!', 'laugh'), hide('leo'), hide('dad'), wait(500), ...it('tent', 'kid', 'Shh! Nobody can see us!')],
    },
    home: 'Suggest two things: a bad one ("Let’s eat the soap!") and a good one. He may only say it to the good one.',
  },
  {
    id: 'try', say: 'Let me try!', when: 'you want to do it, too', pic: 'sticker/lamp',
    a: {
      bg: 'bg/circus', cast: [leo(18, 'stand', 25), fr('taro')],
      before: tell('taro', 'Look! I can stand on one leg, with a ball on my nose!'),
      after: [look('leo', 'leo-do/nose'), sound('drum'), wait(900), ...tell('taro', 'Wow! You are better than me!', 'cheer'), sound('yay')],
    },
    b: {
      bg: 'bg/kitchen', cast: [leo(18, 'stand', 25), fr('pippo')],
      before: tell('pippo', 'Mix, mix, mix! Cooking is so hard!'),
      after: [look('leo', 'leo-do/cook'), wait(900), ...tell('pippo', 'Mmm! It is perfect! You are the chef now!', 'cheer')],
    },
    home: 'Do something very slowly: open a bottle, peel a banana. When he says it, let him, even if it takes long.',
  },
  {
    id: 'minute', say: 'Just a minute!', when: 'you are not ready', pic: 'train/clock',
    a: {
      bg: 'bg/bedroom', cast: [leo(18, 'leo-do/dress', 25), fr('mum', 84, { flip: true }), off(at('shoe', 'home/shoe', 18, 10, 42, { z: 9 }))],
      before: tell('mum', 'Leo! Come, please! We are late!'),
      after: [...tell('mum', 'Okay! I can wait!'), look('leo', 'stand'), show('shoe', 'top'), ...says('I am ready! Look!', 'jump', 'stand'), ...tell('mum', 'Ha ha! Your shoe is on your head!')],
    },
    b: {
      bg: 'bg/station', cast: [leo(12), at('train', 'train/engine', 48, 34, 78, { z: 3 }), fr('bruno'), off(at('teddy', 'sticker/teddy', 26, 15, 97))],
      before: [...tell('bruno', 'All aboard! The train is going!'), ...says('Oh no! Where is my teddy?')],
      after: [...tell('bruno', 'No problem! The train waits for teddy!', 'cheer'), show('teddy', 'left'), ...says('Here he is! Now we can go!', 'jump')],
    },
    home: 'Children hear this all day long. Now he may say it too. When he does, really wait for him.',
  },
  {
    id: 'show', say: 'Show me, please!', when: 'you want to see something', now: 'You want to see it!', pic: 'paint/ball-red',
    a: {
      bg: 'bg/playground', cast: [leo(), fr('tilly', 78), off(at('bug', 'sticker/ladybird', 60, 14, 74, { z: 7 }))],
      before: tell('tilly', 'I have something in my hand! It is a secret!'),
      after: [show('bug'), ...tell('tilly', 'Look! A little ladybird!', 'cheer'), go('bug', { x: 40, y: 20, size: 8, secs: 1.4 }), ...says('It can fly! Bye-bye!', 'wave')],
    },
    b: {
      bg: 'bg/livingroom', cast: [leo(), fr('nana'), off(at('photo', 'was:kids/sam-happy', 50, 27, 92))],
      before: tell('nana', 'I have an old photo! It is your dad!'),
      after: [show('photo'), ...tell('nana', 'He was five!', 'laugh'), ...says('Ha ha! Dad was so small!', 'leo-is/laugh')],
    },
    home: 'Hide something small in your hand and look very happy. Then wait.',
  },
  {
    id: 'mine', say: 'That is mine!', when: 'something is yours', now: 'It is yours!', pic: 'paint/hat-red',
    a: {
      bg: 'bg/park', cast: [leo(), at('dog', 'sticker/dog', 74, 26, 97, { flip: true }), at('ball', 'sticker/ball', 58, 14, 97, { z: 6 })],
      before: it('dog', 'bear', 'Woof! What a nice ball!'),
      after: [...it('dog', 'bear', 'Oh! Sorry! Here you are!'), go('ball', { x: 32, y: 97, secs: 0.6 }), ...says('We can play together!', 'jump'), { do: 'pose', who: 'dog', art: 'act/dog-jump', motion: 'bounce' }, wait(900)],
    },
    b: {
      bg: 'bg/hotel', cast: [leo(), fr('muffin'), at('sock', 'wash/sock', 68, 15, 72, { z: 7 })],
      before: tell('muffin', 'Oh! A beautiful sock! For me!', 'cheer'),
      after: [...tell('muffin', 'Really? Oh! I am sorry!', 'wow'), go('sock', { x: 34, y: 84, secs: 0.6 }), ...says('Phew! It smells! You can have it!', 'leo-is/laugh')],
    },
    home: 'Drink from his cup "by mistake". He says it, you say sorry. Better than pulling and crying, also with other children.',
  },
  {
    id: 'understand', say: 'I don’t understand!', when: 'somebody talks too fast', now: 'That was too fast!', pic: 'owl/think',
    a: {
      bg: 'bg/reef', cast: [leo(), fr('otto')],
      before: tell('otto', 'Blub, blub, blubbedi, blub?'),
      after: [...tell('otto', 'Oh! Sorry! I said: I like your shoes!', 'cheer'), ...says('Ha ha! Thank you!', 'leo-is/laugh')],
    },
    b: {
      bg: 'bg/street', cast: [leo(), fr('dilly'), off(at('ice', 'sticker/ice-cream', 48, 20, 96))],
      before: tell('dilly', 'Go left, then right, then left, then up, then down, then back!'),
      after: [...tell('dilly', 'Okay! Slowly! Look! There it is!'), show('ice'), ...says('Ice cream! Now I understand!', 'jump')],
    },
    home: 'Explain something in a much too difficult way, on purpose. A child who dares to say this learns faster at school.',
  },
  {
    id: 'guess', say: 'Guess what!', when: 'you have big news', pic: 'sticker/mouse',
    a: {
      bg: 'bg/garden', cast: [leo(), fr('mia', 80), off(at('dog', 'sticker/dog', 46, 22, 97))],
      before: says('I have news! Big, big news!', 'jump', 'stand'),
      after: [...tell('mia', 'What? Tell me!'), ...says('We have a new dog!', 'jump'), show('dog', 'left', 'bounce'), ...it('dog', 'bear', 'Woof! Hello!'), ...tell('mia', 'Oh! He is so sweet!', 'jump')],
    },
    b: {
      bg: 'bg/tunnel', cast: [leo(), fr('molly'), off(at('teddy', 'sticker/teddy', 50, 22, 60, { motion: 'float' }))],
      before: tell('molly', 'Hello, Leo! You look so happy!'),
      after: [...tell('molly', 'What? What is it?', 'wow'), ...says('My teddy can fly!', 'jump'), show('teddy', 'top'), ...tell('molly', 'Oh! I need new glasses!', 'wow')],
    },
    home: 'Begin one piece of news every evening with these words. Then it is his turn.',
  },
  {
    id: 'hurry', say: 'Hurry up!', when: 'somebody is too slow', pic: 'people/zippy-stand',
    a: {
      bg: 'bg/busstop', cast: [leo(12), at('bus', 'sticker/bus', 44, 32, 92, { z: 3 }), fr('toto', 104)],
      before: [...says('The bus is here! Where is Toto?'), go('toto', { x: 90, secs: 1.5 }), ...tell('toto', 'I am coming! One step! Two steps!')],
      after: [sound('whoosh'), go('toto', { x: 68, secs: 0.7 }), ...tell('toto', 'Puh! I was so fast! Did you see that?', 'cheer'), ...it('bus', 'hippo', 'Beep, beep! All in! Let’s go!')],
    },
    b: {
      bg: 'bg/racetrack', cast: [leo(10), fr('zippy', 34, { size: 24 })],
      before: tell('zippy', 'I am in a race! But this flower smells so good!'),
      after: [sound('whoosh'), go('zippy', { x: 128, secs: 0.9 }), ...hoot('Whoosh! And he wins!'), ...says('Wow! Go, Zippy, go!', 'jump')],
    },
    home: 'Be a snail on the way to the bath. He is the coach.',
  },
  {
    id: 'well', say: 'Well done!', when: 'somebody does something great', now: 'That was great!', pic: 'prop/medal',
    a: {
      bg: 'bg/sports', cast: [leo(), fr('ollie', 74), off(at('medal', 'prop/medal', 50, 18, 80))],
      before: tell('ollie', 'Look! I can jump over the big rock! Hop!', 'cheer'),
      after: [show('medal', 'top'), go('medal', { x: 66, y: 82, size: 13 }), ...tell('ollie', 'For me? Thank you! Now you!', 'cheer')],
    },
    b: {
      bg: 'bg/artroom', cast: [leo(), fr('drago'), off(at('pic', 'leo-as/lion', 50, 27, 92)), ...hearts(3, 68)],
      before: [...tell('drago', 'I painted you! Look!'), show('pic')],
      after: [...showHearts(3), ...tell('drago', 'Oh! You are so nice!', 'cheer'), ...says('Roar! I look like a lion!', 'leo-is/laugh')],
    },
    home: 'Let him praise you: for the parked car, for the fried egg. Praise in both directions makes a warm talk.',
  },
  /* ---------- Days 51 to 60 ---------- */
  {
    id: 'cold', say: 'I am cold!', when: 'you are not warm', now: 'Brrr! You are not warm!', pic: 'leo-is/cold',
    a: {
      bg: 'bg/snow', cast: [leo(18, 'leo-is/cold', 25), fr('pingo'), off(at('blanket', 'cure/blanket', 50, 24, 97))],
      before: tell('pingo', 'What a beautiful, warm day! Do you want an ice cream?', 'cheer'),
      after: [...tell('pingo', 'Cold? Oh! You have no feathers! Poor boy!', 'wow'), show('blanket'), go('blanket', { x: 20, y: 97, secs: 0.5 }), ...says('Ahh! Now I am warm!', 'jump')],
    },
    b: {
      bg: 'bg/bedroom', cast: [leo(18, 'leo-is/cold', 25), fr('mum'), ...hearts(3, 40)],
      before: [night, sound('whoosh'), ...tell('mum', 'Oh! The window is open!')],
      after: [go('mum', { x: 44, secs: 0.8 }), ...tell('mum', 'Come here! I have a big, warm hug for you!'), ...showHearts(3), ...says('Mmm! Don’t stop!', 'leo-is/happy')],
    },
    home: 'Open the fridge together and stand in front of it. Only when he says it does the door close, and he gets a hug.',
  },
  {
    id: 'first', say: 'You first!', when: 'you don’t want to start', pic: 'icon/you',
    a: {
      bg: 'bg/playground', cast: [leo(), fr('tilly')],
      before: tell('tilly', 'Look at the big slide! It is so high! Who goes down?'),
      after: [...tell('tilly', 'Me? Okay! One, two, three! Wheee!', 'cheer'), sound('whoosh'), go('tilly', { x: 50, y: 97, secs: 0.8 }), ...tell('tilly', 'That was great! And now you!', 'cheer'), ...says('Yippee!', 'jump')],
    },
    b: {
      bg: 'bg/cave', cast: [leo(), fr('taro'), off(at('sissi', 'people/sissi-cheer', 88, 24, 70, { z: 3 }))],
      before: tell('taro', 'Hmm! It is dark in there! Who goes in?'),
      after: [...tell('taro', 'Me? Of course! I am a big, strong tiger!'), show('sissi', 'top'), ...it('sissi', 'spider', 'Hello! Do you want a sweater?'), ...tell('taro', 'Aaah! Mummy!', 'wow'), go('taro', { x: 130, secs: 0.6 })],
    },
    home: 'At every door today: stand still, bow, and wait. When he says it, go through like a king.',
  },
  {
    id: 'bless', say: 'Bless you!', when: 'somebody sneezes', pic: 'people/puffy-wow',
    a: {
      bg: 'bg/desert', cast: [leo(20), fr('ella')],
      before: tell('ella', 'My long nose! It tickles! Ah! Ah! Ah! Tschoo!', 'wow'),
      after: [...tell('ella', 'Thank you! You are so nice! Oh! Here comes one more! Ah! Ah! Tschoo!', 'wow'), sound('whoosh'), go('leo', { x: -40, y: 40, secs: 0.7 }), ...tell('ella', 'Oops! Where are you?')],
    },
    b: {
      bg: 'bg/library', cast: [leo(), fr('kobi')],
      before: tell('kobi', 'Shh! The books are sleeping! Ah! Ah! Tschoo!', 'wow'),
      after: [...tell('kobi', 'Shh! Thank you! Oh no! Now they are all awake!', 'wow'), ...says('Good morning, books!', 'wave')],
    },
    home: 'Sneeze like an elephant, a mouse and a lion. After every sneeze he says it, and you say: "Thank you!"',
  },
  {
    id: 'made', say: 'Look what I made!', when: 'you made something nice', pic: 'paint/house-red',
    a: {
      bg: 'bg/snow', cast: [leo(18, 'leo-do/snowman', 27), fr('zuri'), off(at('snowman', 'prop/snowman', 52, 28, 97))],
      before: tell('zuri', 'Brrr! What are you doing there in the snow?'),
      after: [look('leo', 'point'), show('snowman'), ...tell('zuri', 'Wow! He looks real!', 'cheer'), ...it('snowman', 'dad', 'Hello! Can I have your hat, please?'), ...tell('zuri', 'Aaah! He can talk!', 'wow')],
    },
    b: {
      bg: 'bg/livingroom', cast: [leo(18, 'leo-do/play', 25), fr('dad'), off(at('tower', 'film/tower', 50, 28, 97))],
      before: tell('dad', 'It is so quiet here! What are you doing?'),
      after: [look('leo', 'point'), show('tower'), ...tell('dad', 'A tower! It is bigger than me! Did you do that alone?'), ...says('Yes! It is a hotel for ants!', 'jump')],
    },
    home: 'Hang up one picture or keep one tower today. He shows it to everybody who comes in, with these words.',
  },
  {
    id: 'accident', say: 'It was an accident!', when: 'you did not want that', now: 'Oops! You did not want that!', pic: 'film/milk2',
    a: {
      bg: 'bg/kitchen', cast: [leo(), fr('mum'), at('milk', 'film/milk2', 50, 24, 97), off(at('luna', 'people/luna-stand', 34, 20, 97))],
      before: tell('mum', 'Oh! The milk! What happened here?'),
      after: [...tell('mum', 'Don’t worry! We can clean it together!'), show('luna', 'left'), ...it('luna', 'cat', 'Stop! Don’t clean it! Slurp! Slurp!'), hide('milk'), ...says('Thank you, Luna!', 'jump')],
    },
    b: {
      bg: 'bg/livingroom', cast: [leo(), fr('nana'), at('vase', 'prop/vase', 56, 17, 97), off(at('ball', 'sticker/ball', 44, 12, 97))],
      before: [show('ball', 'left'), sound('crack'), hide('vase'), ...tell('nana', 'Crash! What was that? My vase!')],
      after: [...tell('nana', 'Really? Come here! I will tell you a secret! I never liked that vase!'), look('nana', 'laugh'), ...says('Ha ha! Sorry, Nana!', 'jump')],
    },
    home: 'Things fall down every day. First you say it yourself: "Oops! It was an accident!" Then you clean it together.',
  },
  {
    id: 'later', say: 'See you later!', when: 'it is time for goodbye', pic: 'people/coco-cheer',
    a: {
      bg: 'bg/lake', cast: [leo(), fr('coco')],
      before: tell('coco', 'I must go home! My bath is ready!'),
      after: [...tell('coco', 'See you later, alligator! Now you say: In a while, crocodile!', 'cheer'), ...says('In a while, crocodile!', 'wave'), go('coco', { x: 130, secs: 1 })],
    },
    b: {
      bg: 'bg/busstop', cast: [leo(16, 'leo-do/bye', 25), fr('dad'), at('bus', 'sticker/bus', 50, 32, 90, { z: 3 }), off(at('bag', 'prop/lunch-green', 50, 13, 97))],
      before: tell('dad', 'Here is your bus! Have a nice day at school!'),
      after: [...tell('dad', 'Bye, bye! Oh! Wait! Your lunch box!'), show('bag', 'right'), ...says('Thank you, Papa! See you later! Again!', 'wave')],
    },
    home: 'The rhyme is for every goodbye: "See you later, alligator!" "In a while, crocodile!"',
  },
  {
    id: 'course', say: 'Of course!', when: 'a friend asks for something', pic: 'icon/yes',
    a: {
      bg: 'bg/garden', cast: [leo(), fr('lolly'), at('cookies', 'food/cookies', 48, 20, 97), ...many(3, (i) => off(at(`bunny${i}`, 'sticker/bunny', 38 + i * 12, 13, 97, { z: 7 })))],
      before: tell('lolly', 'Mmm! Cookies! Can I have one, please?'),
      after: [...tell('lolly', 'Thank you! And can my sisters have one, too?', 'cheer'), show('bunny0'), show('bunny1'), show('bunny2'), hide('cookies'), ...says('Oh! So many sisters!', 'leo-is/laugh')],
    },
    b: {
      bg: 'bg/palace', cast: [leo(), fr('rory'), off(at('crown', 'sticker/crown', 16, 14, 52, { z: 8 }))],
      before: tell('rory', 'My crown is on the lamp! Can you help me, please?'),
      after: [look('leo', 'leo-do/climb'), sound('whoosh'), wait(700), look('leo', 'jump'), show('crown', 'top'), ...tell('rory', 'Bravo! You look like a king! Keep it for one day!', 'cheer')],
    },
    home: 'Ask him for small favours all day: "Can you bring me the spoon, please?" He answers like a gentleman.',
  },
  {
    id: 'favourite', say: 'This is my favourite!', when: 'you love one thing the most', pic: 'paint/shirt-blue',
    a: {
      bg: 'bg/classroom', cast: [leo(), fr('rosie'), at('car', 'sticker/car', 40, 13, 97), at('train', 'sticker/train', 54, 14, 97), at('teddy', 'sticker/teddy', 67, 15, 97)],
      before: tell('rosie', 'So many toys! Tell us! Which one do you love?'),
      after: [go('teddy', { x: 27, size: 18, secs: 0.6 }), ...it('teddy', 'bear', 'And you are my favourite boy!'), ...tell('rosie', 'Oh! How sweet!')],
    },
    b: {
      bg: 'bg/bakery', cast: [leo(), fr('pippo'), at('pizza', 'food/pizza', 38, 16, 97), at('soup', 'food/soup', 52, 16, 97), at('cake', 'prop/bigcake', 67, 19, 97)],
      before: tell('pippo', 'Pizza! Soup! Or this very, very big cake?'),
      after: [go('cake', { x: 34, size: 27, secs: 0.6 }), ...tell('pippo', 'All of it? Okay! But one piece is for me!', 'wow'), ...says('Yummy!', 'leo-is/happy')],
    },
    home: 'Before going to sleep: his favourite toy, your favourite song, his favourite moment of the day.',
  },
  {
    id: 'called', say: 'What is this called?', when: 'you don’t know the word', pic: 'museum/egg',
    a: {
      bg: 'bg/farm', cast: [leo(), fr('nana'), off(at('tree', 'food/broccoli', 50, 20, 97))],
      before: [...tell('nana', 'I have something from my garden! Look!'), show('tree')],
      after: [...tell('nana', 'This is broccoli! It is a little tree that you can eat!'), ...says('Yum! Now I am a giraffe!', 'jump')],
    },
    b: {
      bg: 'bg/witchkitchen', cast: [leo(), fr('wilma'), off(at('pet', 'monster/green', 52, 20, 97))],
      before: [...tell('wilma', 'Hee, hee! Do you want to see my pet?', 'cheer'), show('pet')],
      after: [...tell('wilma', 'Hmm! I don’t know! I made it yesterday! Its name is Bob!'), ...it('pet', 'monster', 'Hello! I am Bob!'), ...says('Hello, Bob!', 'wave')],
    },
    home: 'His most important question of all: with it he learns new words by himself, wherever he is. Answer it every time.',
  },
  {
    id: 'sleep', say: 'Sleep well!', when: 'somebody goes to bed', pic: 'icon/night',
    a: {
      bg: 'bg/nighttent', cast: [leo(), fr('bruno')],
      before: tell('bruno', 'Yaaawn! Winter is coming! I will sleep until spring!'),
      after: [...tell('bruno', 'Thank you! See you in three months!', 'cheer'), sound('snore'), ...says('Three months? And who eats his breakfast?', 'leo-is/laugh')],
    },
    b: {
      bg: 'bg/gianthouse', cast: [leo(), fr('hugo', 82)],
      before: tell('hugo', 'I am so tired! I played with you all day!'),
      after: [...tell('hugo', 'You, too, my little friend!'), look('hugo', 'people/hugo-sleep'), sound('snore'), ...says('Shh! Good night, Hugo!', 'leo-do/quiet')],
    },
    home: 'Every evening, every teddy gets it, one after the other. And at the very end, you.',
  },
];

/** in the order of the days: the first one belongs to Day 1 */
export const MAGIC: Magic[] = Object.keys(TODAY).map((id) => WORDS.find((m) => m.id === id)!);
export const magicById = (id: string) => MAGIC.find((m) => m.id === id);
/** the magic words of a day */
export const magicOf = (n: number): Magic | undefined => MAGIC[n - 1];
export const dayOf = (m: Magic) => MAGIC.indexOf(m) + 1;

/** `day`: the scene of its lesson; `a`, `b`: the same words in another place */
export type Which = 'day' | 'a' | 'b';
const sceneOf = (m: Magic, which: Which): Spell => (which === 'day' ? TODAY[m.id] : m[which]);

const cap = (t: string) => t[0].toUpperCase() + t.slice(1);
/** the first time he hears when people say it, and Leo says it: "When you need help, say:" */
export const whenLine = (m: Magic) => `When ${m.when}, say:`;
/** then it is his turn: "You need help! What do you say?" */
export const nowLine = (m: Magic) => `${m.now ?? `${cap(m.when)}!`} What do you say?`;

/**
 * The words as a little scene: Hoot says what comes, something happens, he says his words, and they make something happen.
 * new: in their lesson. First Leo says them before him, then something else happens in the same place, and he has to know them.
 * again: does he remember them on a later day? play: he tapped the picture on the start page.
 */
export function spellStory(m: Magic, which: Which, how: 'new' | 'again' | 'play'): SceneStory {
  const s = sceneOf(m, which), text = s.say ?? m.say, then = which === 'day' && how !== 'again' ? TODAY[m.id].then : undefined;
  return {
    title: m.say, bg: s.bg, cast: LEO_MUM, actors: s.cast,
    spell: { text, when: m.when, first: how === 'new', aloud: how === 'play' },
    beats: [
      ...(how === 'play' ? [] : hoot(SPELL[how])),
      ...s.before, { do: 'spell', id: m.id, text, how: how === 'play' ? 'now' : how, ask: how === 'new' ? whenLine(m) : nowLine(m) }, ...s.after,
      ...(then ? [{ do: 'watch' } as Beat, ...then.before, { do: 'spell', id: m.id, text, how: 'now', ask: nowLine(m) } as Beat, ...then.after] : []),
    ],
  };
}

/* ---------- which ones come back, and where ---------- */
type Known = Record<string, { n: number; at: number }>;
/** family and everyday places are never new for him */
const HOME = ['mum', 'dad', 'nana', 'gpa', 'park', 'kitchen', 'livingroom', 'bedroom', 'garden', 'street', 'playground', 'classroom'];
const inside = (s: Spell) => [s.bg.split('/')[1], ...s.cast.filter((x) => x.art.startsWith('people/')).map((x) => x.art.slice(7).split('-')[0])].filter((x) => x !== 'leo' && !HOME.includes(x));
/** the day on which he goes to a place or meets somebody for the first time */
const FIRST: Record<string, number> = {};
MAGIC.forEach((m, i) => inside(TODAY[m.id]).forEach((x) => { FIRST[x] ??= i + 1; }));
/** the scenes that he can understand on day `n`: nobody and no place in them is new for him */
export function placesOf(m: Magic, n: number): Which[] {
  const other = (['a', 'b'] as const).filter((w) => m[w].bg !== TODAY[m.id].bg && inside(m[w]).every((x) => (FIRST[x] ?? 99) < n));
  return dayOf(m) < n ? ['day', ...other] : other;
}
/** where they come back on day `n`: the first time in the scene he knows, then somewhere else */
export function placeOf(m: Magic, known: Known, n: number): Which | undefined {
  const all = placesOf(m, n), other = all.filter((w) => w !== 'day');
  if (all[0] === 'day' && (!known[m.id]?.n || !other.length)) return 'day';
  // not by chance: the start page loads it before the lesson begins
  return other[(n + (known[m.id]?.n ?? 0)) % other.length];
}
/** days until he is asked again: every time he remembers it, the break gets longer */
const BREAK = [0.5, 2, 5, 10, 20, 40];
/** the ones that wait the longest for their turn come first */
export function dueMagic(known: Known, now = Date.now()): Magic[] {
  const due = (m: Magic) => (now - known[m.id].at) / 864e5 / BREAK[Math.min(known[m.id].n, BREAK.length - 1)];
  return MAGIC.filter((m) => known[m.id]).sort((a, b) => due(b) - due(a));
}

/** words of an earlier day that he has never met: he played that day before the words were there, or he skipped them */
export const lateMagic = (known: Known, n: number): Magic | undefined => MAGIC.slice(0, n - 1).find((m) => !known[m.id]);

/** every line that is spoken in these scenes, for scripts/voice.ts */
export function magicLines(): [string, Voice][] {
  const out: [string, Voice][] = Object.values(SPELL).map((t) => [t, 'hoot']);
  for (const m of MAGIC) {
    out.push([whenLine(m), 'hoot'], [nowLine(m), 'hoot']);
    for (const w of ['day', 'a', 'b'] as const) {
      for (const b of spellStory(m, w, 'new').beats) {
        if (b.do === 'say' && b.text) out.push([b.text, b.voice]);
        if (b.do === 'spell') out.push([b.text, 'kid']);
      }
    }
  }
  return out;
}
