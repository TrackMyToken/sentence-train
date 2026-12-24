import { S, text } from './build';
import { scene } from './practice';
import type { Act, Day, Episode, GameData, Moves, SceneStory, Sentence, Voice, World } from './types';

/*
 * Moving time: the child stands up, does it, and says it. The phone lies on the table and
 * listens by itself, so nothing has to be tapped. Every day has its own idea: walk like a duck,
 * freeze, bring me something red, "I will jump!" and then jump. Children remember with the whole body.
 */

/** what everybody says in every moving game */
export const MV = {
  up: ['Stand up! It is moving time!', 'Up, up, up! Let’s move!', 'Shake your arms! Shake your legs! Here we go!'],
  table: 'Put the phone on the table, and step back!',
  freeze: 'Freeze! Don’t move!',
  statue: 'Wow! Like a statue!',
  moved: 'Ha ha! I saw you move!',
  loud: 'Now you! Say it loud!',
  leo: 'And you, Leo?',
  back: 'Come back! Come back!',
};

const tell = (t: string, pic?: string): Act => ({ tell: t, pic });
const go = (art: string, how: Extract<Act, { go: string }>['how'] = 'hop', secs = 6): Act => ({ go: art, how, secs });
const hunt = (art: string, secs = 14): Act => ({ hunt: art, secs });
const freeze = (secs = 4): Act => ({ freeze: 'leo-do/freeze', secs });
/** the child says it; `open`: any answer is right, Leo only gives an example */
const it = (s: string, ask: string, pic?: string): Act => ({ say: S(s, '!'), ask, pic });
const any = (s: string, ask: string, pic?: string): Act => ({ say: S(s, '!'), ask, pic, open: true });

