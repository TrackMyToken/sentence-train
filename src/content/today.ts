import { at, clap, fr, go, halt, hearts, hide, hoot, it, leo, look, many, off, says, show, showHearts, sound, spell, tell, turn, wait, with_, type Spell } from './stage';
import type { Beat } from './types';

/*
 * The magic words of every day, in the order of the days: the first ones belong to Day 1, the next ones to Day 2, …
 * Everything in a lesson belongs together, so each of these scenes happens in the place of the day, with the friend of the day
 * and with the things and sentences he learns there (Day 2 "This is a…": Grandpa has a surprise, "What is this?" "This is a robot!").
 *
 * The words come twice in the same scene: first Leo says them before him, then something else happens (`then`), and he has to know them.
 */
export interface Today extends Spell { then?: { before: Beat[]; after: Beat[] } }

export const TODAY: Record<string, Today> = {
  /* ---------- Days 1 to 10 ---------- */
  come: { // I see a…
    bg: 'bg/park', cast: [leo(), fr('mum', 91, { flip: true }), at('dog', 'sticker/dog', 58, 9, 70), off(at('cow', 'sticker/cow', 72, 10, 67))],
    before: [...tell('mum', 'Look, Leo! What do you see?'), ...says('I see a dog! It is far away!')],
    after: [look('dog', 'act/dog-run', { flip: true }), go('dog', { x: 37, y: 98, size: 23, secs: 1.6 }), look('dog', 'sticker/dog', { flip: false }), ...it('dog', 'bear', 'Woof! Woof!'), ...says('Hello, dog!', 'jump', 'stand')],
    then: { before: [show('cow'), ...says('And I see a cow!')], after: [go('cow', { x: 63, y: 97, size: 27, secs: 1.8 }), ...it('cow', 'mammoth', 'Moo! Here I am!'), ...says('Ha ha! Hello, cow!', 'leo-is/laugh')] },
  },
  what: { // This is a…
    bg: 'bg/playroom', cast: [leo(), fr('gpa'), at('box', 'sticker/gift-closed', 52, 24, 97, { motion: 'wiggle' }), off(at('robot', 'sticker/robot', 52, 20, 76, { z: 5 })), off(at('drum', 'sticker/drum', 52, 20, 76, { z: 5 }))],
    before: tell('gpa', 'Look, Leo! I have something for you!'),
    after: [turn('box', 'sticker/gift-open'), show('robot', 'pop', 'bob'), ...tell('gpa', 'This is a robot!', 'laugh'), ...it('robot', 'robot', 'Beep, beep! Hello, Leo!')],
    then: { before: [go('robot', { x: 32, y: 98, size: 15, secs: 0.6 }), turn('box', 'sticker/gift-closed'), ...tell('gpa', 'And here is one more!')], after: [turn('box', 'sticker/gift-open'), show('drum', 'pop', 'bounce'), ...tell('gpa', 'This is a drum!', 'laugh'), sound('drum'), wait(300), sound('drum'), ...says('Boom, boom, boom!', 'jump')] },
  },
  help: { // It is big! It is small!
    bg: 'bg/zoo', cast: [leo(), fr('mia', 90), at('tree', 'sticker/tree', 48, 44, 97, { z: 3 }), at('ball', 'sticker/ball', 48, 11, 60, { z: 5 }), off(at('gir', 'sticker/giraffe', 68, 36, 97, { z: 4 })), at('rock', 'home/rock', 40, 15, 99, { z: 6 }), off(at('mouse', 'sticker/mouse', 52, 12, 98, { z: 7 }))],
    before: says('Oh no! My ball! It is up in the tree!'),
    after: [show('gir', 'right'), ...tell('mia', 'Look! A giraffe! It is big!', 'laugh'), go('ball', { x: 29, y: 97, secs: 0.8 }), ...says('My ball! Thank you, giraffe!', 'jump', 'stand')],
    then: { before: [go('ball', { x: 40, y: 98, size: 8, secs: 0.6 }), hide('ball'), ...says('Oh no! Now it is under the rock!')], after: [show('mouse', 'right'), ...tell('mia', 'A mouse! It is small!', 'laugh'), show('ball'), go('ball', { x: 29, y: 97, size: 11, secs: 0.6 }), ...says('Thank you, little mouse!', 'jump')] },
  },
  thanks: { // Party time!
    bg: 'bg/party', cast: [leo(), fr('dad'), off(at('gift', 'sticker/gift-closed', 64, 21, 95)), off(at('crown', 'sticker/crown', 14, 13, 67, { z: 8 })), off(at('balloon', 'sticker/balloon-red', 66, 17, 74, { z: 7 }))],
    before: [show('gift'), ...tell('dad', 'Happy birthday, Leo! This is for you!', 'cheer'), go('gift', { x: 38 })],
    after: [turn('gift', 'sticker/gift-open'), show('crown', 'top'), ...tell('dad', 'You are welcome! It is a crown!', 'laugh'), ...says('This is a crown! I am a king!', 'stand')],
    then: { before: [show('balloon'), ...tell('dad', 'And here is a big red balloon!'), go('balloon', { x: 27, y: 68 })], after: [go('balloon', { y: 48, secs: 1.6 }, with_), go('crown', { y: 48, secs: 1.6 }, with_), go('leo', { y: 78, secs: 1.6 }), ...tell('dad', 'You are welcome! Oh! Not so high!', 'laugh')] },
  },
  made: { // The ball is red
    bg: 'bg/artroom', cast: [leo(19, 'leo-do/paint', 28), fr('rosie'), off(at('house', 'paint/house-red', 54, 25, 97)), off(at('boat', 'paint/boat-blue', 54, 25, 97))],
    before: tell('rosie', 'Hello, Leo! What are you painting?'),
    after: [look('leo', 'point'), show('house'), ...tell('rosie', 'Wow! The house is red! It is beautiful!', 'laugh')],
    then: { before: [hide('house'), look('leo', 'leo-do/paint'), ...tell('rosie', 'One more picture, please!'), wait(500)], after: [look('leo', 'people/leo-stand-blue'), show('boat'), ...tell('rosie', 'The boat is blue! And you are blue, too!', 'laugh'), ...says('Oops! I am blue!', 'people/leo-stand-blue')] },
  },
  look: { // I am happy
    bg: 'bg/circus', cast: [leo(18, 'stand', 24), fr('momo', 80, { art: 'people/momo-eat', size: 26 })],
    before: [...it('momo', 'monkey', 'Mmm! My banana!'), ...says('Momo! I am happy! And I can do this!')],
    after: [look('leo', 'leo-do/oneleg'), ...tell('momo', 'Wow! On one leg! Super, Leo!', 'jump'), clap(5)],
    then: { before: [look('leo', 'stand'), look('momo', 'people/momo-eat'), ...it('momo', 'monkey', 'And now, one more banana!')], after: [...says('Grrr! I am angry!', 'leo-is/angry'), ...tell('momo', 'Eek! I am scared!', 'sad', 'sad'), ...says('Ha ha! No! I am happy!', 'leo-is/laugh')] },
  },
  okay: { // He is… She is…
    bg: 'bg/playground', cast: [leo(), fr('nana', 90), at('sam', 'kids/sam-happy', 54, 24, 97), off(at('zoe', 'kids/zoe-sad', 54, 24, 97)), off(at('ball', 'sticker/ball', 40, 13, 98, { z: 7 }))],
    before: [sound('drum'), turn('sam', 'kids/sam-sad'), ...tell('nana', 'Ouch! Look at Sam! He is sad!')],
    after: [turn('sam', 'kids/sam-happy'), ...tell('nana', 'He is happy now! You are a good friend!', 'laugh')],
    then: { before: [hide('sam'), show('zoe'), ...tell('nana', 'And look at Zoe! She is sad!')], after: [...it('zoe', 'girl', 'My ball is gone!'), show('ball', 'left'), turn('zoe', 'kids/zoe-happy'), ...it('zoe', 'girl', 'My ball! Thank you, Leo!')] },
  },
  go: { // the train trip
    bg: 'bg/station', cast: [at('engine', 'train/engine', 25, 31, 97), at('wagon', 'train/wagon-blue', 56, 29, 97), leo(55, 'wave', 16), fr('bruno', 88)].map((a) => (a.id === 'leo' ? { ...a, y: 85, z: 3 } : a)),
    before: tell('bruno', 'Hello, Leo! The train is ready! Are you ready?'),
    after: [sound('bell'), go('engine', { x: -80, secs: 1.8 }, with_), go('wagon', { x: -49, secs: 1.8 }, with_), go('leo', { x: -50, secs: 1.8 }), ...tell('bruno', 'Oh! Wait! I am the driver!', 'wow')],
    then: { before: [go('engine', { x: 25, secs: 1.4 }, with_), go('wagon', { x: 56, secs: 1.4 }, with_), go('leo', { x: 55, secs: 1.4 }), go('bruno', { x: 30, y: 82, size: 17, secs: 0.8 }), ...tell('bruno', 'Now I am in, too!', 'cheer')], after: [sound('bell'), go('engine', { x: -80, secs: 2 }, with_), go('bruno', { x: -75, secs: 2 }, with_), go('wagon', { x: -49, secs: 2 }, with_), go('leo', { x: -50, secs: 2 }), ...hoot('Choo, choo! Bye-bye!')] },
  },
  ready: { // The dog is running
    bg: 'bg/sports', cast: [leo(10), fr('kiki', 89), at('dog', 'do/dog', 57, 18, 77, { z: 3 }), at('bunny', 'sticker/bunny', 44, 15, 87, { z: 4 }), at('snail', 'sticker/snail', 31, 14, 98), off(at('ele', 'do/elephant', 46, 27, 88, { z: 3 }))],
    before: tell('kiki', 'The big race! You start it, please!'),
    after: [look('dog', 'act/dog-run'), sound('whoosh'), go('dog', { x: 130, secs: 1.4 }, with_), go('bunny', { x: 130, secs: 1.8 }), ...says('The dog is running!', 'jump', 'stand'), ...it('snail', 'mouse', 'Hey! Wait for me!')],
    then: { before: [show('ele'), ...tell('kiki', 'And now, the elephant and the snail!')], after: [look('ele', 'act/elephant-run'), sound('drum'), go('ele', { x: 135, secs: 1.8 }, with_), go('snail', { x: 36, secs: 1.8 }), ...says('The elephant is running! Run, little snail!', 'jump')] },
  },
  again: { // They are dancing
    bg: 'bg/disco', cast: [leo(), fr('polly', 89), at('ele', 'act/elephant-dance', 58, 28, 97), off(at('cat', 'act/cat-dance', 36, 19, 97)), off(at('dog', 'act/dog-dance', 73, 18, 90, { z: 3 }))],
    before: [clap(5), look('ele', 'do/elephant'), ...says('Ha ha! That was so funny!', 'leo-is/laugh')],
    after: [look('ele', 'act/elephant-dance'), show('cat'), look('leo', 'leo-do/dance'), clap(8), ...tell('polly', 'They are dancing! Boom, boom!', 'cheer')],
    then: { before: [look('ele', 'do/elephant'), look('cat', 'do/cat'), look('leo', 'stand'), ...tell('polly', 'Phew! The music is over!')], after: [look('ele', 'act/elephant-jump', { motion: 'bounce' }), look('cat', 'act/cat-jump', { motion: 'bounce' }), show('dog'), look('leo', 'jump'), clap(8), ...says('They are jumping!', 'jump')] },
  },
  /* ---------- Days 11 to 20 ---------- */
  more: { // The boy is eating an apple
    bg: 'bg/kitchen', cast: [leo(13), fr('pippo'), off(at('c0', 'sticker/cookie', 40, 15)), ...many(6, (i) => off(at(`c${i + 1}`, 'sticker/cookie', [53, 66, 46, 60, 53, 50][i], 15, [96, 96, 76, 76, 57, 38][i])))],
    before: [show('c0'), ...tell('pippo', 'Here is a cookie for you!')],
    after: [show('c1', 'top'), ...tell('pippo', 'Okay! One more!'), ...says('Yummy!', 'jump', 'stand')],
    then: { before: tell('pippo', 'Do you like my cookies?'), after: [...tell('pippo', 'Okay! One more! And one more! And one more!', 'cheer'), ...many(5, () => at('', '', 0, 0)).map((_, i): Beat => show(`c${i + 2}`, 'top')), ...says('Oh! That is a cookie house!', 'leo-is/laugh')] },
  },
  open: { // the treasure hunt
    bg: 'bg/beach', cast: [leo(), fr('coco'), at('chest', 'prop/chest', 52, 27, 97), off(at('key', 'home/key', 72, 10, 74, { z: 6 })), ...many(3, (i) => off(at(`ban${i}`, 'sticker/banana', 43 + i * 9, 12, [70, 62, 70][i], { z: 6 }))), off(at('bottle', 'school/bottle', 52, 15, 97))],
    before: tell('coco', 'My treasure! And I have the key!', 'cheer'),
    after: [show('key'), go('key', { x: 52, y: 88, size: 6 }), hide('key'), turn('chest', 'prop/chest-open'), show('ban0'), show('ban1'), show('ban2'), ...tell('coco', 'Bananas! The best treasure!', 'cheer')],
    then: { before: [hide('ban0'), hide('ban1'), hide('ban2'), hide('chest'), show('bottle', 'left'), ...tell('coco', 'Look! A bottle from the sea!')], after: [go('bottle', { x: 72, y: 82, secs: 0.6 }), sound('crack'), ...tell('coco', 'Pop! It says: Hello, Leo!', 'cheer'), ...says('For me? Wow!', 'jump')] },
  },
  no: { // I like… I don't like…
    bg: 'bg/street', cast: [leo(), fr('lolly'), at('ice', 'sticker/ice-cream', 54, 20, 97, { z: 3 }), at('fish', 'paint/fish-green', 54, 17, 78), off(at('soup', 'food/soup', 54, 26, 97)), off(at('sock', 'wash/sock', 54, 15, 74, { z: 5 }))],
    before: tell('lolly', 'Fish ice cream! Do you want some?', 'cheer'),
    after: [...it('fish', 'mouse', 'Phew! Thank you, Leo!'), go('fish', { x: 60, y: -20, secs: 0.8 }), turn('ice', 'food/icecream'), ...tell('lolly', 'No? Okay! This is strawberry!'), go('ice', { x: 34, y: 86 }), ...says('Yummy! I like ice cream!', 'jump', 'stand')],
    then: { before: [hide('ice'), show('soup'), show('sock', 'top'), ...tell('lolly', 'And now, sock soup! Do you want some?', 'cheer')], after: [...tell('lolly', 'No? Then I eat it! Slurp! Yummy!', 'cheer'), ...says('Yuck! I don’t like socks! Ha ha!', 'leo-is/laugh')] },
  },
  metoo: { // He likes…
    bg: 'bg/farm', cast: [leo(), fr('gus'), off(at('c1', 'food/carrot', 68, 14, 76, { z: 6 })), off(at('c2', 'food/carrot', 31, 14, 76, { z: 7 })), ...many(3, (i) => off(at(`b${i}`, 'sticker/bunny', 40 + i * 14, 16, 97, { z: 7 })))],
    before: [show('c1'), ...tell('gus', 'I like carrots! Crunch, crunch!', 'cheer')],
    after: [show('c2', 'top'), ...tell('gus', 'Then this one is for you!'), ...says('Crunch! Yummy!', 'jump', 'stand')],
    then: { before: [hide('c1'), hide('c2'), ...tell('gus', 'Now I am so hungry! I want cheese!')], after: [show('b0'), ...it('b0', 'bunny', 'Me too!'), show('b1'), ...it('b1', 'mouse', 'Me too!'), show('b2'), ...it('b2', 'girl', 'Me too!'), ...tell('gus', 'Oh dear! So many hungry friends!', 'wow')] },
  },
  can: { // I can… I can't…
    bg: 'bg/hero', cast: [leo(16), at('car', 'paint/car-blue', 48, 29, 97), fr('zoom')],
    before: tell('zoom', 'This car is so heavy! I can’t lift it! Do you need help?'),
    after: [hide('car'), look('leo', 'leo-do/lift'), go('leo', { x: 34, size: 34, secs: 0.6 }), sound('drum'), ...tell('zoom', 'Wow! You are so strong!', 'cheer')],
    then: { before: [look('leo', 'stand'), go('leo', { x: 24, size: 24, secs: 0.4 }), ...tell('zoom', 'And now, stand on one leg! Do you need help?')], after: [look('leo', 'leo-do/oneleg'), wait(900), ...tell('zoom', 'Super! You are a superhero, too!', 'cheer'), sound('yay')] },
  },
  hungry: { // the campfire night
    bg: 'bg/camp', cast: [leo(), fr('rocky'), at('fire', 'prop/campfire', 51, 24, 97), off(at('m', 'prop/marshmallow', 66, 15, 74, { z: 7 })), off(at('pizza', 'food/pizza', 51, 27, 70, { z: 7 }))],
    before: [sound('drum'), ...tell('rocky', 'Shh! What is that noise? Is it a bear?', 'wow'), ...says('No! It is my tummy!', 'leo-is/laugh', 'stand')],
    after: [show('m'), ...tell('rocky', 'Ha ha! Here is a marshmallow!', 'cheer'), go('m', { x: 31, y: 80 }), ...says('Mmm! I like marshmallows!', 'jump', 'stand')],
    then: { before: [hide('m'), sound('drum'), ...tell('rocky', 'Oh! Your tummy again?')], after: [show('pizza', 'top'), ...tell('rocky', 'Here is a very big pizza!', 'cheer'), ...says('Wow! Come, Rocky! Eat with me!', 'jump')] },
  },
  where: { // on, in, under
    bg: 'bg/bedroom', cast: [leo(16, 'leo-do/search', 25), fr('tilly', 89), at('box', 'home/box', 54, 30, 98, { z: 5, motion: 'wiggle' }), off(at('cat', 'sticker/cat', 54, 19, 84, { z: 4 })), off(at('till', 'people/tilly-cheer', 54, 17, 86, { z: 4 }))],
    before: [...it('box', 'cat', 'Meow! Meow!'), ...says('Kitty? My little cat?', 'leo-do/search')],
    after: [show('cat'), go('cat', { y: 66, secs: 0.35 }), ...it('cat', 'cat', 'Meow! Here I am!'), ...says('The cat is in the box!', 'jump', 'stand')],
    then: { before: [go('cat', { x: 34, y: 98, size: 17, secs: 0.6 }), hide('tilly'), look('leo', 'leo-do/search'), ...it('box', 'mouse', 'Hee hee! And now find me!')], after: [show('till'), go('till', { y: 66, secs: 0.35 }), ...it('till', 'mouse', 'Here I am!'), ...says('Tilly is in the box, too!', 'jump')] },
  },
  play: { // next to, behind
    bg: 'bg/forest', cast: [leo(), fr('fern', 90), at('tree', 'sticker/tree', 55, 42, 97, { z: 4 }), at('bear', 'sticker/bear', 67, 24, 95, { z: 3 }), off(at('ball', 'sticker/ball', 32, 13, 98, { z: 7 })), off(at('bunny', 'sticker/bunny', 74, 16, 98, { z: 6 }))],
    before: tell('fern', 'Baby Bear is behind the tree! He is all alone!'),
    after: [go('bear', { x: 46, y: 99, secs: 0.7 }, with_), go('tree', { x: 62, secs: 0.7 }), ...it('bear', 'bear', 'Yes! Yes! Let’s play!'), show('ball', 'top', 'bounce'), look('leo', 'jump'), clap(5)],
    then: { before: [look('leo', 'stand'), show('bunny', 'right'), ...tell('fern', 'And look! A bunny is next to the tree!')], after: [...it('bunny', 'bunny', 'Yes, please! Hop, hop, hop!'), look('bunny', 'sticker/bunny', { motion: 'bounce' }), look('leo', 'jump'), clap(7), ...tell('fern', 'I want to play, too!', 'cheer')] },
  },
  idk: { // Where is the crown?
    bg: 'bg/castle', cast: [leo(), fr('hopper', 82), at('snail', 'sticker/snail', 82, 13, 61, { z: 6 }), off(at('crown', 'sticker/crown', 14, 13, 67, { z: 8 }))],
    before: tell('hopper', 'Leo! Where is my little snail?'),
    after: [...it('snail', 'mouse', 'Hello! I am up here!'), ...tell('hopper', 'Oh! You are on my hat!', 'wow'), ...says('Ha ha ha!', 'leo-is/laugh', 'stand')],
    then: { before: tell('hopper', 'And where is the king’s crown?'), after: [show('crown', 'top'), ...tell('hopper', 'Aha! It is on your head, Leo!', 'cheer'), ...says('Oh! It was me!', 'stand')] },
  },
  name: { // the alien's rocket
    bg: 'bg/space', cast: [leo(16, 'leo-do/astronaut', 25), fr('zib', 89), off(at('blip', 'monster/green', 54, 20, 97)), off(at('bloop', 'monster/orange', 41, 15, 98, { z: 6 }))],
    before: [sound('whoosh'), show('blip', 'top'), ...tell('zib', 'Oh! Who is that?', 'wow')],
    after: [...it('blip', 'monster', 'I am Blip! And what is your name?'), spell('name', 'I am Leo!', 'I am …!'), ...it('blip', 'monster', 'What a nice name! Hello, my friend!')],
    then: { before: [sound('whoosh'), show('bloop', 'top'), ...tell('zib', 'And one more!', 'cheer')], after: [...it('bloop', 'mouse', 'I am Bloop! Blip is my big brother!'), ...tell('zib', 'So many friends on the moon!', 'cheer')] },
  },
  /* ---------- Days 21 to 30 ---------- */
  wait: { // one duck, two ducks
    bg: 'bg/pond', cast: [leo(12), off(fr('dilly', 88)), ...many(3, (i) => at(`duck${i}`, 'sticker/duck', 66 - i * 16, 14, 97, { flip: true, motion: 'bob' }))],
    before: [go('duck0', { x: 90, secs: 15 }, with_), go('duck1', { x: 74, secs: 15 }, with_), go('duck2', { x: 58, secs: 15 }, with_), ...says('I see three ducks! They go for a walk!')],
    after: [halt('duck0'), halt('duck1'), halt('duck2'), look('duck2', 'sticker/duck', { flip: false }), ...it('duck2', 'duck', 'Quack! Come with us!'), look('duck2', 'sticker/duck', { flip: true })],
    then: { before: [go('duck0', { x: 120, secs: 11 }, with_), go('duck1', { x: 104, secs: 11 }, with_), go('duck2', { x: 88, secs: 11 }, with_), ...says('Oh! You are so fast!', 'leo-do/run')], after: [halt('duck0'), halt('duck1'), halt('duck2'), ...it('duck2', 'duck', 'Quack! Okay! We go slowly!'), look('leo', 'leo-as/duck'), go('duck0', { x: 150, secs: 2.6 }, with_), go('duck1', { x: 134, secs: 2.6 }, with_), go('duck2', { x: 118, secs: 2.6 }, with_), go('leo', { x: 76, secs: 2.6 }), ...says('Quack! Quack! I am a duck!', 'leo-as/duck')] },
  },
  show: { // a big red ball
    bg: 'bg/factory', cast: [leo(), fr('bolt', 89), at('machine', 'prop/machine', 58, 29, 97, { motion: 'wiggle' }), off(at('ball', 'paint/ball-red', 58, 10, 90, { z: 7 })), off(at('hat', 'paint/hat-yellow', 58, 9, 92, { z: 7 }))],
    before: tell('bolt', 'Beep! I have something in my machine! It is a secret!'),
    after: [sound('beep'), show('ball'), go('ball', { x: 35, y: 98, size: 24 }), ...tell('bolt', 'It is a big red ball!', 'cheer'), ...says('Wow! It is so big!', 'jump', 'stand')],
    then: { before: [go('ball', { x: -30, secs: 0.8 }), ...tell('bolt', 'Beep! And I have one more secret!')], after: [sound('beep'), show('hat'), go('hat', { x: 38, y: 97, size: 12 }), ...tell('bolt', 'It is a small yellow hat!', 'cheer'), ...says('It is a hat for a mouse!', 'leo-is/laugh')] },
  },
  stop: { // the cat and the dog
    bg: 'bg/busstop', cast: [leo(10), at('cat', 'sticker/cat', 28, 15, 98, { z: 5 }), at('dog', 'sticker/dog', 41, 16, 99, { z: 5 }), at('bus', 'sticker/bus', 126, 42, 92, { z: 3 }), off(at('snail', 'sticker/snail', 38, 12, 99, { z: 5 }))],
    before: [sound('beep'), go('bus', { x: 100, secs: 0.9 }), ...says('Oh no! The bus! And I see a cat and a dog!'), go('bus', { x: 66, secs: 14 }, with_)],
    after: [halt('bus'), sound('crack'), ...it('bus', 'hippo', 'Phew! Hello, cat! Hello, dog! Come in!'), go('dog', { x: 68, size: 8, secs: 0.6 }, with_), go('cat', { x: 62, size: 7, secs: 0.8 }), hide('dog'), hide('cat')],
    then: { before: [show('snail'), sound('beep'), go('bus', { x: 62, secs: 12 }, with_), ...says('Oh no! Look! A little snail!')], after: [halt('bus'), sound('crack'), ...it('bus', 'hippo', 'Oh! Hello, little snail! You are so slow!'), ...it('snail', 'mouse', 'Thank you, Leo!')] },
  },
  say: { // the talking fish
    bg: 'bg/lake', cast: [leo(), fr('ollie', 88), at('fish', 'paint/fish-orange', 52, 24, 82, { motion: 'bob' }), off(at('bread', 'food/bread', 70, 14, 80, { z: 7 }))],
    before: it('fish', 'bear', 'Blub, blub, blubbedi, blub!'),
    after: [...it('fish', 'bear', 'Oh! I said: Hello, Leo! I like your shoes!'), ...says('Ha ha! Thank you, Mister Fish!', 'leo-is/laugh', 'stand')],
    then: { before: [show('bread'), ...it('ollie', 'otter', 'Mmm, mm, mmm, mm!')], after: [hide('bread'), ...tell('ollie', 'Oh! Sorry! I said: I love bread!', 'cheer'), ...it('fish', 'bear', 'Blub! Me too!')] },
  },
  toilet: { // I have a… (at school)
    bg: 'bg/classroom', cast: [leo(20, 'leo-do/tiptoe', 24), fr('toto')],
    before: [look('leo', 'leo-do/tiptoe', { motion: 'wiggle' }), ...says('Uh oh! Uh oh!', 'leo-do/tiptoe'), ...tell('toto', 'What is it, Leo?')],
    after: [...tell('toto', 'Okay! Run, Leo! Quick!', 'wow'), look('leo', 'leo-do/run', { flip: true, motion: 'none' }), go('leo', { x: -20, secs: 0.7 }), wait(300), sound('flush'), wait(1700), look('leo', 'leo-is/happy', { flip: false }), go('leo', { x: 20, secs: 0.8 }), ...says('Ahh! Much better!', 'leo-is/happy')],
    then: { before: [wait(700), look('leo', 'leo-do/tiptoe', { motion: 'wiggle' }), ...says('Uh oh! Not again!', 'leo-do/tiptoe')], after: [...tell('toto', 'Again? Ha ha! So much juice!', 'cheer'), look('leo', 'leo-do/run', { flip: true, motion: 'none' }), go('leo', { x: -20, secs: 0.7 }), sound('flush'), wait(1200)] },
  },
  mine: { // my hat, your hat
    bg: 'bg/livingroom', cast: [leo(), fr('kobi', 88), at('hat', 'paint/hat-red', 68, 16, 80, { z: 7 }), off(at('pillow', 'wash/pillow', 68, 18, 82, { z: 7 })), off(at('ball', 'sticker/ball', 60, 13, 97, { z: 7 }))],
    before: tell('kobi', 'Oh! What a nice hat! For me!', 'cheer'),
    after: [...tell('kobi', 'Oh! Sorry! This is your hat!'), go('hat', { x: 32, y: 84, secs: 0.6 }), ...says('Thank you! This is my hat!', 'jump', 'stand')],
    then: { before: [hide('hat'), show('ball'), ...tell('kobi', 'And a ball! It is my ball now!')], after: [...tell('kobi', 'Really? Okay! But this is my pillow!'), go('ball', { x: 31, y: 98, secs: 0.6 }), show('pillow'), sound('snore'), ...says('Ha ha! Yes! That is your pillow!', 'leo-is/laugh')] },
  },
  called: { // this and that, in the museum
    bg: 'bg/museum', cast: [leo(), fr('dina', 88), at('egg', 'museum/egg', 52, 25, 97, { motion: 'wiggle' }), off(at('chick', 'sticker/chick', 52, 16, 72, { z: 5 })), off(at('helmet', 'museum/helmet', 52, 24, 97, { z: 8 }))],
    before: tell('dina', 'Look! This is very old! And very big!'),
    after: [...tell('dina', 'This is an egg! A dinosaur egg!'), sound('crack'), show('chick', 'pop', 'bob'), ...tell('dina', 'Oh! Hello, little chick!', 'wow')],
    then: { before: [hide('egg'), hide('chick'), show('helmet'), ...tell('dina', 'And look! What a beautiful thing!')], after: [...tell('dina', 'This is a helmet! Put it on!'), go('helmet', { x: 14, y: 83, size: 20 }), ...says('Hello? It is very dark in here!', 'stand'), ...tell('dina', 'Ha ha ha!', 'cheer')] },
  },
  cold: { // a hat in the snow
    bg: 'bg/snow', cast: [leo(18, 'leo-is/cold', 25), fr('pingo'), off(at('blanket', 'cure/blanket', 52, 24, 97)), off(at('hat', 'paint/hat-orange', 70, 15, 72, { z: 8 }))],
    before: tell('pingo', 'What a beautiful day! Do you want an ice cream?', 'cheer'),
    after: [...tell('pingo', 'Cold? Oh! You have no feathers! Poor Leo!', 'wow'), show('blanket'), go('blanket', { x: 20, y: 97, secs: 0.5 }), ...says('Ahh! Now I am warm!', 'jump')],
    then: { before: [sound('whoosh'), go('blanket', { x: -40, y: 50, secs: 0.8 }), look('leo', 'leo-is/cold'), ...tell('pingo', 'Oh no! The wind!', 'wow')], after: [show('hat'), ...tell('pingo', 'Here is my hat! Now it is your hat!'), look('leo', 'stand'), go('hat', { x: 18, y: 66, size: 15 }), ...says('Thank you! I have a warm hat!', 'stand')] },
  },
  excuse: { // Can I have…? Please!
    bg: 'bg/shop', cast: [leo(), fr('bao', 86, { flip: true }), off(at('banana', 'sticker/banana', 68, 14, 76, { z: 7 })), off(at('ele', 'do/elephant', 54, 38, 98, { z: 4 }))],
    before: tell('bao', 'La, la, la! One apple! Two apples!'),
    after: [look('bao', 'wow', { flip: false }), ...tell('bao', 'Oh! Hello, Leo! I did not see you!'), ...says('Can I have a banana, please?', 'point', 'stand'), show('banana'), ...tell('bao', 'Yes, of course! Here you are!', 'cheer'), go('banana', { x: 32, y: 80 })],
    then: { before: [hide('banana'), show('ele', 'right'), ...says('Oh! An elephant! I can’t go!')], after: [...it('ele', 'mammoth', 'Oh! Sorry! Please go!'), go('ele', { x: 140, secs: 1.2 }), ...says('Thank you! Bye-bye, Bao!', 'wave')] },
  },
  guess: { // Is it…?
    bg: 'bg/theatre', cast: [leo(), fr('taro', 84), off(at('mouse', 'sticker/mouse', 84, 11, 45, { z: 8 })), off(at('cake', 'sticker/cake', 52, 24, 97))],
    before: [show('mouse', 'top'), ...says('Taro! Taro! I see something!', 'jump', 'stand')],
    after: [...tell('taro', 'What? Is it a bird? Is it a cat?'), ...says('No, it isn’t! It is a mouse!', 'point', 'stand'), ...it('mouse', 'mouse', 'Squeak! Hello, Taro!'), ...tell('taro', 'Aaah! On my hat!', 'wow')],
    then: { before: [go('mouse', { x: 70, y: 98, size: 13, secs: 0.6 }), ...says('And I have something for you!')], after: [...tell('taro', 'For me? Is it a lion?'), ...says('No, it isn’t! It is a cake!', 'jump', 'stand'), show('cake', 'top'), ...tell('taro', 'Yummy! I love cake! Thank you!', 'cheer')] },
  },
  /* ---------- Days 31 to 40 ---------- */
  worry: { // up in the balloon
    bg: 'bg/sky', cast: [leo(), fr('gigi', 87), off(at('sun', 'icon/sun', 13, 18, 36, { z: 2 })), off(at('bird', 'sticker/bird', 52, 16, 74, { z: 6 }))],
    before: [sound('whoosh'), look('gigi', 'wow', { motion: 'wiggle' }), ...tell('gigi', 'Oh no! The wind! I am so scared!', 'wow', 'wow')],
    after: [show('sun'), look('gigi', 'cheer', { motion: 'none' }), ...tell('gigi', 'You are right! The wind is gone! Look! The sun!', 'cheer')],
    then: { before: [show('bird', 'left'), ...it('bird', 'mouse', 'I am so small! And you are so big! Help!')], after: [...it('bird', 'mouse', 'Oh! You are nice! Can I fly with you, please?'), ...tell('gigi', 'Yes, you can!', 'cheer')] },
  },
  happened: { // Yesterday, I played
    bg: 'bg/attic', cast: [leo(), fr('ella', 84), off(at('mouse', 'sticker/mouse', 52, 17)), off(at('cookie', 'sticker/cookie', 39, 9, 92, { z: 6 })), off(at('vase', 'prop/vase', 54, 22, 97, { z: 3 }))],
    before: tell('ella', 'Oh dear! My cake is gone!', 'wow', 'wow'),
    after: [...tell('ella', 'A mouse ate my cake!'), show('mouse', 'left'), ...it('mouse', 'mouse', 'Yum! Sorry! Here is a cookie!'), show('cookie'), ...tell('ella', 'Oh! Thank you, little mouse!', 'cheer')],
    then: { before: [hide('mouse'), hide('cookie'), sound('crack'), show('vase', 'top'), ...tell('ella', 'Oh no! My old vase!', 'wow', 'wow')], after: [...tell('ella', 'I danced! And I jumped! And then: crash!'), ...says('Ha ha! Ella! You are a big elephant!', 'leo-is/laugh')] },
  },
  want: { // I went, I ate, I saw (in the desert)
    bg: 'bg/desert', cast: [leo(16, 'leo-is/tired', 24), fr('cami'), off(at('water', 'cure/water', 66, 14, 74, { z: 7 })), off(at('drops', 'icon/drops', 36, 14, 56, { z: 8 }))],
    before: [...tell('cami', 'We walk, and walk, and walk!'), ...says('Phew! It is so hot!', 'leo-is/tired')],
    after: [show('water'), ...tell('cami', 'Here you are! Nice, cold water!'), go('water', { x: 34, y: 80 }), show('drops'), ...says('Ahh! That is good!', 'jump')],
    then: { before: [hide('drops'), hide('water'), ...says('And now I am hot again!', 'leo-is/tired')], after: [...tell('cami', 'More? Okay! I have a lot of water!', 'cheer'), sound('whoosh'), go('drops', { x: 18, y: 40, size: 21, secs: 0.4 }), ...says('Splash! Ha ha! Now I am wet!', 'leo-is/laugh')] },
  },
  turn: { // Leo is on TV
    bg: 'bg/studio', cast: [leo(18), fr('olive'), off(at('n1', 'icon/note', 40, 10, 50, { motion: 'float' })), off(at('n2', 'icon/note', 54, 10, 36, { motion: 'float' })), off(at('mic', 'prop/mic', 56, 15, 92, { z: 6 }))],
    before: tell('olive', 'La, la, la! I love singing on TV!', 'cheer'),
    after: [...tell('olive', 'Okay! You sing now!'), look('leo', 'leo-do/sing'), show('n1'), show('n2'), ...says('La, la, la, la!', 'leo-do/sing'), ...tell('olive', 'Bravo! Bravo!', 'cheer')],
    then: { before: [hide('n1'), hide('n2'), look('leo', 'stand'), show('mic'), ...tell('olive', 'And now, the news! Yesterday, I danced!', 'cheer')], after: [...tell('olive', 'Oh! Okay! You are on TV, Leo!'), go('mic', { x: 33, y: 88 }), ...says('Hello! I am Leo! Yesterday, I saw a frog!', 'stand'), clap(6)] },
  },
  tomorrow: { // Tomorrow, I will…
    bg: 'bg/nighttent', cast: [leo(), fr('luna'), at('ball', 'prop/crystal', 60, 18, 97), off(at('cat', 'sticker/cat', 42, 16, 98, { z: 7 }))],
    before: tell('luna', 'It is late, Leo! The moon is here!'),
    after: [look('leo', 'wave'), ...tell('luna', 'I know! I can see it in my ball!', 'cheer'), ...tell('luna', 'Tomorrow, you will come with cookies!', 'cheer')],
    then: { before: [look('leo', 'stand'), show('cat', 'right'), ...it('cat', 'cat', 'Meow! Bye-bye, Leo!')], after: [look('leo', 'wave'), ...it('cat', 'cat', 'Yes! Tomorrow, I will play with you!'), ...says('Good night, little cat!', 'wave')] },
  },
  doing: { // the time machine
    bg: 'bg/lab', cast: [leo(), fr('spike', 88), at('pot', 'prop/pot', 58, 24, 97, { motion: 'wiggle' }), off(at('robot', 'sticker/robot', 38, 18, 98, { z: 5 }))],
    before: [sound('drum'), ...tell('spike', 'Boom! Bang! Hee hee hee!', 'cheer')],
    after: [...tell('spike', 'I am cooking soup! For my robot!'), show('robot', 'left'), ...it('robot', 'robot', 'Beep! Yummy!')],
    then: { before: [hide('robot'), look('spike', 'cheer', { motion: 'bounce' }), ...tell('spike', 'La, la, la! One, two! One, two!', 'cheer', 'cheer')], after: [...tell('spike', 'I am dancing! And tomorrow, I will dance again!', 'cheer', 'cheer'), look('leo', 'leo-do/dance'), clap(8)] },
  },
  why: { // Because…
    bg: 'bg/clinic', cast: [leo(), fr('zuri', 89), at('bed', 'home/bed', 56, 32, 98, { z: 3 }), at('teddy', 'sticker/teddy', 56, 15, 80, { z: 5 })],
    before: tell('zuri', 'Teddy must stay in bed today!'),
    after: [...tell('zuri', 'Because he is sick!'), spell('why', 'Why?'), ...tell('zuri', 'Because he ate ten cakes!'), spell('why', 'Why?'), ...tell('zuri', 'Because… oh! I don’t know!', 'wow'), ...it('teddy', 'bear', 'Because they were so good!'), ...says('Ha ha! Oh, Teddy!', 'leo-is/laugh')],
  },
  done: { // first, then, last
    bg: 'bg/garden', cast: [leo(24, 'leo-do/water', 28), fr('benny', 88), off(at('flower', 'paint/flower-pink', 56, 12, 97))],
    before: tell('benny', 'First, the hole! Then, the seed! And last, the water!'),
    after: [show('flower'), go('flower', { size: 27, secs: 0.8 }), ...tell('benny', 'Wow! A flower! That was fast!', 'cheer')],
    then: { before: [look('leo', 'leo-do/eat'), ...tell('benny', 'And now, we eat an apple! Crunch!')], after: [look('leo', 'jump'), ...tell('benny', 'What? I am not finished! I have ten apples!', 'wow'), ...says('Ha ha ha!', 'leo-is/laugh')] },
  },
  read: { // Tell me a story
    bg: 'bg/library', cast: [leo(18, 'leo-do/sit', 23), fr('drago'), at('book', 'sticker/book', 64, 18, 88), off(at('lion', 'sticker/lion', 42, 23, 97)), off(at('mouse', 'sticker/mouse', 57, 9, 98, { z: 6 })), off(at('fire', 'prop/campfire', 64, 13, 76, { z: 6 }))],
    before: tell('drago', 'I love books! Do you?', 'cheer'),
    after: [show('lion'), ...tell('drago', 'Once upon a time, there was a big lion.'), show('mouse'), ...tell('drago', 'His best friend was a very small mouse!', 'cheer')],
    then: { before: [hide('lion'), hide('mouse'), ...tell('drago', 'The end! And here is one more book!')], after: [...tell('drago', 'Once upon a time, there was a funny dragon.'), ...tell('drago', 'Ha ha ha! Puff! Oops!', 'cheer'), show('fire'), ...says('Oh no! Your book is hot!', 'jump')] },
  },
  love: { // the big party
    bg: 'bg/party', cast: [leo(20, 'stand', 24), fr('mum', 64, { flip: true }), off(fr('dad', 88)), ...hearts(5, 46)],
    before: tell('mum', 'You speak English! Come here, my big boy!'),
    after: [go('mum', { x: 44, secs: 0.6 }), ...showHearts(3), ...tell('mum', 'I love you too, Leo!'), wait(400)],
    then: { before: [show('dad', 'right'), ...tell('dad', 'Hey! And me?')], after: [go('dad', { x: 68, secs: 0.6 }), show('heart3'), show('heart4'), ...tell('dad', 'I love you, too! Come here! Big, big hug!', 'cheer')] },
  },
  /* ---------- Days 41 to 50 ---------- */
  try: { // I want to…
    bg: 'bg/cave', cast: [leo(18, 'stand', 24), fr('jojo'), at('lamp', 'sticker/lamp', 50, 22, 97), off(at('gold', 'prop/chest-open', 62, 22, 98, { z: 3 }))],
    before: tell('jojo', 'Rub, rub, rub! Oh! My arms are so tired!'),
    after: [look('lamp', 'sticker/lamp', { motion: 'wiggle' }), go('leo', { x: 28, secs: 0.4 }), sound('whoosh'), show('gold'), ...tell('jojo', 'Wow! Gold! You are a genie, too!', 'cheer')],
    then: { before: [look('lamp', 'sticker/lamp', { motion: 'none' }), go('jojo', { y: 82, secs: 0.8 }), ...tell('jojo', 'And now, look! I can fly!', 'cheer', 'cheer')], after: [look('leo', 'leo-do/fly'), go('leo', { x: 34, y: 74, size: 30, secs: 1 }), ...says('I can fly! I can fly!', 'leo-do/fly'), ...tell('jojo', 'Oh! Not so high!', 'wow')] },
  },
  idea: { // Let's…!
    bg: 'bg/treehouse', cast: [leo(), fr('gogo'), off(at('picnic', 'prop/picnic', 52, 25, 97)), off(at('drum', 'sticker/drum', 52, 24, 97))],
    before: tell('gogo', 'I have an idea! Let’s have a picnic!', 'cheer'),
    after: [show('picnic'), ...tell('gogo', 'Ten bananas for me! And one for you!'), ...says('Ha ha! Hey!', 'leo-is/laugh', 'stand')],
    then: { before: [hide('picnic'), ...tell('gogo', 'And now, let’s make music!', 'cheer')], after: [show('drum', 'pop', 'bounce'), sound('drum'), wait(300), sound('drum'), look('leo', 'leo-do/dance'), clap(8), ...tell('gogo', 'Boom, boom, boom! I am not bored now!', 'cheer')] },
  },
  course: { // Do you…?
    bg: 'bg/hotel', cast: [leo(), fr('muffin', 86), off(at('teddy', 'sticker/teddy', 32, 18, 97, { z: 7 })), off(at('n1', 'icon/note', 38, 10, 46, { motion: 'float' })), off(at('z', 'icon/zzz', 72, 12, 46, { z: 8, motion: 'float' }))],
    before: tell('muffin', 'I can’t sleep! Can I have your teddy, please?', 'wow'),
    after: [show('teddy'), go('teddy', { x: 68 }), ...tell('muffin', 'Oh! He is so soft! Thank you!', 'cheer')],
    then: { before: tell('muffin', 'And can you sing for me, please?'), after: [look('leo', 'leo-do/sing'), show('n1'), ...says('La, la, la, la!', 'leo-do/sing'), hide('n1'), show('z'), sound('snore'), ...says('Shh! He is sleeping!', 'leo-do/quiet')] },
  },
  morning: { // Every morning, I…
    bg: 'bg/clocktower', cast: [leo(13), fr('rudi', 87, { art: 'people/rudi-sleep' }), at('sun', 'icon/sun', 50, 13, 56, { z: 1, motion: 'wiggle' }), at('z1', 'icon/zzz', 72, 11, 46, { z: 8, motion: 'float' }), off(at('dog', 'act/dog-sleep', 50, 24, 97)), off(at('z2', 'icon/zzz', 40, 10, 58, { z: 8, motion: 'float' }))],
    before: [sound('snore'), ...hoot('It is morning! But Rudi is sleeping!')],
    after: [hide('z1'), look('rudi', 'wow'), sound('bell'), ...tell('rudi', 'Cock-a-doodle-doo! Good morning, Leo!', 'cheer')],
    then: { before: [show('dog'), show('z2'), sound('snore'), ...tell('rudi', 'And look! The dog is sleeping, too!')], after: [hide('z2'), look('dog', 'do/dog', { motion: 'bounce' }), ...it('dog', 'bear', 'Woof! Good morning! Where is my breakfast?'), ...says('Ha ha ha!', 'leo-is/laugh')] },
  },
  how: { // on the telephone
    bg: 'bg/reef', cast: [leo(), fr('otto', 85), at('phone', 'prop/phone', 48, 20, 97, { motion: 'wiggle' })],
    before: [sound('bell'), ...tell('otto', 'Ring, ring! It is for you, Leo!'), look('phone', 'prop/phone', { motion: 'none' }), ...it('phone', 'nana', 'Hello, Leo! It is me, Nana!')],
    after: [...it('phone', 'nana', 'I am fine, my dear! And how are you?'), spell('how', 'I am happy!', 'I am …!'), ...it('phone', 'nana', 'That is good! Bye-bye!')],
    then: { before: [look('phone', 'prop/phone', { motion: 'wiggle' }), sound('bell'), ...tell('otto', 'Ring, ring! One more!', 'cheer'), look('phone', 'prop/phone', { motion: 'none' }), ...it('phone', 'koala', 'Hello, Leo! It is me, Kobi!')], after: [...it('phone', 'koala', 'I am so, so sleepy!'), sound('snore'), ...says('Ha ha! Good night, Kobi!', 'leo-is/laugh')] },
  },
  hurts: { // there is, there are (in the tunnel)
    bg: 'bg/tunnel', cast: [leo(16, 'stand', 23), fr('molly', 88), off(at('rock', 'home/rock', 16, 13, 24, { z: 7 })), off(at('plaster', 'cure/plaster', 70, 13, 78, { z: 8 })), ...hearts(3, 40)],
    before: [show('rock', 'top'), go('rock', { y: 50, secs: 0.4 }), sound('drum'), go('rock', { x: 38, y: 98, secs: 0.5 }), ...says('Ouch! My head!', 'leo-is/sad')],
    after: [...tell('molly', 'Oh no! There is a rock on the road! Here is a plaster!', 'wow'), show('plaster'), go('plaster', { x: 17, y: 58, size: 9 }), sound('yay'), ...says('It is better now!', 'leo-is/happy')],
    then: { before: [go('rock', { x: 24, y: 99, secs: 0.4 }), sound('drum'), ...says('Ouch! And now my foot!', 'leo-is/sad')], after: [...tell('molly', 'Oh, Leo! Here is a kiss for your foot!'), ...showHearts(3), ...says('Ha ha! Thank you, Molly!', 'leo-is/happy')] },
  },
  minute: { // She has long hair
    bg: 'bg/salon', cast: [leo(16, 'stand', 24), fr('poppy')],
    before: tell('poppy', 'Are you ready, my darling? Come, please!'),
    after: [...tell('poppy', 'Okay! I can wait!'), turn('leo', 'leo-as/curls'), ...says('Look! I have long, pink hair!', 'leo-as/curls'), ...tell('poppy', 'Ha ha! Beautiful!', 'cheer')],
    then: { before: tell('poppy', 'And now, a photo! Quick! One, two…'), after: [turn('leo', 'leo-as/spikes'), ...says('Now I have short, green hair!', 'leo-as/spikes'), ...tell('poppy', 'Oh! You look like a cactus! Click!', 'cheer')] },
  },
  back: { // Dad's glasses
    bg: 'bg/nest', cast: [leo(), fr('maggie', 88), at('hat', 'sticker/hat', 69, 16, 80, { z: 7 }), off(at('bag', 'prop/handbag', 69, 17, 84, { z: 7 }))],
    before: [...tell('maggie', 'What a beautiful hat! It is mine now!', 'cheer'), ...says('No! This is Dad’s hat!')],
    after: [...tell('maggie', 'Okay, okay! Here you are!'), go('hat', { x: 32, y: 86, secs: 0.6 }), ...says('Thank you, Maggie!', 'jump', 'stand')],
    then: { before: [show('bag'), ...tell('maggie', 'And look at my new bag!', 'cheer'), ...says('No, no! This is Mum’s bag!')], after: [...tell('maggie', 'Oh! Really? But it is so nice! Okay!', 'wow'), go('bag', { x: 46, y: 97, secs: 0.6 }), ...says('Thank you! Ask before you take it!', 'point')] },
  },
  hurry: { // bigger, smaller, faster
    bg: 'bg/racetrack', cast: [leo(10), fr('zippy', 38, { size: 25 }), at('flower', 'paint/flower-yellow', 58, 14, 98)],
    before: tell('zippy', 'I am in a race! But this flower smells so good!'),
    after: [sound('whoosh'), go('zippy', { x: 130, secs: 0.9 }), ...hoot('Whoosh! He is faster than a car!'), ...says('Wow! Go, Zippy, go!', 'jump', 'stand')],
    then: { before: [hide('flower'), go('zippy', { x: 44, secs: 1.2 }), ...tell('zippy', 'One more race! But first, a little sleep!'), sound('snore')], after: [sound('whoosh'), look('zippy', 'cheer'), go('zippy', { x: 130, secs: 0.6 }), ...hoot('And now he is faster than a rocket!'), clap(6)] },
  },
  well: { // the biggest, the fastest
    bg: 'bg/palace', cast: [leo(), fr('rory'), off(at('medal', 'prop/medal', 52, 17, 66, { z: 7 })), off(at('mouse', 'sticker/mouse', 50, 15, 97)), off(at('cup', 'prop/trophy', 38, 19, 98, { z: 3 }))],
    before: tell('rory', 'Listen! I am the loudest! Roooar!', 'cheer'),
    after: [show('medal', 'top'), go('medal', { x: 86, y: 80, size: 12 }), ...tell('rory', 'For me? Thank you! I am the happiest king!', 'cheer')],
    then: { before: [show('mouse', 'left'), ...it('mouse', 'mouse', 'And I am the smallest! But I can jump! Hop!'), look('mouse', 'sticker/mouse', { motion: 'bounce' }), wait(700), look('mouse', 'sticker/mouse', { motion: 'none' })], after: [show('cup', 'top'), ...it('mouse', 'mouse', 'A cup! It is bigger than me!'), ...says('Ha ha! You can sleep in it!', 'leo-is/laugh')] },
  },
  /* ---------- Days 51 to 60 ---------- */
  favourite: { // too big, too small
    bg: 'bg/tailor', cast: [leo(13), fr('sissi', 90), ...['red', 'yellow', 'blue'].map((c, i) => at(`s${i}`, `paint/shirt-${c}`, 34 + i * 17, 16, 90, { z: 7 })), ...['pink', 'green', 'red'].map((c, i) => off(at(`h${i}`, `paint/hat-${c}`, 34 + i * 17, 16, 90, { z: 7 })))],
    before: tell('sissi', 'Three shirts! Which one do you love?'),
    after: [hide('s0'), hide('s1'), go('s2', { x: 34, y: 90, size: 21 }), ...tell('sissi', 'The blue one! Not too big, and not too small!', 'cheer')],
    then: { before: [hide('s2'), show('h0'), show('h1'), show('h2'), ...tell('sissi', 'And three hats! Look!')], after: [hide('h0'), hide('h1'), hide('h2'), look('leo', 'leo-too/hat'), go('leo', { x: 20, size: 27, secs: 0.3 }), ...says('Oh! It is too big! Hello?', 'leo-too/hat'), ...tell('sissi', 'Ha ha! One moment, please! Snip, snap!', 'cheer')] },
  },
  first: { // I like…, but…
    bg: 'bg/jungle', cast: [leo(), fr('sid', 84), off(at('drops', 'icon/drops', 62, 28, 84, { z: 8 })), off(at('cake', 'sticker/cake', 48, 23, 98))],
    before: tell('sid', 'The water is so cold! Who jumps in?'),
    after: [...it('sid', 'snake', 'Me? I like water, but I don’t like cold water!'), ...it('sid', 'snake2', 'And I like cold water, but I can’t swim!'), go('sid', { x: 68, y: 104, secs: 0.6 }), sound('whoosh'), show('drops'), ...tell('sid', 'Splash! Brrr!', 'wow')],
    then: { before: [hide('drops'), go('sid', { x: 84, y: 98, secs: 0.6 }), show('cake'), ...tell('sid', 'Mmm! A cake! Who wants to start?')], after: [...it('sid', 'snake', 'Me? Thank you!'), ...it('sid', 'snake2', 'No! Me!'), hide('cake'), ...tell('sid', 'Yum! All gone!', 'cheer'), ...says('Hey! And me?', 'leo-is/laugh')] },
  },
  sleep: { // Don't run! You must… (in the giant's house)
    bg: 'bg/gianthouse', cast: [leo(), fr('hugo', 82), off(fr('tilly', 46, { z: 7 })), off(at('z', 'icon/zzz', 60, 11, 34, { z: 8, motion: 'float' }))],
    before: tell('hugo', 'I am so tired! I played with you all day!'),
    after: [...tell('hugo', 'You, too, my little friend!'), look('hugo', 'people/hugo-sleep'), sound('snore'), ...says('Shh! We must be quiet!', 'leo-do/quiet')],
    then: { before: [show('tilly', 'left'), ...tell('tilly', 'Yaaawn! I am tired, too! Good night, Leo!')], after: [...tell('tilly', 'You, too! Shh! Don’t wake him up!'), go('tilly', { x: 58, size: 14, secs: 0.6 }), show('z'), sound('snore'), ...says('Good night, everybody!', 'wave')] },
  },
  bless: { // When it rains, I…
    bg: 'bg/weather', cast: [leo(18, 'stand', 24), fr('puffy', 84), off(at('s1', 'icon/snow', 42, 12, 40, { z: 8, motion: 'float' })), off(at('s2', 'icon/snow', 56, 10, 56, { z: 8, motion: 'float' })), off(at('s3', 'icon/snow', 34, 9, 62, { z: 8, motion: 'float' }))],
    before: tell('puffy', 'My nose! It tickles! Ah! Ah! Ah! Tschoo!', 'wow'),
    after: [show('s1', 'top'), show('s2', 'top'), show('s3', 'top'), ...tell('puffy', 'Thank you! Look! When I sneeze, it snows!', 'cheer')],
    then: { before: [hide('s1'), hide('s2'), hide('s3'), ...tell('puffy', 'Oh no! One more! Ah! Ah! Tschoo!', 'wow')], after: [look('leo', 'leo-do/umbrella'), ...tell('puffy', 'Thank you! Oh! And now it rains!'), ...says('No problem! I have an umbrella!', 'leo-do/umbrella')] },
  },
  sorry: { // the secret of the pyramid
    bg: 'bg/pyramid', cast: [leo(18, 'stand', 24), fr('tut', 84), at('vase', 'museum/vase', 48, 19, 97)],
    before: [look('leo', 'leo-do/spin'), wait(600), sound('crack'), turn('vase', 'prop/vase'), look('leo', 'leo-is/scared'), ...tell('tut', 'Crash! Oh! My vase!', 'wow', 'wow')],
    after: [...tell('tut', 'That is okay! It was too big for me!', 'cheer'), hide('vase'), ...says('Phew!', 'leo-is/happy')],
    then: { before: [go('leo', { x: 66, secs: 0.6 }), sound('drum'), ...tell('tut', 'Ouch! You are on my foot!', 'wow', 'wow')], after: [go('leo', { x: 22, secs: 0.6 }), ...tell('tut', 'No problem! I have two feet!', 'cheer'), ...says('Ha ha ha!', 'leo-is/laugh')] },
  },
  accident: { // Did you eat the cake?
    bg: 'bg/bakery', cast: [leo(), fr('biscuit', 88), at('milk', 'film/milk2', 52, 26, 98), off(at('eggs', 'prop/vase', 52, 24, 98))],
    before: tell('biscuit', 'Stop! The milk is on the floor! Did you do that?', 'wow'),
    after: [...tell('biscuit', 'Okay! Don’t worry! I love milk! Slurp, slurp!', 'cheer'), hide('milk'), ...says('Ha ha! Thank you!', 'leo-is/laugh', 'stand')],
    then: { before: [sound('crack'), show('eggs', 'top'), ...tell('biscuit', 'And the vase? Did you break the vase?', 'wow')], after: [...tell('biscuit', 'Okay! We can clean it together!'), hide('eggs'), sound('yay'), ...tell('biscuit', 'All clean! Good boy!', 'cheer')] },
  },
  careful: { // It is going to fall!
    bg: 'bg/filmset', cast: [leo(12, 'leo-is/scared', 23), at('tower', 'film/tower', 42, 27, 97, { motion: 'wiggle' }), fr('lala', 100), off(at('milk', 'film/milk', 46, 25, 97))],
    before: [go('lala', { x: 90, secs: 0.7 }), ...tell('lala', 'This is the best film in the world!', 'cheer'), go('lala', { x: 66, secs: 14 }, with_), ...says('Oh no! The tower is going to fall!', 'leo-is/scared')],
    after: [halt('lala'), look('tower', 'film/tower2', { motion: 'none' }), sound('crack'), ...tell('lala', 'Oh! My hat! Thank you, darling!', 'wow')],
    then: { before: [hide('tower'), show('milk'), ...says('Look! The milk is going to fall!', 'leo-is/scared')], after: [go('lala', { x: 64, secs: 0.4 }), sound('yay'), ...tell('lala', 'I have it! Phew! You are my star!', 'cheer')] },
  },
  understand: { // How do you make it?
    bg: 'bg/witchkitchen', cast: [leo(), fr('wilma', 88), at('pot', 'prop/pot', 54, 27, 97), off(at('egg', 'food/egg', 68, 12, 72, { z: 7 })), off(at('frog', 'sticker/frog', 54, 17, 64, { z: 7 }))],
    before: tell('wilma', 'You take a blip, and a blop, and a blubberblubb!', 'cheer'),
    after: [...tell('wilma', 'Oh! Sorry! Slowly! You take an egg!'), show('egg'), go('egg', { x: 54, y: 66, size: 9 }), hide('egg'), ...says('Aha! Now I understand!', 'jump', 'stand')],
    then: { before: tell('wilma', 'And then you zippel, and zappel, and zoop!', 'cheer'), after: [...tell('wilma', 'You mix it! Like this!'), look('pot', 'prop/pot', { motion: 'wiggle' }), wait(700), show('frog', 'pop', 'bounce'), ...it('frog', 'frog', 'Ribbit! Hello!'), ...says('Ha ha! A frog in the soup!', 'leo-is/laugh')] },
  },
  too: { // It is a thing that…
    bg: 'bg/bridge', cast: [leo(), at('cow', 'sticker/cow', 54, 25, 98), fr('boris', 88), off(at('ball', 'sticker/ball', 72, 13, 72, { z: 7 }))],
    before: [...tell('boris', 'It is an animal that says moo!'), ...it('cow', 'mammoth', 'Moo! It is me! Riddles are so much fun!')],
    after: [...tell('boris', 'Yes! It is big and funny, and it sits under a bridge!', 'cheer'), ...says('It is you, Boris!', 'jump', 'stand'), ...tell('boris', 'Ha ha! Yes!', 'cheer')],
    then: { before: [show('ball'), go('ball', { x: 54, y: 66, secs: 0.5 }), go('ball', { x: 72, y: 72, secs: 0.5 }), ...tell('boris', 'And now we play with the ball!')], after: [...it('cow', 'mammoth', 'Yes! Come and play!'), go('ball', { x: 30, y: 70, secs: 0.7 }), look('leo', 'jump'), clap(7)] },
  },
  later: { // your big show
    bg: 'bg/bigstage', cast: [leo(), fr('hootie', 88), off(fr('coco', 54, { size: 25 }))],
    before: tell('hootie', 'The big show is over! Goodbye, Leo!'),
    after: [look('leo', 'wave'), ...tell('hootie', 'See you later, alligator! And you say: In a while, crocodile!', 'cheer'), ...says('In a while, crocodile!', 'wave', 'stand')],
    then: { before: [show('coco', 'left'), ...tell('coco', 'A crocodile? That is me! Bye-bye, Leo!', 'cheer')], after: [look('leo', 'wave'), ...tell('coco', 'In a while, my friend! Ha ha!', 'cheer'), clap(8), ...hoot('You are a star, Leo!')] },
  },
};
