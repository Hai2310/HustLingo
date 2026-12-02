import type { ChoiceQuestion } from '../types';

type Source = { id: string; gapped_text: string; solution: string; distractors: string[]; filled_text: string };

/** Turns a catalog row into a multiple-choice question. `random` is injectable for tests. */
export function grammarQuestion(row: Source, random: () => number = Math.random): ChoiceQuestion {
  const options = [...new Set([row.solution, ...row.distractors])];
  for (let end = options.length - 1; end > 0; end--) {
    const next = Math.floor(random() * (end + 1));
    [options[end], options[next]] = [options[next], options[end]];
  }
  return { id: row.id, kind: 'grammar', prompt: row.gapped_text, options, answers: [options.indexOf(row.solution)], explanation: row.filled_text };
}
