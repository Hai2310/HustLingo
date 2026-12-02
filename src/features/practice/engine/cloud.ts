import type { SkillExercise } from '../data/catalog';
import type { ListeningItem, ReadingItem, SpeakingItem, WritingItem } from '../data/skillBanks';

export type SkillItems = { listening: ListeningItem; reading: ReadingItem; speaking: SpeakingItem; writing: WritingItem };
export type ItemSkill = keyof SkillItems;

const key = (text: string) => text.trim().toLowerCase().replace(/\s+/g, ' ');
const MIN_WORDS: Record<string, number> = { A1: 30, A2: 80, B1: 120, B2: 180, C1: 250 };

function toItem(exercise: SkillExercise): SkillItems[ItemSkill] {
  const level = exercise.level as ListeningItem['level'];
  const base = { id: exercise.id, level, title: exercise.title };
  if (exercise.skill === 'speaking') {
    return { ...base, type: 'repeat', prompt: 'Nghe câu mẫu, sau đó ghi âm và nói lại.', sample: exercise.text, vi: exercise.translation, tips: [] };
  }
  if (exercise.skill === 'writing') {
    return { ...base, prompt: exercise.tip ? `${exercise.prompt}\nGợi ý: ${exercise.tip}` : exercise.prompt, minWords: MIN_WORDS[level] ?? 80, minutes: 20, usefulPhrases: [], checklist: ['Trả lời đúng đề bài', 'Các ý được sắp xếp rõ ràng', 'Đã kiểm tra thì và chính tả'], sampleAnswer: '' };
  }
  const questions = [{ id: `${exercise.id}-1`, kind: 'detail' as const, prompt: exercise.question, options: exercise.options, answers: [exercise.answer] }];
  return exercise.skill === 'listening'
    ? { ...base, context: 'Bài nghe từ thư viện trực tuyến.', transcript: exercise.transcript, questions }
    : { ...base, passage: exercise.text, questions };
}

/** Bundled items first; cloud exercises are appended unless they repeat one already bundled. */
export function mergeSkillItems<K extends ItemSkill>(skill: K, bundled: SkillItems[K][], cloud: SkillExercise[]): SkillItems[K][] {
  const signature = (item: SkillItems[ItemSkill]) => key('sample' in item ? item.sample : item.title);
  const ids = new Set(bundled.map(item => item.id)), seen = new Set(bundled.map(signature));
  const extra: SkillItems[K][] = [];
  for (const exercise of cloud) {
    if (exercise.skill !== skill) continue;
    const item = toItem(exercise) as SkillItems[K];
    if (ids.has(item.id) || seen.has(signature(item))) continue;
    ids.add(item.id); seen.add(signature(item)); extra.push(item);
  }
  return [...bundled, ...extra];
}

/** The published sentence the server can score for this text, if there is one. */
export function assessmentId(sample: string, cloud: SkillExercise[]) {
  return cloud.find(exercise => exercise.skill === 'speaking' && key(exercise.text) === key(sample))?.id;
}
