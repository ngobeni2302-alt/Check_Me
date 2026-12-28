import type { Task } from './index';

export type DraftSource = 'scan' | 'voice';
export type ScheduleDraft = {
  source: DraftSource;
  name: string;
  sourceText: string;
  tasks: Task[];
};
