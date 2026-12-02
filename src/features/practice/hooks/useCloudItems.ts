import { useMemo } from 'react';
import { loadPracticeCatalog, type SkillExercise } from '../data/catalog';
import { mergeSkillItems, type ItemSkill, type SkillItems } from '../engine/cloud';
import { usePracticeRequest } from './usePracticeRequest';

const NONE: SkillExercise[] = [];

/** Published exercises from Supabase; empty while loading, offline or unconfigured. */
export function useCloudExercises() {
  const request = usePracticeRequest(loadPracticeCatalog);
  return request.data?.source === 'cloud' ? request.data.exercises : NONE;
}

export function useSkillItems<K extends ItemSkill>(skill: K, bundled: SkillItems[K][]) {
  const cloud = useCloudExercises();
  return useMemo(() => mergeSkillItems(skill, bundled, cloud), [skill, bundled, cloud]);
}
