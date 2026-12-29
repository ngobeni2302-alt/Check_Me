import type { Schedule } from '../types';
import { getSupabaseUserId, supabase, supabaseConfig } from './supabaseClient';
let schedules: Schedule[] = [
  { id: 's1', name: 'Morning routine', weekdays: [1,2,3,4,5], active: true, tasks: [{ id:'t1', title:'Take vitamins', time:'08:00', duration:5, enabled:true }, { id:'t2', title:'Review daily plan', time:'08:20', duration:15, enabled:true }] },
  { id: 's2', name: 'Evening reset', weekdays: [0,1,2,3,4,5,6], active: true, tasks: [{ id:'t3', title:'Prepare for tomorrow', time:'20:30', duration:20, enabled:true }] },
];
export const scheduleService = {
  async list() {
    if (supabaseConfig.enabled && supabase) {
      const userId = await getSupabaseUserId();
      const { data, error } = await supabase.from('schedules').select('id,name,weekdays,tasks,active').eq('user_id', userId).order('updated_at', { ascending: false });
      if (error) throw new Error(`Could not load schedules: ${error.message}`);
      return (data ?? []) as Schedule[];
    }
    return schedules.map(s => ({ ...s, tasks: s.tasks.map(t => ({ ...t })) }));
  },
  async save(value: Schedule) {
    if (supabaseConfig.enabled && supabase) {
      const userId = await getSupabaseUserId();
      const { error } = await supabase.from('schedules').upsert({ ...value, user_id: userId, updated_at: new Date().toISOString() }, { onConflict: 'user_id,id' });
      if (error) throw new Error(`Could not save schedule: ${error.message}`);
      return value;
    }
    const i = schedules.findIndex(s => s.id === value.id);
    schedules = i < 0 ? [...schedules, value] : schedules.map(s => s.id === value.id ? value : s);
    return value;
  },
  async remove(id: string) {
    if (supabaseConfig.enabled && supabase) {
      const userId = await getSupabaseUserId();
      const { error } = await supabase.from('schedules').delete().eq('id', id).eq('user_id', userId);
      if (error) throw new Error(`Could not delete schedule: ${error.message}`);
      return;
    }
    schedules = schedules.filter(s => s.id !== id);
  },
  async addTask(scheduleId: string, task: Schedule['tasks'][number]) {
    const schedule = schedules.find(s => s.id === scheduleId);
    if (!schedule) throw new Error('Schedule not found');
    await this.save({ ...schedule, tasks: [...schedule.tasks, task] });
  },
  async removeTask(scheduleId: string, taskId: string) {
    const schedule = schedules.find(s => s.id === scheduleId);
    if (!schedule) return;
    await this.save({ ...schedule, tasks: schedule.tasks.filter(task => task.id !== taskId) });
  },
};
