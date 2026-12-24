import { useMemo, useState } from 'react';
import type { Schedule } from '../types';
import { dueToday, nextUpcomingTask } from '../utils/schedule';
export function useTodayTasks(schedules: Schedule[]) { const tasks=useMemo(()=>dueToday(schedules),[schedules]); const nextTask=useMemo(()=>nextUpcomingTask(tasks),[tasks]); const [done,setDone]=useState<string[]>([]); return { tasks, nextTask, done, complete:(id:string)=>setDone(v=>v.includes(id)?v.filter(x=>x!==id):[...v,id]) }; }
