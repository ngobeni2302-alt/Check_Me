import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ScreenScrollView } from '../components/ScreenScrollView';
import { Button, Card, Header } from '../components/ui';
import { draftService } from '../services/draftService';
import { notificationService } from '../services/notificationService';
import { scheduleService } from '../services/scheduleService';
import { colors, radius } from '../theme/tokens';
import type { Task } from '../types';
import { dateKey, weekdayNames } from '../utils/schedule';
import type { ScheduleDraft } from '../types/draft';

const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
type Repeat = NonNullable<Task['repeat']>;

export default function ReviewDraft() {
  const [draft, setDraft] = useState<ScheduleDraft | null>(() => draftService.get());
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const updateTask = (id: string, update: Partial<Task>) => setDraft(current => current ? {
    ...current,
    tasks: current.tasks.map(task => task.id === id ? { ...task, ...update } : task),
  } : current);

  const addTask = () => setDraft(current => current ? {
    ...current,
    tasks: [...current.tasks, { id: `draft-task-${Date.now()}`, title: '', time: '09:00', endTime: '09:30', date: dateKey(new Date()), duration: 30, enabled: true, repeat: 'once', weekdays: [] }],
  } : current);

  const create = async () => {
    if (!draft) return;
    const name = draft.name.trim();
    if (!name) { setError('Enter a name for this schedule.'); return; }
    if (!draft.tasks.length) { setError('Add at least one task to this schedule.'); return; }
    if (draft.tasks.some(task => !task.title.trim())) { setError('Give every task a name before creating the schedule.'); return; }
    if (draft.tasks.some(task => !/^([01]\d|2[0-3]):[0-5]\d$/.test(task.time))) { setError('Use 24-hour HH:MM format for each task time.'); return; }
    if (draft.tasks.some(task => !/^([01]\d|2[0-3]):[0-5]\d$/.test(task.endTime ?? endTimeAfter(task.time, task.duration)) || minutes(task.endTime ?? endTimeAfter(task.time, task.duration)) <= minutes(task.time))) { setError('Each task must end after it starts. Use 24-hour HH:MM format.'); return; }
    if (draft.tasks.some(task => task.repeat === 'weekly' && !task.weekdays?.length)) { setError('Choose at least one day for each weekly task.'); return; }

    setSaving(true);
    try {
      const schedule = { id: `schedule-${Date.now()}`, name, weekdays: [], tasks: draft.tasks.map(task => ({ ...task, title: task.title.trim() })), active: true };
      await scheduleService.save(schedule);
      await Promise.all(schedule.tasks.map(task => notificationService.scheduleTask(task, schedule.name).catch(() => false)));
      draftService.clear();
      router.replace('/(tabs)/schedules' as never);
    } catch {
      setError('Could not create this schedule. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (!draft) return <ScreenScrollView style={s.page}><Header title="Review draft" subtitle="There is no timetable or voice draft to review." /><Button title="Back to Home" onPress={() => router.replace('/(tabs)' as never)} /></ScreenScrollView>;

  const updateRepeat = (task: Task, repeat: Repeat) => updateTask(task.id, {
    repeat,
    date: repeat === 'once' ? task.date || dateKey(new Date()) : task.date,
    weekdays: repeat === 'weekly' ? (task.weekdays?.length ? task.weekdays : [new Date().getDay()]) : [],
  });

  return <ScreenScrollView style={s.page}>
    <Header title="Review your draft" subtitle={draft.source === 'scan' ? 'Check what we read from your photo, then create the schedule.' : 'Check what we heard, make any changes, then create the schedule.'} />
    <Card style={s.card}>
      <Text style={s.label}>SCHEDULE NAME</Text>
      <TextInput value={draft.name} onChangeText={name => setDraft({ ...draft, name })} placeholder="Schedule name" placeholderTextColor={colors.muted} style={s.input} />
      <Text style={s.section}>{draft.tasks.length} DRAFT {draft.tasks.length === 1 ? 'TASK' : 'TASKS'}</Text>
      {draft.tasks.map((task, index) => <View key={task.id} style={s.taskCard}>
        <View style={s.taskHeading}><Text style={s.taskNumber}>TASK {index + 1}</Text><Pressable onPress={() => setDraft({ ...draft, tasks: draft.tasks.filter(item => item.id !== task.id) })}><Text style={s.remove}>Remove</Text></Pressable></View>
        <TextInput value={task.title} onChangeText={title => updateTask(task.id, { title })} placeholder="Task name" placeholderTextColor={colors.muted} style={s.input} />
        <Text style={s.label}>START TIME</Text>
        <TextInput value={task.time} onChangeText={time => updateTask(task.id, { time, duration: minutes(task.endTime ?? endTimeAfter(time, task.duration)) - minutes(time) })} placeholder="09:00" placeholderTextColor={colors.muted} style={s.input} keyboardType="numbers-and-punctuation" />
        <Text style={s.label}>END TIME</Text>
        <TextInput value={task.endTime ?? endTimeAfter(task.time, task.duration)} onChangeText={endTime => updateTask(task.id, { endTime, duration: minutes(endTime) - minutes(task.time) })} placeholder="09:30" placeholderTextColor={colors.muted} style={s.input} keyboardType="numbers-and-punctuation" />
        <Text style={s.label}>REPEATS</Text>
        <View style={s.repeatRow}>{(['once', 'daily', 'weekly'] as const).map(repeat => <Pressable key={repeat} onPress={() => updateRepeat(task, repeat)} style={[s.repeat, (task.repeat ?? 'once') === repeat && s.repeatSelected]}><Text style={[s.repeatText, (task.repeat ?? 'once') === repeat && s.repeatTextSelected]}>{repeat === 'once' ? 'Once' : repeat === 'daily' ? 'Daily' : 'Weekly'}</Text></Pressable>)}</View>
        {task.repeat === 'once' ? <><Text style={s.label}>DATE · YYYY-MM-DD</Text><TextInput value={task.date ?? dateKey(new Date())} onChangeText={date => updateTask(task.id, { date })} placeholder="YYYY-MM-DD" placeholderTextColor={colors.muted} style={s.input} /></> : null}
        {task.repeat === 'weekly' ? <><Text style={s.label}>REPEAT ON</Text><View style={s.days}>{days.map((day, dayIndex) => <Pressable key={day} onPress={() => {
          const current = task.weekdays ?? [];
          updateTask(task.id, { weekdays: current.includes(dayIndex) ? current.filter(value => value !== dayIndex) : [...current, dayIndex].sort() });
        }} style={[s.day, task.weekdays?.includes(dayIndex) && s.daySelected]}><Text style={[s.dayText, task.weekdays?.includes(dayIndex) && s.dayTextSelected]}>{weekdayNames[dayIndex]}</Text></Pressable>)}</View></> : null}
      </View>)}
      <Pressable style={s.add} onPress={addTask}><Text style={s.addText}>＋  Add another task</Text></Pressable>
      {draft.sourceText ? <View style={s.source}><Text style={s.sourceLabel}>{draft.source === 'scan' ? 'TEXT READ FROM PHOTO' : 'VOICE TRANSCRIPT'}</Text><Text style={s.sourceText}>{draft.sourceText}</Text></View> : null}
      {error ? <Text style={s.error}>{error}</Text> : null}
      <Button title={saving ? 'Creating…' : 'Create schedule'} onPress={() => void create()} />
    </Card>
  </ScreenScrollView>;
}

const s = StyleSheet.create({
  page: { padding: 22, gap: 12 },
  card: { padding: 17, gap: 12 },
  label: { color: colors.muted, fontSize: 11, fontWeight: '800', letterSpacing: 0.9, marginTop: 3 },
  section: { color: colors.primary, fontSize: 12, fontWeight: '900', letterSpacing: 1, marginTop: 5 },
  input: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: radius.md, padding: 12, color: colors.text, fontSize: 14 },
  taskCard: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12, gap: 9 },
  taskHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  taskNumber: { color: colors.text, fontSize: 13, fontWeight: '800' },
  remove: { color: '#a74336', fontSize: 13, fontWeight: '700' },
  repeatRow: { flexDirection: 'row', gap: 7 },
  repeat: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill, paddingVertical: 8, paddingHorizontal: 12 },
  repeatSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  repeatText: { color: colors.text, fontWeight: '700', fontSize: 12 },
  repeatTextSelected: { color: colors.white },
  days: { flexDirection: 'row', justifyContent: 'space-between', gap: 4 },
  day: { width: 35, height: 35, borderRadius: 18, backgroundColor: colors.pill, alignItems: 'center', justifyContent: 'center' },
  daySelected: { backgroundColor: colors.primary },
  dayText: { color: colors.muted, fontWeight: '700', fontSize: 12 },
  dayTextSelected: { color: colors.white },
  add: { borderRadius: radius.md, backgroundColor: colors.pill, padding: 12, alignItems: 'center' },
  addText: { color: colors.primary, fontWeight: '800', fontSize: 14 },
  source: { padding: 12, borderRadius: radius.md, backgroundColor: colors.pill, gap: 6 },
  sourceLabel: { color: colors.muted, fontWeight: '800', fontSize: 10, letterSpacing: 0.9 },
  sourceText: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  error: { color: '#b3261e', fontSize: 13, lineHeight: 18 },
});

function minutes(value: string) { const [hour, minute] = value.split(':').map(Number); return hour * 60 + minute; }
function endTimeAfter(value: string, duration: number) { const total = (minutes(value) + duration) % (24 * 60); return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`; }
