import type { Task } from './index';

export type DraftSource = 'scan' | 'voice';
export type DraftInput = { source?: DraftSource; text?: string; audioUri?: string; imageUri?: string };
export type ScheduleDraft = {
  source: DraftSource;
  name: string;
  sourceText: string;
  tasks: Task[];
};
