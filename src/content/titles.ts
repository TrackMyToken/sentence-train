import { SPELL } from './lines';
import { MORE, isMore } from './more';
import { MOVES, flowOf } from './moves';
import type { Day, Episode } from './types';

/** The title of every game. He cannot read yet: when he taps Hoot, Hoot reads it, so all of them are recorded. */
const TITLE: Partial<Record<Episode, string>> = {
  echo: 'Say it with Leo!',
  chant: 'Clap and chant!',
  find: 'Find it!',
  build: 'Help Leo say it!',
  judge: 'Is Leo right?',
  talk: 'Your turn to talk!',
  mystery: 'What is in the box?',
  catch: 'Catch it!',
  snap: 'Photo time!',
  paint: 'Paint it!',
  face: 'Make a face!',
  hide: 'Hide and seek!',
  board: 'Fill the train!',
  coach: 'Be the coach!',
  spot: 'One, or many?',
  serve: 'Serve the food!',
  map: 'Find the treasure!',
  taste: 'Yummy or yucky?',
  lunch: 'Pack the lunch!',
  doit: 'Let’s move!',
  memory: 'Find two the same!',
  put: 'Put it there!',
  torch: 'Look with the torch!',
  detect: 'Where is it?',
  blank: 'Fill the rocket!',
  count: 'How many?',
  machine: 'Make a toy!',
  bus: 'Get on the bus!',
  fish: 'Catch the right fish!',
  missing: 'What is missing?',
  chat: 'Talk with your friend!',
  pop: 'Pop the balloon!',
};
export const EXTRA = { friend: 'A friend is here!', visit: 'Let’s talk!', again: 'Let’s practise these again!', magic: 'Magic words!', recall: SPELL.again, remember: 'Do you remember this?' };

export function titleOf(e: Episode, day: Day): string {
  if (e === 'move') return MOVES[day.id].name;
  if (e === 'sort') return day.sort?.prompt ?? 'Which one?';
  return isMore(e) ? MORE[e].caption : TITLE[e]!;
}
export const titlesOf = (day: Day) => flowOf(day).map((e) => titleOf(e, day));