export const MOVES: Record<string, Moves> = {
  d01: {
    name: 'A walk in your room', intro: 'Let’s go for a walk in your room!', end: 'What a nice walk! You have good eyes!',
    rounds: [
      [tell('March like a soldier! Left, right, left, right!'), go('leo-do/march', 'march'), any('I:who@icon/me see:doing@icon/eyes a:small chair:thing@home/chair', 'Stop! Look around! What do you see?')],
      [tell('Hop like a bunny! Hop, hop, hop!'), go('leo-as/bunny'), any('I:who@icon/me see:doing@icon/eyes a:small bed:thing@home/bed', 'Stop! What do you see now?')],
      [tell('Fly like a bird! Up, up, up!'), go('leo-as/bird', 'sway'), any('I:who@icon/me see:doing@icon/eyes a:small ball:thing@ball', 'Stop! Look down! What do you see?')],
      [tell('Shh! Walk on your toes!'), go('leo-do/tiptoe', 'sneak'), any('I:who@icon/me see:doing@icon/eyes a:small tree:thing@tree', 'Stop! Look at the window! What do you see?')],
    ],
  },
  d02: {
    name: 'Bring me a toy!', intro: 'I am an old man! I can’t run! Can you help me?', end: 'Puh! That shoe smells! Ha ha! Thank you!',
    rounds: [
      [tell('Run! Bring me a toy!'), hunt('leo-do/search'), any('This:small is:doing a:small car:thing@car', 'What is it? Tell me!')],
      [tell('Now bring me something soft!'), hunt('leo-do/search'), any('This:small is:doing a:small pillow:thing@wash/pillow', 'Ooh! What is this?')],
      [tell('And now, bring me a shoe!'), hunt('home/shoe'), it('This:small is:doing a:small shoe:thing@home/shoe', 'What is it? Tell me!')],
    ],
  },
  d03: {
    name: 'Big and small', intro: 'Look at me! I am a big elephant! Now you!', end: 'Ha ha! You are a whole zoo!',
    rounds: [
      [tell('Be a big elephant! Stomp, stomp, stomp!'), go('leo-as/elephant', 'stomp'), it('It:who@elephant is:doing big:desc@big;sticker/elephant', 'Wow! Is the elephant big, or small?')],
      [tell('Now be a small mouse! Tiny, tiny steps!'), go('leo-as/mouse', 'sneak'), it('It:who@mouse is:doing small:desc@small;sticker/mouse', 'Is the mouse big, or small?')],
      [tell('Be a tall giraffe! Stretch! Up, up, up!'), go('leo-do/stretch', 'grow'), it('It:who@giraffe is:doing big:desc@big;sticker/giraffe', 'Is the giraffe big, or small?')],
      [tell('Now be a tiny snail! Very, very slow!'), go('leo-do/small', 'slow'), it('It:who@snail is:doing small:desc@small;sticker/snail', 'Is the snail big, or small?')],
    ],
  },
  d04: {
    name: 'Freeze dance!', intro: 'Dance! But when I say freeze, don’t move!', end: 'What a party! You can really dance!',
    rounds: [
      [tell('Dance, dance, dance!'), go('leo-do/dance'), freeze(), it('I:who@icon/me see:doing@icon/eyes a:small cake:thing@cake', 'Look! What do you see?', 'food/cake')],
      [tell('Now dance like a robot!'), go('leo-as/robot', 'march'), freeze(), it('This:small is:doing a:small robot:thing@robot', 'Look! What is this?', 'sticker/robot')],
      [tell('Now dance very fast!'), go('leo-do/dance', 'fast'), freeze(), it('It:who@balloon-red is:doing big:desc@big;sticker/balloon-red', 'Look! Is it big, or small?', 'big:sticker/balloon-red')],
    ],
  },
  d05: {
    name: 'Touch a colour!', intro: 'The colours are hiding in your room! Find them!', end: 'Red, blue, yellow! You found them all!',
    rounds: [
      [tell('Run! Touch something red!'), hunt('icon/red', 10), any('The_car:who@car is:doing red:desc@icon/red', 'What is red? Tell me!')],
      [tell('Now touch something blue!'), hunt('icon/blue', 10), any('The_cup:who@paint/cup-blue is:doing blue:desc@icon/blue', 'What is blue?')],
      [tell('Quick! Something yellow!'), hunt('icon/yellow', 10), any('The_banana:who@banana is:doing yellow:desc@icon/yellow', 'What is yellow?')],
    ],
  },
  d06: {
    name: 'Walk how you feel', intro: 'I can walk happy, and I can walk sad! Now you!', end: 'Ooh, ooh, ah, ah! You are a great actor!',
    rounds: [
      [tell('Stomp like an angry lion! Grrr!'), go('leo-as/lion', 'stomp'), it('I_am:who@icon/me angry:desc@face/angry', 'Oh! How are you?')],
      [tell('Walk like a sleepy bear! Yaaawn!'), go('leo-is/tired', 'slow'), it('I_am:who@icon/me sleepy:desc@face/sleepy', 'And how are you now?')],
      [tell('Boo, hoo, hoo! Walk and cry!'), go('leo-is/sad', 'slow'), it('I_am:who@icon/me sad:desc@face/sad', 'Oh no! How are you?')],
      [tell('Jump like a happy monkey! Ooh, ooh, ah, ah!'), go('leo-do/jump'), it('I_am:who@icon/me happy:desc@face/happy', 'And now? How are you?')],
    ],
  },
  d07: {
    name: 'Make somebody laugh', intro: 'Who is with you? Go to them! Let’s play a game!', end: 'What a nice game! Now give them a big hug!',
    rounds: [
      [tell('Make a very funny face! Make them laugh!'), go('leo-is/laugh', 'sway', 8), any('She:who@kids/zoe-happy is:doing happy:desc@face/happy', 'Did they laugh? Is he happy? Is she happy?')],
      [tell('Now say: Sleep! And they must snore!'), go('leo-do/sleep', 'still', 8), any('He:who@kids/sam-sleepy is:doing sleepy:desc@face/sleepy', 'Ha ha! Is he sleepy? Is she sleepy?')],
      [tell('Say: Be a lion! And they must roar!'), go('leo-as/lion', 'stomp', 8), any('She:who@kids/zoe-angry is:doing angry:desc@face/angry', 'Oh! And now? Tell me!')],
    ],
  },
  d08: {
    name: 'Be the train!', intro: 'My train is broken! Today you are the train!', end: 'Thank you, little train! You are very fast!',
    rounds: [
      [tell('Choo, choo! Go around the room!'), go('leo-as/train', 'march', 7), any('I:who@icon/me see:doing@icon/eyes a:small ball:thing@ball', 'Stop! Station! What do you see?')],
      [tell('A toy wants to go with you! Get one!'), hunt('leo-do/search', 12), any('This:small is:doing a:small teddy:thing@teddy', 'Who is on the train? Tell me!')],
      [tell('Choo, choo! Faster! Faster!'), go('leo-as/train', 'fast'), it('It:who@train is:doing big:desc@big;sticker/train', 'Stop! Is your train big, or small?')],
    ],
  },
  d09: {
    name: 'Animal sports', intro: 'On your feet! Today the animals do sports!', end: 'A medal for the dog, and a medal for the cat!',
    rounds: [
      [tell('Be a dog! Run, run, run!'), go('act/dog-run', 'fast'), it('The_dog:who@dog is:doing running:doing@act/dog-run', 'What is the dog doing?')],
      [tell('Be a cat! Jump, jump, jump!'), go('act/cat-jump'), it('The_cat:who@cat is:doing jumping:doing@act/cat-jump', 'What is the cat doing?')],
      [tell('Be an elephant! Dance!'), go('act/elephant-dance', 'sway'), it('The_elephant:who@elephant is:doing dancing:doing@act/elephant-dance', 'What is the elephant doing?')],
      [tell('Be a dog again! You are so tired! Lie down and sleep!'), go('act/dog-sleep', 'still'), it('The_dog:who@dog is:doing sleeping:doing@act/dog-sleep', 'Shh! What is the dog doing?')],
    ],
  },
  d10: {
    name: 'The toys are dancing', intro: 'Quick! Get two toys! They want to dance!', end: 'Good night, toys! What a disco!', first: [hunt('leo-do/search')],
    rounds: [
      [tell('Make them dance! Cha, cha, cha!'), go('act/cat-dance', 'sway'), it('They:who@duo;sticker/teddy|sticker/doll are:doing dancing:doing@act/cat-dance', 'What are they doing?')],
      [tell('Make them jump! Boing, boing, boing!'), go('act/dog-jump'), it('They:who@duo;sticker/teddy|sticker/doll are:doing jumping:doing@act/dog-jump', 'And now? What are they doing?')],
      [tell('Make them eat! Yum, yum, yum!'), go('act/cat-eat', 'sway'), it('They:who@duo;sticker/teddy|sticker/doll are:doing eating:doing@act/cat-eat', 'What are they doing?')],
      [tell('Shh! Make them sleep!'), go('act/dog-sleep', 'still'), it('They:who@duo;sticker/teddy|sticker/doll are:doing sleeping:doing@act/dog-sleep', 'Shh! What are they doing?')],
    ],
  },
  d11: {
    name: 'Eat with magic', intro: 'My kitchen is empty! So we eat with magic!', end: 'Are you full? I am so full! Burp! Oops, sorry!',
    rounds: [
      [tell('You are a boy with a big pizza! Chomp, chomp!'), go('leo-do/eat', 'sway'), it('The_boy:who@people/leo-stand is_eating:doing@leo-do/eat pizza:thing@food/pizza', 'What is the boy doing?', 'food/pizza')],
      [tell('Now you are a monkey! Peel the banana! Eat it!'), go('people/momo-stand', 'hop'), it('The_monkey:who@people/momo-stand is_eating:doing@leo-do/eat a_banana:thing@banana', 'What is the monkey doing?', 'sticker/banana')],
      [tell('You are a girl with an ice cream! Lick, lick! Quick, it is melting!'), go('food/icecream', 'fast'), it('The_girl:who@people/mia-stand is_eating:doing@leo-do/eat ice_cream:thing@food/icecream', 'What is the girl doing?', 'food/icecream')],
    ],
  },
  d12: {
    name: 'Pirate steps', intro: 'Arrr! There is a treasure in your room!', end: 'Arrr! You are a real pirate!',
    rounds: [
      [tell('Walk like a pirate! Arrr!'), go('leo-do/pirate', 'march'), any('I:who@icon/me see:doing@icon/eyes a:small box:thing@home/box', 'Stop! What do you see, pirate?')],
      [tell('Run on the ship! The wind is strong!'), go('leo-do/run', 'fast'), it('The_boy:who@people/leo-stand is:doing running:doing@leo-do/run', 'What is the boy doing?')],
      [tell('The treasure is small! Find something small!'), hunt('prop/chest'), any('This:small is:doing a:small ball:thing@ball', 'You found it! What is it?')],
    ],
  },
  d13: {
    name: 'Jump for yes, stomp for no', intro: 'You like it? Jump! You don’t like it? Stomp your feet!', end: 'Now I know what you like!',
    rounds: [
      [tell('Pizza! Do you like it?', 'food/pizza'), go('food/pizza', 'hop', 5), any('I_like:doing@face/happy pizza:thing@food/pizza', 'Tell me!', 'food/pizza')],
      [tell('Snail soup! Do you like it?', 'duo:food/soup|sticker/snail'), go('duo:food/soup|sticker/snail', 'stomp', 5), any('I_don’t_like:doing@face/angry snail_soup:thing@duo;food/soup|sticker/snail', 'Tell me!', 'duo:food/soup|sticker/snail')],
      [tell('Ice cream! Do you like it?', 'food/icecream'), go('food/icecream', 'hop', 5), any('I_like:doing@face/happy ice_cream:thing@food/icecream', 'Tell me!', 'food/icecream')],
      [tell('Broccoli! Do you like it?', 'food/broccoli'), go('food/broccoli', 'stomp', 5), any('I_like:doing@face/happy broccoli:thing@food/broccoli', 'Tell me!', 'food/broccoli')],
    ],
  },
  d14: {
    name: 'Go and ask!', intro: 'You are a reporter today! Go to somebody and ask!', end: 'Thank you, reporter! Now I can cook dinner!',
    rounds: [
      [tell('Run! Ask: Do you like cheese?'), hunt('food/cheese', 20), any('She:who@kids/zoe-happy likes:doing@face/happy cheese:thing@food/cheese', 'What did they say? Tell me!', 'food/cheese')],
      [tell('Run back! Ask: Do you like carrots?'), hunt('food/carrot', 20), any('He:who@kids/sam-happy likes:doing@face/happy carrots:thing@food/carrot', 'And? Tell me!', 'food/carrot')],
      [tell('One more! Ask: Do you like frogs?'), hunt('sticker/frog', 20), any('She:who@kids/zoe-happy likes:doing@face/happy frogs:thing@frog', 'Ha ha! What did they say?', 'sticker/frog')],
    ],
  },
  d16: {
    name: 'Show me, tell me', intro: 'Brr! The night is cold! Let’s get warm!', end: 'Now I am warm! And very sleepy! Good night!',
    rounds: [
      [tell('Can you stand on one leg? Show me!'), go('leo-do/oneleg', 'still'), it('I_can:doing@icon/yes stand:doing@leo-do/oneleg on_one_leg:thing', 'Can you do it? Tell me!')],
      [tell('Can you roar like a lion? Show me!'), go('leo-as/lion', 'stomp'), it('I_can:doing@icon/yes roar:doing@leo-as/lion', 'Can you do it? Tell me!')],
      [tell('Can you touch your toes? Show me!'), go('leo-do/toes', 'still'), it('I_can:doing@icon/yes touch:doing@leo-do/toes my_toes:thing', 'Can you do it? Tell me!')],
    ],
  },
  d17: {
    name: 'Where are you?', intro: 'I am so small! I can hide everywhere! And you?', end: 'Squeak! You hide better than me!',
    rounds: [
      [tell('Go under the table! Quick!'), hunt('home/table', 9), it('I_am:who@icon/me under:where@pos;under|people/leo-stand|home/table the_table:thing@home/table', 'Where are you?')],
      [tell('Now sit on a chair!'), hunt('home/chair', 9), it('I_am:who@icon/me on:where@pos;on|people/leo-stand|home/chair the_chair:thing@home/chair', 'Where are you now?')],
      [tell('Get a small toy! Put it in your T-shirt! Ha ha!'), hunt('wash/shirt', 14), it('It_is:who@teddy in:where my_T-shirt:thing@wash/shirt', 'Where is the toy?', 'wash/shirt')],
    ],
  },
  d18: {
    name: 'Hide! The bear is coming!', intro: 'Shh! I can hear a bear! Let’s hide!', end: 'The bear only wanted to say hello! Ha ha!',
    rounds: [
      [tell('Hide behind the door! Quick!'), hunt('leo-do/hide', 9), freeze(), it('I_am:who@icon/me behind:where@leo-do/hide the_door:thing', 'He is gone! Where are you?')],
      [tell('Oh no! Stand next to somebody big!'), hunt('people/mum-stand', 9), any('I_am:who@icon/me next_to:where@duo;people/leo-stand|people/mum-stand Mum:who@people/mum-stand', 'Good! Where are you now?')],
      [tell('He is back! Hide behind a chair!'), hunt('home/chair', 9), freeze(), it('I_am:who@icon/me behind:where@leo-do/hide the_chair:thing@home/chair', 'Phew! Where are you?')],
    ],
  },
  d19: {
    name: 'Hide the toy!', intro: 'Ribbit! Get a toy! Give it to somebody! They hide it!', end: 'You are a real detective! Ribbit!', first: [hunt('sticker/teddy', 12)],
    rounds: [
      [tell('Close your eyes! One! Two! Three! Four! Five!', 'face/sleepy'), { say: S('Where:ask@owl/think is:doing the_toy:thing@teddy', '?'), ask: 'Open your eyes! Ask them!' }, tell('Look for it! Under, on, behind!'), hunt('leo-do/search', 20), any('It_is:who@teddy under:where@pos;under|sticker/teddy|home/bed the_bed:thing@home/bed', 'Do you see it? Where is it?')],
      [tell('Now you hide it! And they look for it!'), hunt('leo-do/hide', 16), any('It_is:who@teddy behind:where the_door:thing', 'They can’t find it! Tell them! Where is it?')],
    ],
  },
  d20: {
    name: 'Walk on the moon', intro: 'Beep! Put on your space suit! Zip!', end: 'Beep, boop! You are a real astronaut!',
    rounds: [
      [tell('Walk on the moon! Big, slow steps!'), go('leo-do/astronaut', 'slow', 7), it('I_am:who@icon/me on:where the_moon:thing@bg/space', 'Where are you?')],
      [tell('Five! Four! Three! Two! One! Jump into the rocket!'), go('leo-do/jump', 'hop', 4), it('I_am:who@icon/me in:where the_rocket:thing@rocket', 'And where are you now?')],
      [tell('Oh! You are flying! Arms out!'), go('leo-as/bird', 'sway'), it('I:who@icon/me can:doing@icon/yes fly:doing@leo-as/bird', 'Can you fly? Tell me!')],
    ],
  },
  d21: {
    name: 'Walk like a duck!', intro: 'Quack! My babies walk behind me! Come, you too!', end: 'Quack, quack! Now you are in my family!',
    rounds: [
      [tell('Walk like a duck! Waddle, waddle, quack!'), go('leo-as/duck', 'sway'), it('I_am:who@icon/me a_duck:thing@duck', 'Who are you?')],
      [tell('Jump like a frog! Three big jumps! One! Two! Three!'), go('leo-as/frog', 'hop', 4), it('Three:desc@many;3|icon/dot jumps:thing@leo-as/frog', 'How many jumps?')],
      [tell('Clap your hands! Four times! One! Two! Three! Four!'), go('leo-do/clap', 'hop', 4), it('Four:desc@many;4|icon/dot claps:thing@leo-do/clap', 'How many claps?')],
    ],
  },
  d22: {
    name: 'Robot finder', intro: 'Beep! I am a finder robot! You are one too!', end: 'Beep! My battery is empty! You are the better robot!',
    rounds: [
      [tell('Walk like a robot! Beep! Boop!'), go('leo-as/robot', 'march'), it('I_am:who@icon/me a_robot:thing@robot', 'Who are you?')],
      [tell('Beep! Find something small and blue! Go!'), hunt('icon/blue'), any('It:who@car is:doing a:small small:desc@small;sticker/car blue:desc@icon/blue car:thing@car', 'What is it? Is it small? Is it blue?')],
      [tell('Beep! Find something big and soft! Go!'), hunt('leo-do/search'), any('It:who@wash/pillow is:doing a:small big:desc soft:desc pillow:thing@wash/pillow', 'What is it? Tell me!')],
    ],
  },
  d23: {
    name: 'Two things at once', intro: 'My bus is slow! So let’s do two things at once!', end: 'I can do two things too! I can eat and eat!',
    rounds: [
      [tell('Jump and clap! Jump and clap!'), go('leo-do/clap'), it('I_can:doing@icon/yes jump:doing@leo-do/jump and:small@icon/plus clap:doing@leo-do/clap', 'What can you do?')],
      [tell('Drive the bus and sing! La, la, la!'), go('leo-do/drive', 'sway'), it('I_can:doing@icon/yes drive:doing@leo-do/drive and:small@icon/plus sing:doing@leo-do/sing', 'And now? What can you do?')],
      [tell('Spin around and laugh! Ha ha ha!'), go('leo-do/spin', 'spin'), it('I_can:doing@icon/yes spin:doing@leo-do/spin and:small@icon/plus laugh:doing@leo-is/laugh', 'What can you do?')],
    ],
  },
  d24: {
    name: 'Pull the big fish!', intro: 'Take your fishing rod! Something is moving!', end: 'Now we are all wet! Shake, shake, shake!',
    rounds: [
      [tell('Pull! Pull! Pull! It is so heavy!'), go('leo-do/pull', 'sway'), it('It:who@fish is:doing a:small big:desc@big;paint/fish-orange orange:desc fish:thing@paint/fish-orange', 'Wow! What is it?', 'big:paint/fish-orange')],
      [tell('Splash! You fell in! Swim! Swim!'), go('leo-do/swim', 'sway'), it('I:who@icon/me see:doing@icon/eyes a_fish:thing@fish and:small@icon/plus a_frog:thing@frog', 'What do you see in the water?', 'duo:sticker/fish|sticker/frog')],
      [tell('Walk like a crab! Sideways! Click, clack!'), go('leo-do/crab', 'sway'), it('I_am:who@icon/me a_crab:thing@leo-do/crab', 'Who are you?')],
    ],
  },
  d25: {
    name: 'Show and tell', intro: 'Show and tell! But slowly, please! Like a turtle!', end: 'Wonderful! You are fast! Everybody is faster than me!',
    rounds: [
      [tell('Bring me something from your room! Slowly!'), hunt('leo-do/show', 16), any('I_have:doing@have;people/leo-stand|sticker/car a:small car:thing@car', 'Oh, how nice! What do you have?')],
      [tell('Now bring me something to read!'), hunt('sticker/book', 16), it('I_have:doing@have;people/leo-stand|sticker/book a:small book:thing@book', 'What do you have?')],
      [tell('And now, bring me something to wear!'), hunt('sticker/hat', 16), any('I_have:doing@have;people/leo-stand|sticker/hat a:small hat:thing@hat', 'What do you have now?')],
    ],
  },
  d26: {
    name: 'Touch your nose!', intro: 'Let’s play nose and ear! First slow, and then fast!', end: 'Yaaawn! And I touch my bed! Good night!',
    rounds: [
      [tell('Touch your nose!'), go('leo-do/nose', 'still', 4), it('This_is:small@icon/this my:desc@icon/me nose:thing@leo-do/nose', 'What is this?', 'leo-do/nose')],
      [tell('Touch your ear!'), go('leo-do/ear', 'still', 4), it('This_is:small@icon/this my:desc@icon/me ear:thing@leo-do/ear', 'And what is this?', 'leo-do/ear')],
      [tell('Go to somebody! Touch their nose!'), hunt('people/mum-stand', 9), it('This_is:small@icon/this your:desc@people/mum-stand nose:thing', 'Tell them! Whose nose is it?')],
      [tell('Very fast! Nose, ear, nose, ear, nose, ear!'), go('leo-do/ear', 'fast', 6), it('This_is:small@icon/this my:desc@icon/me ear:thing@leo-do/ear', 'Stop! What is this?', 'leo-do/ear')],
    ],
  },
  d27: {
    name: 'Past the guard!', intro: 'Shh! The guard is asleep! Let’s walk past him!', end: 'We did it! He only saw a statue!',
    rounds: [
      [tell('Walk on your toes! Shh!'), go('leo-do/tiptoe', 'sneak'), freeze(), any('This:small@icon/this is:doing a:small chair:thing@home/chair', 'Phew! Touch something near you! What is this?')],
      [tell('Now crawl like a cat! Shh!'), go('leo-as/cat', 'sneak'), freeze(), any('That:small@icon/this is:doing a:small bed:thing@home/bed', 'Point far away! What is that?')],
      [tell('Small steps! Like a mouse!'), go('leo-as/mouse', 'sneak'), freeze(), any('This:small@icon/this is:doing a:small book:thing@book', 'Touch something near you! What is this?')],
    ],
  },
  d28: {
    name: 'Snowball fight!', intro: 'Brr! It is so cold! Let’s move!', end: 'Wheee! Now I am warm!',
    rounds: [
      [tell('Walk like a penguin! Arms down, feet out!'), go('leo-as/penguin', 'sway'), it('I_am:who@icon/me a_penguin:thing@people/pingo-stand', 'Who are you?')],
      [tell('Make a snowball! Throw it! Again! Again!'), go('leo-do/throw', 'fast'), it('I:who@icon/me have:doing a:small snowball:thing@prop/snowball', 'What do you have?')],
      [tell('Run! Get a hat! Put it on!'), hunt('sticker/hat', 15), it('This_is:small@icon/this my:desc@icon/me hat:thing@hat', 'Oh! Whose hat is it?')],
    ],
  },
  d29: {
    name: 'The magic word at home', intro: 'The magic word works at home too! Try it!', end: 'Say please, and a panda gives you a hug!',
    rounds: [
      [tell('Run to somebody! Ask for a hug! And say please!'), hunt('leo-do/hug', 20), { say: S('Can_I_have:ask@icon/give a_hug,:thing@leo-do/hug please:small@icon/please', '?'), ask: 'Did it work? Now ask me!' }],
      [tell('Carry my shopping bag! It is so heavy!'), go('leo-do/carry', 'slow'), { say: S('Can_I_have:ask@icon/give some_water,:thing@cure/water please:small@icon/please', '?'), ask: 'Puh! You are thirsty! What do you say?', pic: 'cure/water' }],
      [tell('Dance for me, and you get a cookie!'), go('leo-do/dance'), { say: S('Can_I_have:ask@icon/give a_cookie,:thing@cookie please:small@icon/please', '?'), ask: 'Bravo! How do you ask?', pic: 'sticker/cookie' }],
    ],
  },
  d30: {
    name: 'Guess the animal!', intro: 'Look at my secret picture! Play the animal! Somebody must guess!', end: 'Bravo! You are all magic animals!',
    rounds: [
      [tell('Shh! This is your animal! Play it!', 'sticker/elephant'), go('leo-as/elephant', 'stomp', 8), it('Yes,:ask@icon/yes it:who is:doing', 'Do they say: Is it an elephant? What do you say?', 'sticker/elephant')],
      [tell('Next one! Shh! Play it!', 'sticker/frog'), go('leo-as/frog', 'hop', 8), it('No,:ask@icon/no it:who isn’t:doing', 'And do they say: Is it a cow? What do you say?', 'sticker/frog')],
      [tell('Now they play an animal! And you guess!'), hunt('people/mum-stand', 10), { say: S('Is_it:ask@owl/think a:small lion:thing@lion', '?'), ask: 'What is it? Ask them!', open: true }],
    ],
  },
  d31: {
    name: 'You are the pilot', intro: 'Arms out! Today you are the pilot!', end: 'You are the best pilot in the sky!',
    rounds: [
      [tell('Fly left! Fly right! Up! And down!'), go('leo-as/bird', 'sway', 7), any('I:who@icon/me see:doing@icon/eyes a:small small:desc@small;paint/house-red house:thing@paint/house-red', 'Look down! What do you see?')],
      [tell('Wave to the people! Hello, hello!'), go('people/leo-wave', 'sway'), it('Good_morning:ask@icon/first Dilly:who@people/dilly-stand', 'Dilly is flying next to us! What do you say?', 'people/dilly-cheer')],
      [tell('Now we land! Slowly! Sit down! Bump!'), go('leo-do/sit', 'slow', 5), it('Thank_you:ask@icon/please for:small the_ride:thing@prop/airballoon', 'We are back! What do you say?', 'prop/airballoon')],
    ],
  },
  d32: {
    name: 'Do it, stop, tell me!', intro: 'Elephants never forget! And you? Let’s see!', end: 'You never forget! You are like an elephant!',
    rounds: [
      [tell('Dance! Dance! Dance!'), go('leo-do/dance'), it('I:who@icon/me danced:doing@was;leo-do/dance', 'Stop! What did you do?', 'was:leo-do/dance')],
      [tell('Jump! Jump! Jump!'), go('leo-do/jump'), it('I:who@icon/me jumped:doing@was;leo-do/jump', 'Stop! What did you do?', 'was:leo-do/jump')],
      [tell('Clap! Clap! Clap!'), go('leo-do/clap', 'sway', 5), it('I:who@icon/me clapped:doing@was;leo-do/clap', 'Stop! What did you do?', 'was:leo-do/clap')],
      [tell('March! Left, right, left, right!'), go('leo-do/march', 'march'), it('I:who@icon/me marched:doing@was;leo-do/march', 'Stop! What did you do?', 'was:leo-do/march')],
    ],
  },
  d33: {
    name: 'Go, and come back!', intro: 'I always walk far! Now you walk!', end: 'What a long trip! Do you want some water?',
    rounds: [
      [tell('Go to the door! Touch it! Come back!'), hunt('leo-do/run', 11), it('I:who@icon/me went:doing@icon/walk to:small the_door:where', 'Where did you go?')],
      [tell('Go to the window! Look out! Come back!'), hunt('leo-do/search', 13), any('I:who@icon/me saw:doing@icon/eyes a:small car:thing@car', 'What did you see?')],
      [tell('Go to the kitchen! Smell the food! Come back!'), hunt('leo-do/run', 15), it('I:who@icon/me went:doing@icon/walk to:small the_kitchen:where@bg/kitchen', 'Where did you go?', 'bg/kitchen')],
    ],
  },
  d34: {
    name: 'The champion!', intro: 'Sports news! Here is the strongest kid in the world!', end: 'Ladies and gentlemen! The champion!',
    rounds: [
      [tell('Lift the elephant! Up! Up! Up!'), go('leo-do/lift', 'slow'), it('I:who@icon/me lifted:doing@was;leo-do/lift an:small elephant:thing@elephant', 'Wow! What did you do, champion?', 'sticker/elephant')],
      [tell('Kick the ball to the moon!'), go('leo-do/kick', 'fast'), it('I:who@icon/me kicked:doing@was;leo-do/kick the:small ball:thing@ball', 'And then? What did you do?', 'sticker/ball')],
      [tell('And now, the winner’s dance!'), go('leo-do/dance', 'fast'), it('I:who@icon/me danced:doing@was;leo-do/dance', 'And then? What did you do?', 'was:leo-do/dance')],
    ],
  },
  d35: {
    name: 'Say it, then do it!', intro: 'I can see tomorrow! First you say it, then you do it!', end: 'Meow! It all came true! You are magic!',
    rounds: [
      [it('I_will:doing@icon/tomorrow jump:doing@will;leo-do/jump', 'Look in my ball! What will you do?', 'will:leo-do/jump'), tell('I knew it! Go!'), go('leo-do/jump')],
      [it('I_will:doing@icon/tomorrow spin:doing@will;leo-do/spin', 'And now? What will you do?', 'will:leo-do/spin'), tell('Yes! Spin around!'), go('leo-do/spin', 'spin')],
      [it('I_will:doing@icon/tomorrow swim:doing@will;leo-do/swim', 'Look! What will you do?', 'will:leo-do/swim'), tell('Splash! Swim!'), go('leo-do/swim', 'sway')],
      [it('I_will:doing@icon/tomorrow sleep:doing@will;leo-do/sleep', 'And last? What will you do?', 'will:leo-do/sleep'), tell('Shh! Lie down! Sleep!'), go('leo-do/sleep', 'still', 5)],
    ],
  },
  d36: {
    name: 'Power for the machine', intro: 'My machine is empty! It needs your power! Move!', end: 'Zzzip! Full power! Thank you!',
    rounds: [
      [it('I_will:doing@icon/tomorrow dance:doing@will;leo-do/dance', 'What will you do?', 'will:leo-do/dance'), tell('Go! Dance! Faster!'), go('leo-do/dance', 'fast'), it('I:who@icon/me danced:doing@was;leo-do/dance', 'Stop! What did you do?', 'was:leo-do/dance')],
      [it('I_will:doing@icon/tomorrow jump:doing@will;leo-do/jump', 'What will you do now?', 'will:leo-do/jump'), tell('Go! Jump! Higher!'), go('leo-do/jump', 'fast'), it('I:who@icon/me jumped:doing@was;leo-do/jump', 'Stop! What did you do?', 'was:leo-do/jump')],
    ],
  },
  d37: {
    name: 'Doctor’s gym', intro: 'Welcome to the doctor’s gym! Moving is good for you!', end: 'You are very healthy! One hug, three times a day!',
    rounds: [
      [tell('Run! Run! Faster! Faster!'), go('leo-do/run', 'fast', 8), it('I_am_tired:desc@leo-is/tired because:ask@icon/because I_ran:thing@leo-do/run', 'Puh! Are you tired? Why?', 'leo-is/tired')],
      [tell('It is snowing! Brr! Shake, shake, shake!'), go('leo-is/cold', 'fast'), it('I_am_cold:desc@leo-is/cold because:ask@icon/because it_is_snowing:thing@prop/snowman', 'Oh! Are you cold? Why?', 'leo-is/cold')],
      [tell('Tickle your tummy! Ha ha ha!'), go('leo-is/laugh', 'sway'), any('I_am_happy:desc@leo-is/happy because:ask@icon/because it_is_fun:thing@leo-is/laugh', 'Are you happy? Why?', 'leo-is/happy')],
    ],
  },
  d38: {
    name: 'Three in a row', intro: 'Slowly, Benny! First, then, last! Remember all three!', end: 'You didn’t forget anything! I forgot two!',
    rounds: [
      [tell('First, jump!'), go('leo-do/jump', 'hop', 4), tell('Then, clap!'), go('leo-do/clap', 'sway', 4), tell('Last, dance!'), go('leo-do/dance', 'hop', 4), it('First,:where@icon/first I:who@icon/me jumped:doing@was;leo-do/jump', 'What was first?', 'step:1|leo-do/jump'), it('Then,:where@icon/then I:who@icon/me clapped:doing@was;leo-do/clap', 'And then?', 'step:2|leo-do/clap'), it('Last,:where@icon/last I:who@icon/me danced:doing@was;leo-do/dance', 'And last?', 'step:3|leo-do/dance')],
      [tell('Again! First, stamp your feet!'), go('leo-do/stamp', 'stomp', 4), tell('Then, march!'), go('leo-do/march', 'march', 4), tell('Last, hop like a frog!'), go('leo-as/frog', 'hop', 4), it('First,:where@icon/first I:who@icon/me stamped:doing@was;leo-do/stamp', 'What was first?', 'step:1|leo-do/stamp')],
    ],
  },
  d39: {
    name: 'Play the story!', intro: 'We don’t read this story! We play it!', end: 'The end! Ha ha! Puff! Oops! My poor hat!',
    rounds: [
      [tell('Once upon a time, there was a giant! Walk like a giant! Boom! Boom!'), go('leo-as/giant', 'stomp', 7), it('There_was:doing a:small giant:who@leo-as/giant', 'Who was there?', 'leo-as/giant')],
      [tell('One day, he saw a mouse! Be the mouse! Run!'), go('leo-as/mouse', 'fast'), it('He_saw:doing@icon/eyes a:small mouse:who@mouse', 'What did the giant see?', 'sticker/mouse')],
      [tell('The giant laughed! And then they danced! Dance!'), go('leo-do/dance', 'hop', 7), it('They:who@duo;leo-as/giant|sticker/mouse danced:doing@was;leo-do/dance together:small', 'And what did they do?', 'duo:leo-as/giant|sticker/mouse')],
    ],
  },
  d40: {
    name: 'Dance with your friends!', intro: 'All your friends want to dance with you!', end: 'Hooray! What a party!',
    rounds: [
      [tell('Dance like Dilly the duck!'), go('leo-as/duck', 'sway'), freeze(), it('I_can:doing@icon/yes dance:doing@leo-do/dance like_a_duck:thing@people/dilly-stand', 'What can you do?', 'people/dilly-cheer')],
      [tell('Dance like Bolt the robot!'), go('leo-as/robot', 'march'), freeze(), it('I_can:doing@icon/yes dance:doing@leo-do/dance like_a_robot:thing@people/bolt-stand', 'What can you do?', 'people/bolt-cheer')],
      [tell('Dance like Ella the elephant!'), go('leo-as/elephant', 'stomp'), freeze(), it('I_can:doing@icon/yes dance:doing@leo-do/dance like_an_elephant:thing@people/ella-stand', 'What can you do?', 'people/ella-cheer')],
      [tell('And now, dance like you!'), go('leo-do/dance', 'fast', 8), it('I_can:doing@icon/yes speak:doing@owl/talk English:thing@sticker/book', 'Now tell everybody! Very, very loud!')],
    ],
  },
  d41: {
    name: 'Three wishes', intro: 'You have three wishes! But you must do them!', end: 'Puh! Now my magic is all gone! Thank you, my friend!',
    rounds: [
      [it('I:who@icon/me want_to:doing@icon/want fly:doing@leo-do/fly', 'What do you want to do?', 'want:leo-do/fly'), tell('Abracadabra! Arms out! Fly!'), go('leo-as/bird', 'sway')],
      [it('I:who@icon/me want_to_be:doing@icon/want a:small lion:thing@lion', 'And what do you want to be?', 'want:sticker/lion'), tell('Abracadabra! You are a lion! Roar!'), go('leo-as/lion', 'stomp')],
      [any('I:who@icon/me want_to:doing@icon/want dance:doing@leo-do/dance', 'And now your own wish! What do you want to do?'), tell('Abracadabra! Your wish comes true! Do it!'), go('icon/want', 'hop', 8)],
    ],
  },
  d42: {
    name: 'Get somebody, and play!', intro: 'Playing alone is boring! Let’s get somebody!', end: 'That was great! I am not bored now!',
    rounds: [
      [tell('Run! Get somebody! Take a hand, and come back!'), hunt('leo-do/pull', 18), it('Let’s:who@icon/idea dance:doing@leo-do/dance', 'Are you two? Good! What can we do?', 'lets:leo-do/dance'), tell('Yes! Dance together!'), go('leo-do/dance')],
      [it('Let’s:who@icon/idea jump:doing@leo-do/jump', 'More, more! What can we do now?', 'lets:leo-do/jump'), tell('Hold hands, and jump! Hop, hop, hop!'), go('leo-do/jump')],
      [any('Let’s:who@icon/idea sing:doing@leo-do/sing a_song:thing@icon/note', 'And now your own idea! What can we do?'), tell('Good idea! Do it together!'), go('icon/idea', 'sway', 8)],
    ],
  },
  d43: {
    name: 'Yes? Then show me!', intro: 'I ask you a question. Say yes, or no! And then you show me!', end: 'You are a real little monster! My friend!',
    rounds: [
      [any('Yes,:ask@icon/yes I:who@icon/me do:doing', 'Do you like dancing?', 'leo-do/dance'), tell('Then show me! Dance!'), go('leo-do/dance')],
      [any('Yes,:ask@icon/yes I:who@icon/me do:doing', 'Do you walk like a monster?', 'monster/green'), tell('Show me! Big feet! Big arms! Grrr!'), go('leo-as/giant', 'stomp', 7)],
      [any('No,:ask@icon/no I:who@icon/me don’t:doing', 'Do you snore?', 'icon/zzz'), tell('Show me! Lie down, and snore! Chrrr!'), go('leo-do/sleep', 'still', 6)],
    ],
  },
  d44: {
    name: 'One day in one minute', intro: 'We play a whole day! Quick, quick! My clock is running!', end: 'Good night! And cock-a-doodle-doo! Good morning!',
    rounds: [
      [tell('It is morning! Wake up! Stretch!'), go('leo-do/wakeup', 'grow', 5), tell('Brush your teeth! Quick, quick!'), go('leo-do/brush', 'fast', 5), it('Every_morning,:where@icon/morning I:who@icon/me brush:doing@leo-do/brush my:small teeth:thing@cure/toothbrush', 'What do you do every morning?', 'morn:leo-do/brush')],
      [tell('Now it is day! Run to school!'), go('leo-do/run', 'fast', 5), tell('Play outside! Kick the ball!'), go('leo-do/kick', 'hop', 5), any('Every_day,:where@icon/sun I:who@icon/me play:doing@leo-do/kick outside:where@sticker/tree', 'What do you do every day?', 'noon:leo-do/kick')],
      [tell('It is night! Wash your face!'), go('leo-do/wash', 'sway', 5), tell('Go to bed! Shh! Close your eyes!'), go('leo-do/sleep', 'still', 5), any('Every_night,:where@icon/night I:who@icon/me hug:doing@leo-do/hug my:small teddy:thing@teddy', 'What do you do every night?', 'night:leo-do/hug')],
    ],
  },
  d45: {
    name: 'You are the telephone!', intro: 'Oh no! My telephones are broken! You are my telephone now! You can run!', end: 'Thank you! You are the fastest telephone in the sea!',
    rounds: [
      [tell('Run to somebody! Say: Hello! How are you? And come back!'), hunt('leo-do/run', 18), any('I_am_fine,:desc@leo-is/happy thank_you:small@icon/please', 'And? What did they say?')],
      [tell('Run again! Ask them: Do you like fish?'), hunt('sticker/fish', 18), any('Yes,:ask@icon/yes I:who@icon/me do:doing', 'What did they say? Yes, or no?')],
      [tell('Last call! Give somebody a big hug! It is from me, with eight arms!'), hunt('leo-do/hug', 16), any('Thank_you,:ask@icon/please Otto:who@people/otto-stand', 'Hee hee! What did they say?', 'people/otto-cheer')],
    ],
  },
  d46: {
    name: 'You are my eyes!', intro: 'My eyes are bad! Please run, look, and tell me! You are my eyes!', end: 'Now I can see your house in my head! Thank you!',
    rounds: [
      [tell('Run to the kitchen! Count the chairs! And come back!'), hunt('home/chair', 16), any('There_are:ask@icon/there four:desc@many;4|icon/dot chairs:who@home/chair', 'How many chairs are there?', 'home/chair')],
      [tell('Look under your bed! What is there?'), hunt('home/bed', 16), any('There_is:ask@icon/there a:small sock:who@wash/sock', 'And? What is there under the bed?', 'home/bed')],
      [tell('Now dig like me! Dig, dig, dig!'), go('leo-do/dig', 'fast'), any('There_is:ask@icon/there a:small cow:who@cow', 'You are out! Look around! What is there?')],
    ],
  },
  d47: {
    name: 'Look, run, tell!', intro: 'I want to paint your family! But I can’t see them! Run and look for me!', end: 'Thank you! Now I can paint them! Oh, how beautiful!',
    rounds: [
      [tell('Run to somebody! Look at the hair! Then come back!'), hunt('people/mum-stand', 16), any('She:who@people/mum-stand has:doing long_hair:thing@who/w1', 'Tell me! What does the hair look like?', 'people/mum-stand')],
      [tell('Run again! What does he wear? What does she wear? Look well!'), hunt('people/dad-stand', 16), any('He:who@people/dad-stand has:doing a:small blue:desc@icon/blue shirt:thing@paint/shirt-blue', 'What did you see? Tell me!', 'people/dad-stand')],
      [tell('Now you have very long hair! Swing it! Left! Right!'), go('leo-as/blond', 'sway'), it('I:who@icon/me have:doing long_hair:thing@leo-as/blond', 'Oh! How beautiful! What do you have?', 'leo-as/blond')],
    ],
  },
  d48: {
    name: 'The little magpie', intro: 'Today you are a magpie! Fly, and bring me something! But ask first!', end: 'You are a very good bird! Now bring everything back, please!',
    rounds: [
      [tell('Fly to Mum! Bring me something that is hers!'), hunt('leo-as/bird', 18), any('This_is:small@icon/this Mama’s:who@people/mum-stand bag:thing@prop/handbag', 'Oh! What is it? Whose is it?')],
      [tell('Now bring me something that is Dad’s! Something big!'), hunt('leo-as/bird', 18), any('This_is:small@icon/this Papa’s:who@people/dad-stand shoe:thing@home/shoe', 'Ha ha! What is it? Whose is it?')],
      [tell('And now, fly over the trees! Up, and down!'), go('leo-as/bird', 'sway', 7), it('I_am:doing a:small bird:thing@bird', 'Look at you! What are you?', 'leo-as/bird')],
    ],
  },
  d49: {
    name: 'Faster than a snail', intro: 'I am the fastest snail in the world! Can you be faster than me? Let’s see!', end: 'Okay, okay! You are faster than me! But my house is nicer!',
    rounds: [
      [tell('Run on the spot! Faster than a dog! Faster than a car!'), go('leo-do/run', 'fast', 7), it('I:who@icon/me am:doing faster:desc@icon/more than:small a:small snail:thing@snail', 'Puh! Who is faster? You, or me?', 'than:fast|leo-do/run|sticker/snail')],
      [tell('Stretch! You are taller than a giraffe! Up, up, up!'), go('leo-do/stretch', 'grow', 6), it('I:who@icon/me am:doing taller:desc@icon/more than:small a:small giraffe:thing@giraffe', 'Wow! Are you tall? Tell me!', 'sticker/giraffe')],
      [tell('And now the hardest race! Go very, very slow! Slower than a snail!'), go('leo-do/tiptoe', 'slow', 8), it('I:who@icon/me am:doing slower:desc@icon/more than:small a:small snail:thing@snail', 'Oh no! I was first! What are you?', 'than:slow|leo-do/tiptoe|sticker/snail')],
    ],
  },
  d50: {
    name: 'World champion', intro: 'The king is looking for the best jumper in the world! Is it you?', end: 'You are the best! Here is my crown! It is a little bit too big for you!',
    rounds: [
      [tell('Jump! Higher! Higher! The highest jump in the world!'), go('leo-do/jump', 'fast'), it('I:who@icon/me am:doing the:small best:desc@crown', 'Unbelievable! Who is the best?', 'leo-do/medal')],
      [tell('Roar! Louder than me! One, two, three, roar!'), go('leo-as/lion', 'stomp', 6), it('I:who@icon/me am:doing the:small loudest:desc@crown', 'My ears! My poor ears! Who is the loudest?', 'leo-as/lion')],
      [tell('Now walk like a king! Slowly! Wave to the people!'), go('people/leo-wave', 'slow', 7), it('I:who@icon/me am:doing the:small king:thing@crown', 'Hello, hello! And who are you?', 'sticker/crown')],
    ],
  },
  d51: {
    name: 'The fashion show', intro: 'I need a model! You! Come, and show me some clothes! But they are a little bit funny!', end: 'What a show! Now bring back the shoes, please!',
    rounds: [
      [tell('Run! Get Papa’s shoes, and put them on!'), hunt('home/shoe', 20), it('The:small shoes:thing@home/shoe are:doing too:small@icon/much big:desc@elephant', 'Oh! Look at your feet! How are the shoes?', 'leo-too/shoes')],
      [tell('Now walk like a model! Slowly! Slowly! Don’t fall!'), go('leo-too/shoes', 'slow', 8), it('I:who@icon/me can’t:small@icon/no run:doing@leo-do/run', 'Hurry up! Can you run?', 'cant:leo-do/run')],
      [tell('Boom! Boom! The music is so loud! Cover your ears, and stomp!'), go('leo-too/music', 'stomp', 6), it('The:small music:thing@prop/speaker is:doing too:small@icon/much loud:desc@icon/loud', 'What? What? I can’t hear you! What is wrong?', 'leo-too/music')],
    ],
  },
  d52: {
    name: 'Yes, but no!', intro: 'I am Sid! And Sam is here, too! We play a game: yes, but no!', end: 'Super! I like you! And Sam likes you, too!',
    rounds: [
      [tell('You can jump, but you can’t laugh! Look at me! Jump!'), go('leo-do/jump', 'fast', 8), it('I:who@icon/me can:small@icon/yes jump,:doing@leo-do/jump but:small@icon/but I:who@icon/me can’t:small@icon/no laugh:doing@leo-is/laugh', 'Did you laugh? What can you do? And what can’t you do?', 'but:leo-do/jump|leo-is/laugh')],
      [tell('Now you can dance, but your feet can’t move! Only your arms!'), go('leo-do/dance', 'sway', 8), it('I:who@icon/me can:small@icon/yes dance,:doing@leo-do/dance but:small@icon/but I:who@icon/me can’t:small@icon/no walk:doing@people/leo-walk1', 'Ha ha! What can you do? And what can’t you do?', 'but:leo-do/dance|people/leo-walk1')],
      [tell('And now run, and touch something that you like!'), hunt('leo-do/touch', 16), any('I:who@icon/me like:doing@icon/heart my:small bed,:thing@home/bed but:small@icon/but I:who@icon/me don’t_like:doing@icon/no spiders:thing@spider', 'What do you like? And what don’t you like?', 'but:home/bed|sticker/spider')],
    ],
  },
  d53: {
    name: 'You are the boss', intro: 'I am very big, but today you are the boss! Tell me what I must do!', end: 'Yes, boss! Good night, boss!',
    rounds: [
      [tell('Boom, boom, boom! I am running in my house! Run with me!'), go('leo-do/run', 'stomp', 6), it('Don’t:ask@icon/dont run:doing@leo-do/run', 'Oh! The cups are falling! What do you say to me?', 'no:leo-do/run')],
      [tell('Now I am singing and dancing! Dance with me!'), go('leo-do/dance', 'fast', 7), freeze(4), it('Don’t:ask@icon/dont move:doing@leo-do/freeze', 'Shh! There is a bird on my nose! What do you say to me?', 'no:leo-do/dance')],
      [tell('Now walk on your toes! The little mouse is sleeping!'), go('leo-do/tiptoe', 'sneak', 8), it('You:who@icon/you must:small@icon/must be:doing quiet:desc@leo-do/quiet', 'And what must I do?', 'must:leo-do/quiet')],
    ],
  },
  d54: {
    name: 'The weather walk', intro: 'Come outside with me! I make the weather, and you walk!', end: 'What a walk! Rain, wind and snow! And you are not wet at all!',
    rounds: [
      [tell('Drip, drop! It is raining! Jump from puddle to puddle!'), go('leo-do/puddle', 'hop', 7), it('When:ask@icon/when it_rains,:where@icon/rain I:who@icon/me jump:doing@leo-do/puddle', 'What do you do when it rains?', 'when:rain|leo-do/puddle')],
      [tell('Whoosh! So much wind! Walk against the wind! Hold your hat!'), go('leo-do/wind', 'slow', 8), it('When:ask@icon/when it_is_windy,:where@icon/wind I:who@icon/me hold:doing my:small hat:thing@hat', 'What do you do when it is windy?', 'when:wind|leo-do/wind')],
      [tell('Snow! Snow! Throw snowballs! Left, right, left, right!'), go('leo-do/throw', 'fast', 7), it('When:ask@icon/when it_snows,:where@icon/snow I:who@icon/me throw:doing@leo-do/throw snowballs:thing@prop/snowball', 'What do you do when it snows?', 'when:snow|leo-do/throw')],
    ],
  },
  d55: {
    name: 'Walk like a mummy', intro: 'Do you want to be a mummy? I will show you! It is easy!', end: 'You are a very good mummy! Now you can sleep for one thousand years!',
    rounds: [
      [tell('Arms up! Don’t bend your legs! Step! Step! Step!'), go('leo-do/mummy', 'march', 8), it('I:who@icon/me am:doing a:small mummy:thing@people/tut-stand', 'Aaah! Who are you?', 'leo-do/mummy')],
      [tell('Now walk to your mummy, or your daddy! And give them a big hug!'), hunt('leo-do/hug', 18), any('This_is:small@icon/this my:small mummy:who@people/mum-stand', 'Oh! How nice! Who is it?', 'leo-do/hug')],
      [tell('Now lie down! Don’t move! You are one thousand years old!'), go('leo-do/sleep', 'still', 7), it('I:who@icon/me must:small@icon/must sleep,:doing@leo-do/sleep but:small@icon/but I:who@icon/me want_to:small@icon/want play:doing@leo-do/play', 'Hey! Mummy! Do you want to sleep?', 'but:leo-do/sleep|leo-do/play')],
    ],
  },
  d56: {
    name: 'The detective is watching', intro: 'I see everything! Do what I say, and then I have some questions!', end: 'You always say the truth! You can be my partner!',
    rounds: [
      [tell('Hop like a frog! Hop, hop, hop! I am watching!'), go('leo-as/frog', 'hop', 7), it('Yes,:ask@icon/yes I:who@icon/me did:doing', 'Hmm! I have a question! Did you hop?', 'can:leo-as/frog')],
      [tell('Now walk very quietly! Don’t sing! Don’t dance!'), go('leo-do/tiptoe', 'sneak', 7), it('No,:ask@icon/no I:who@icon/me didn’t:doing', 'Hmm! Did you dance?', 'cant:leo-do/dance')],
      [tell('Look for something very small, and bring it to me!'), hunt('leo-do/lens', 18), any('I:who@icon/me found:doing@leo-do/lens a:small little:desc car:thing@car', 'Aha! What did you find?', 'leo-do/lens')],
    ],
  },
  d57: {
    name: 'You are the star', intro: 'Darling! We need you in our film! Are you ready? Camera!', end: 'Cut! Fantastic! You are a star, darling!',
    rounds: [
      [tell('Action! Run in slow motion! Very, very, very slowly!'), go('leo-do/run', 'slow', 8), it('I:who@icon/me am_going_to:ask@icon/soon win:doing@leo-do/medal', 'Cut! What is going to happen?', 'soon:leo-do/medal')],
      [tell('Action! You are on the ice! Whoa! Whoa! Don’t fall!'), go('film/slip', 'sway', 7), it('I:who@icon/me am_going_to:ask@icon/soon fall:doing@film/slip2', 'Cut! Oh no! What is going to happen?', 'soon:film/slip')],
      [tell('Action! A dinosaur is coming! Make yourself very, very small!'), go('leo-do/hide', 'still', 6), it('It:who@icon/this is_going_to:ask@icon/soon eat:doing@leo-do/eat me:thing@icon/me', 'Cut! What is the dinosaur going to do?', 'soon:people/dina-cheer')],
    ],
  },
  d58: {
    name: 'You are the cake', intro: 'Hee, hee! Today I bake a cake! And the cake is you!', end: 'Mmm! You smell so good! May I have a little piece?',
    rounds: [
      [tell('First, you are an egg! Make yourself small and round! Don’t move!'), go('leo-do/small', 'still', 6), it('First,:where@icon/first I:who@icon/me am:doing an:small egg:thing@food/egg', 'What are you?', 'step:1|food/egg')],
      [tell('Then, I mix you! Round and round and round!'), go('leo-do/spin', 'spin', 6), it('Then:where@icon/then you:who@icon/you mix:doing@leo-do/mix me:thing@icon/me', 'Phew! And what do I do then?', 'step:2|leo-do/mix')],
      [tell('And last, you are in the oven! It is warm! You grow, and grow, and grow!'), go('leo-do/stretch', 'grow', 8), it('Now I:who@icon/me am:doing a:small cake:thing@cake', 'Ding! Ready! What are you now?', 'step:3|food/cake')],
    ],
  },
  d59: {
    name: 'Find a thing that…', intro: 'My feet are wet, and I am lazy! Can you find some things for me?', end: 'So many good things! You can always come over my bridge!',
    rounds: [
      [tell('Find a thing that you can sit on! Quick! Sit down!'), hunt('leo-do/sit', 18), any('It:who@icon/this is:doing a:small thing:thing@home/chair that:small@icon/that you:who@icon/you can:small sit_on:doing@leo-do/sit', 'What is it? Tell me!', 'home/chair')],
      [tell('Now be an animal that can jump! Go, go, go!'), go('leo-as/frog', 'hop', 7), it('I:who@icon/me am:doing an:small animal:thing@icon/animal that:small@icon/that can:small jump:doing@leo-do/jump', 'What are you?', 'leo-as/frog')],
      [tell('Find a thing that is very soft! Soft like my hair!'), hunt('leo-do/hug', 18), any('It:who@icon/this is:doing a:small thing:thing@wash/pillow that:small@icon/that is:doing very:small soft:desc', 'Ooh! What is it?', 'wash/pillow')],
    ],
  },
  d60: {
    name: 'The big dance', intro: 'Sixty days! Now everybody dances with us! Music!', end: 'Ladies and gentlemen! The star of the day! Hip, hip, hooray!',
    rounds: [
      [tell('Dance! Show me your best dance! Louder! Faster!'), go('leo-do/dance', 'spin', 9), it('I:who@icon/me can:small@icon/yes dance:doing@leo-do/dance', 'Wow! What can you do?', 'leo-do/dance')],
      [tell('Run, and get everybody! Mum, Dad, teddy! They must dance, too!'), hunt('people/mum-stand', 20), any('This_is:small@icon/this my:small family:who@people/dad-stand and:small we:who@icon/we are:doing dancing:doing@leo-do/dance', 'Oh! So many guests! Who is it?', 'people/dad-stand')],
      [tell('And now you are on the stage! Wave! Turn around! And bow!'), go('people/leo-wave', 'grow', 7), it('I:who@icon/me can:small@icon/yes speak:doing@leo-do/host English:thing@icon/star', 'Ladies and gentlemen! What can he do?', 'leo-do/host')],
    ],
  },
};

