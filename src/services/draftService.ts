import type { ScheduleDraft } from '../types/draft';

let currentDraft: ScheduleDraft | null = null;

export const draftService = {
  set(draft: ScheduleDraft) { currentDraft = draft; },
  get() { return currentDraft ? { ...currentDraft, tasks: currentDraft.tasks.map(task => ({ ...task })) } : null; },
  clear() { currentDraft = null; },
};
