import { DAYS } from './course';
import type { Card, Day } from './types';

/*
 * The first page of the new lesson: the sentence of today and its picture. What he hears, what he sees and what
 * stands there are the same thing. A review day shows a sentence from each of the days it brings back.
 */
const FIRST: Record<number, string[]> = {
  1: ['I see a dog.'],
  2: ['This is a teddy.'],
  3: ['It is big.', 'It is small.'],
  4: ['I see a dog.', 'This is a teddy.', 'It is big.', 'It is small.'],
  5: ['The ball is red.'],
  6: ['I am happy.'],
  7: ['He is happy.', 'She is happy.'],
  8: ['I see a duck.', 'This is a robot.', 'The star is yellow.', 'I am happy.'],
  9: ['The dog is running.'],
  10: ['They are dancing.'],
  11: ['The boy is eating an apple.'],
  12: ['The dog is jumping.', 'They are dancing.', 'The boy is eating cake.'],
  13: ['I like pizza.', 'I don’t like broccoli.'],
  14: ['He likes carrots.'],
  15: ['I can jump.', 'I can’t fly.'],
  16: ['I like ice cream.', 'She likes cheese.', 'I can swim.'],
  17: ['The cat is under the bed.'],
  18: ['The bear is behind the tree.'],
  19: ['Where is the crown?'],
  20: ['The cat is on the bed.', 'The dog is in the box.', 'The frog is behind the rock.'],
  21: ['I see three ducks.'],
  22: ['It is a big red ball.'],
  23: ['I see a cat and a dog.'],
  24: ['I see three ducks.', 'It is a big red ball.', 'I see a cat and a dog.'],
  25: ['I have a pencil.'],
  26: ['This is my hat.', 'This is your hat.'],
  27: ['This is a crown.', 'That is a crown.'],
  28: ['I have a pencil.', 'This is my hat.', 'That is a crown.'],
  29: ['Can I have an apple, please?'],
  30: ['Is it a cat?'],
  // 31: no picture card for "Good morning!", "Here you are!" and "You’re welcome!"
  32: ['Yesterday, I danced.'],
  33: ['I went to the beach.', 'I ate a pizza.', 'I saw a lion.'],
  34: ['Yesterday, I danced.', 'I went to the zoo.', 'I saw a robot.'],
  35: ['Tomorrow, I will swim.'],
  36: ['Yesterday, I danced.', 'I am dancing.', 'Tomorrow, I will dance.'],
  37: ['I am sad because my kite is gone.'],
  38: ['First, I dig a hole.', 'Then, I plant a seed.', 'Last, I water the flower.'],
  39: ['Once upon a time, there was a frog.'],
  40: ['I went to the beach.', 'Tomorrow, I will swim.', 'I am happy because I have a balloon.', 'First, I dig a hole.'],
  41: ['I want to fly.'],
  42: ['Let’s play football!'],
  43: ['Do you eat socks?'],
  44: ['Every morning, I brush my teeth.'],
  45: ['I want to fly.', 'Let’s play football!', 'Do you eat socks?', 'Every day, I go to school.'],
  46: ['There is a cow in the kitchen.', 'There are three frogs in the bedroom.'],
  47: ['She has long hair.'],
  48: ['This is Mum’s bag.'],
  49: ['A rocket is faster than a car.'],
  50: ['The elephant is the biggest.'],
  51: ['The soup is too hot!'],
  52: ['I like cake, but I don’t like soup.'],
  53: ['Don’t run!', 'You must be quiet!'],
  54: ['When it rains, I jump in the puddles.'],
  55: ['The hat is too big!', 'I like cake, but I don’t like soup.', 'Don’t run!', 'When it rains, I jump in the puddles.'],
  56: ['Did you eat the cake?'],
  57: ['It is going to fall!'],
  58: ['You take an egg.', 'You mix it.', 'You put it in the oven.'],
  59: ['It is an animal that can fly.'],
  60: ['Who is your best friend?', 'What do you like?', 'Where do you live?', 'Why are you happy?'],
};

const textOf = (c: Card) => c.s.words.map((w) => w.t).join(' ') + c.s.end;

/** the sentences of the first page with their pictures; empty when the day has only its words (Day 31) */
export function firstOf(day: Day): Card[] {
  const cards = [...day.cards, ...(day.review ?? []).flat(), ...DAYS.filter((d) => d.n < day.n).reverse().flatMap((d) => d.cards)];
  return (FIRST[day.n] ?? []).flatMap((t) => cards.find((c) => textOf(c) === t) ?? []);
}

/** one line for the grown-up on the first page: which sentences the games of today are about */
export function gamesWith(day: Day): string {
  if (day.n === 31) return 'With “Here you are!” and “You’re welcome!”';
  const first = firstOf(day), old = (c: Card) => DAYS.some((d) => d.n < day.n && d.cards.some((k) => textOf(k) === textOf(c)));
  return first.length > 1 && first.every(old) ? 'With sentences from the last lessons' : `With “${textOf(first[0] ?? day.cards[0])}”`;
}
