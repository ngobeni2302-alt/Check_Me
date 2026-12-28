import type { Schedule, TaskOccurrence } from '../types';
export const dateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const formatDate = (d: Date) => d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
export const dueToday = (s: Schedule[], d = new Date()): TaskOccurrence[] => s.filter(x => x.active).flatMap(x => x.tasks.filter(t => {
  if (!t.enabled) return false;
  if (t.repeat === 'once') return t.date === dateKey(d);
  if (t.repeat === 'daily') return true;
  const days = t.weekdays ?? x.weekdays;
  return days.includes(d.getDay());
}).map(t => ({ id: `${x.id}-${dateKey(d)}-${t.id}`, scheduleId: x.id, scheduleName: x.name, title: t.title, date: dateKey(d), time: t.time, duration: t.duration, status: 'pending' as const }))).sort((a,b) => a.time.localeCompare(b.time));
export const completionPercent = (done: number, total: number) => total ? Math.round(done / total * 100) : 0;
export const nextUpcomingTask = (tasks: TaskOccurrence[], now = new Date()) => {
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  return tasks.find(task => {
    const [hours, minutes] = task.time.split(':').map(Number);
    return hours * 60 + minutes >= currentMinutes;
  });
};
export const weekdayNames = ['S','M','T','W','T','F','S'];
