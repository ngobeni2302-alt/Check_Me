import type { Schedule } from '../types';
let schedules: Schedule[] = [
  { id: 's1', name: 'Morning routine', weekdays: [1,2,3,4,5], active: true, tasks: [{ id:'t1', title:'Take vitamins', time:'08:00', duration:5, enabled:true }, { id:'t2', title:'Review daily plan', time:'08:20', duration:15, enabled:true }] },
  { id: 's2', name: 'Evening reset', weekdays: [0,1,2,3,4,5,6], active: true, tasks: [{ id:'t3', title:'Prepare for tomorrow', time:'20:30', duration:20, enabled:true }] },
];
export const scheduleService = {
  async list() { return schedules.map(s => ({ ...s, tasks: s.tasks.map(t => ({ ...t })) })); },
  async save(value: Schedule) {
    const i = schedules.findIndex(s => s.id === value.id);
    schedules = i < 0 ? [...schedules, value] : schedules.map(s => s.id === value.id ? value : s);
    return value;
  },
  async remove(id: string) { schedules = schedules.filter(s => s.id !== id); },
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
