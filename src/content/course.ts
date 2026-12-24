import { d01 } from './days/d01';
import { d02 } from './days/d02';
import { d03 } from './days/d03';
import { d04 } from './days/d04';
import { d05 } from './days/d05';
import { d06 } from './days/d06';
import { d07 } from './days/d07';
import { d08 } from './days/d08';
import { d09 } from './days/d09';
import { d10 } from './days/d10';
import { d11 } from './days/d11';
import { d12 } from './days/d12';
import { d13 } from './days/d13';
import { d14 } from './days/d14';
import { d15 } from './days/d15';
import { d16 } from './days/d16';
import { d17 } from './days/d17';
import { d18 } from './days/d18';
import { d19 } from './days/d19';
import { d20 } from './days/d20';
import { d21 } from './days/d21';
import { d22 } from './days/d22';
import { d23 } from './days/d23';
import { d24 } from './days/d24';
import { d25 } from './days/d25';
import { d26 } from './days/d26';
import { d27 } from './days/d27';
import { d28 } from './days/d28';
import { d29 } from './days/d29';
import { d30 } from './days/d30';
import { d31 } from './days/d31';
import { d32 } from './days/d32';
import { d33 } from './days/d33';
import { d34 } from './days/d34';
import { d35 } from './days/d35';
import { d36 } from './days/d36';
import { d37 } from './days/d37';
import { d38 } from './days/d38';
import { d39 } from './days/d39';
import { d40 } from './days/d40';
import { d41 } from './days/d41';
import { d42 } from './days/d42';
import { d43 } from './days/d43';
import { d44 } from './days/d44';
import { d45 } from './days/d45';
import { d46 } from './days/d46';
import { d47 } from './days/d47';
import { d48 } from './days/d48';
import { d49 } from './days/d49';
import { d50 } from './days/d50';
import { d51 } from './days/d51';
import { d52 } from './days/d52';
import { d53 } from './days/d53';
import { d54 } from './days/d54';
import { d55 } from './days/d55';
import { d56 } from './days/d56';
import { d57 } from './days/d57';
import { d58 } from './days/d58';
import { d59 } from './days/d59';
import { d60 } from './days/d60';
import type { Day, Unit } from './types';

export const UNITS: Unit[] = [
  { n: 1, title: 'Naming and describing', colour: '#ff8a3d' },
  { n: 2, title: 'Who is doing what', colour: '#2fb36d' },
  { n: 3, title: 'Where and how many', colour: '#8a5cf6' },
  { n: 4, title: 'Me, you and things I have', colour: '#2f8fd8' },
  { n: 5, title: 'Yesterday and tomorrow', colour: '#e8478b' },
  { n: 6, title: 'Asking and telling stories', colour: '#f0b400' },
  { n: 7, title: 'Playing together', colour: '#12a8a0' },
  { n: 8, title: 'Looking and comparing', colour: '#e5533d' },
  { n: 9, title: 'But, must and when', colour: '#5b6ee1' },
  { n: 10, title: 'Finding out and explaining', colour: '#7bb526' },
];

/** days that are built; the map shows the rest of the course as "coming soon" */
export const DAYS: Day[] = [d01, d02, d03, d04, d05, d06, d07, d08, d09, d10, d11, d12, d13, d14, d15, d16, d17, d18, d19, d20, d21, d22, d23, d24, d25,
  d26, d27, d28, d29, d30, d31, d32, d33, d34, d35,
  d36, d37, d38, d39, d40, d41, d42, d43, d44, d45,
  d46, d47, d48, d49, d50, d51, d52, d53, d54, d55, d56, d57, d58, d59, d60];

/** planned course, so the map can show the whole path */
export const PLAN: { unit: number; title: string }[] = [
  { unit: 1, title: 'I see a…' },
  { unit: 1, title: 'This is a…' },
  { unit: 1, title: 'It is big!' },
  { unit: 1, title: 'Review' },
  { unit: 1, title: 'The ball is red' },
  { unit: 1, title: 'I am happy' },
  { unit: 1, title: 'He / she is…' },
  { unit: 1, title: 'Review' },
  { unit: 2, title: 'The dog is running' },
  { unit: 2, title: 'They are dancing' },
  { unit: 2, title: 'The boy is eating an apple' },
  { unit: 2, title: 'Review' },
  { unit: 2, title: 'I like… / I don’t like…' },
  { unit: 2, title: 'He likes…' },
  { unit: 2, title: 'I can… / I can’t…' },
  { unit: 2, title: 'Review' },
  { unit: 3, title: 'On, in, under' },
  { unit: 3, title: 'Next to, behind' },
  { unit: 3, title: 'Where is the cat?' },
  { unit: 3, title: 'Review' },
  { unit: 3, title: 'One cat, two cats' },
  { unit: 3, title: 'A big red ball' },
  { unit: 3, title: 'The cat and the dog' },
  { unit: 3, title: 'Review' },
  { unit: 4, title: 'I have a…' },
  { unit: 4, title: 'My / your' },
  { unit: 4, title: 'This / that' },
  { unit: 4, title: 'Review' },
  { unit: 4, title: 'Can I have…? Please!' },
  { unit: 4, title: 'Is it…? Yes, it is!' },
  { unit: 4, title: 'Review' },
  { unit: 5, title: 'I played (yesterday)' },
  { unit: 5, title: 'I went, I ate, I saw' },
  { unit: 5, title: 'Review' },
  { unit: 5, title: 'I will… (tomorrow)' },
  { unit: 5, title: 'Review' },
  { unit: 6, title: 'Because…' },
  { unit: 6, title: 'First, then, last' },
  { unit: 6, title: 'Tell me a story' },
  { unit: 6, title: 'Big review party' },
  { unit: 7, title: 'I want to…' },
  { unit: 7, title: 'Let’s…!' },
  { unit: 7, title: 'Do you…? Yes, I do!' },
  { unit: 7, title: 'Every morning, I…' },
  { unit: 7, title: 'Hello? Who is it?' },
  { unit: 8, title: 'There is, there are' },
  { unit: 8, title: 'She has long hair' },
  { unit: 8, title: 'Dad’s hat' },
  { unit: 8, title: 'Bigger, smaller, faster' },
  { unit: 8, title: 'The biggest, the fastest' },
  { unit: 9, title: 'Too big, too small' },
  { unit: 9, title: 'I like…, but…' },
  { unit: 9, title: 'Don’t run! You must…' },
  { unit: 9, title: 'When it rains, I…' },
  { unit: 9, title: 'The secret of the pyramid' },
  { unit: 10, title: 'Did you eat the cake?' },
  { unit: 10, title: 'It is going to fall!' },
  { unit: 10, title: 'How do you make it?' },
  { unit: 10, title: 'It is a thing that…' },
  { unit: 10, title: 'Your big show' },
];

export const dayById = (id: string) => DAYS.find((d) => d.id === id);