/** the days in between keep their own active game */
const PLAIN: Episode[] = ['echo', 'chant', 'find', 'build', 'judge', 'talk'];
/**
 * Today's games. The moving game comes third, in place of a sitting game, so the lesson stays as short as before.
 * From Day 21 there is a lot of talking, so both of the older sitting games make room for it.
 */
export function flowOf(day: Day): Episode[] {
  const f = day.flow ?? PLAIN;
  if (!MOVES[day.id]) return f;
  const out: Episode[] = day.n > 20 ? ['find', 'judge'] : [day.n % 2 ? 'find' : 'judge'];
  const rest = f.filter((e) => !out.includes(e));
  return [...rest.slice(0, 2), 'move', ...rest.slice(2)];
}

function moveGame(day: Day, world: World): GameData {
  const m = MOVES[day.id];
  return { g: 'move', up: MV.up[day.n % MV.up.length], bg: world.bg, cast: world.cast, intro: m.intro, end: m.end, acts: [...(m.first ?? []), ...m.rounds.flat()] };
}
export function moveEpisode(day: Day, world: World): SceneStory {
  return scene(world, MOVES[day.id].name, [{ do: 'game', game: moveGame(day, world) }]);
}

/** every line of today's moving game */
export function moveLines(day: Day): [string, Voice][] {
  const m = MOVES[day.id];
  if (!m || !day.world) return [];
  const { host, kid } = day.world.cast, acts = [...(m.first ?? []), ...m.rounds.flat()];
  const h = (t: string): [string, Voice] => [t, host.voice];
  return [
    ...MV.up.map((t): [string, Voice] => [t, 'hoot']), [MV.table, 'hoot'], h(m.intro), h(m.end), h(MV.loud),
    ...(acts.some((a) => 'say' in a && a.open) ? [h(MV.leo)] : []),
    ...(acts.some((a) => 'hunt' in a) ? [h(MV.back)] : []),
    ...(acts.some((a) => 'freeze' in a) ? [h(MV.freeze), h(MV.statue), h(MV.moved)] : []),
    ...acts.flatMap((a): [string, Voice][] => ('tell' in a ? [h(a.tell)] : 'say' in a ? [h(a.ask), [text(a.say as Sentence), kid.voice]] : [])),
  ];
}
