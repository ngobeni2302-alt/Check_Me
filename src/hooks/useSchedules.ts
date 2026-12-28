import { useCallback, useState } from 'react';
import type { Schedule } from '../types';
import { scheduleService } from '../services/scheduleService';
import { notificationService } from '../services/notificationService';
export function useSchedules() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const refresh = useCallback(async () => {
    try { setError(null); setSchedules(await scheduleService.list()); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not load schedules'); }
    finally { setLoading(false); }
  }, []);
  const save = async (schedule: Schedule) => { await scheduleService.save(schedule); await refresh(); };
  const remove = async (id: string) => {
    const schedule = schedules.find(item => item.id === id);
    if (schedule) await Promise.all(schedule.tasks.map(task => notificationService.cancelTask(task.id)));
    await scheduleService.remove(id);
    await refresh();
  };
  const removeTask = async (scheduleId: string, taskId: string) => {
    await notificationService.cancelTask(taskId);
    await scheduleService.removeTask(scheduleId, taskId);
    await refresh();
  };
  return { schedules, loading, error, refresh, save, remove, removeTask };
}
