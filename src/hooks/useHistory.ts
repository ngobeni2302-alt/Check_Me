import { useMemo } from 'react';
import type { Schedule } from '../types';
import { dueToday } from '../utils/schedule';
export function useHistory(schedules:Schedule[]) { const tasks=useMemo(()=>dueToday(schedules).slice(0,2),[schedules]); return { tasks, streak: 3, completed: 2 }; }
