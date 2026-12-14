import { createContext, useContext } from 'react';
import type { Card, Day } from '../content/types';
import type { Mood } from '../ui/kit';

export interface StepResult {
  /** card ids he got wrong at least once */
  missed: string[];
}

export interface SessionApi {
  day: Day;
  /** show a line in Owl's bubble and say it; resolves when finished (false if interrupted) */
  talk: (text: string, mood?: Mood) => Promise<boolean>;
  /** show without speaking */
  show: (text: string, mood?: Mood) => void;
  praise: () => Promise<boolean>;
  done: (r?: StepResult) => void;
}

export const Session = createContext<SessionApi | null>(null);
export const useSession = () => useContext(Session)!;

export const sentenceText = (c: Card) => c.s.words.map((w) => w.t).join(' ') + c.s.end;
