import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ScreenScrollView } from '../components/ScreenScrollView';
import { Button, Card, Header } from '../components/ui';
import { scheduleService } from '../services/scheduleService';
import { notificationService } from '../services/notificationService';
import { colors, radius } from '../theme/tokens';
import { dateKey, weekdayNames } from '../utils/schedule';
import type { Schedule } from '../types';

const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
type Repeat = 'once' | 'daily' | 'weekly';

export default function CreateTask() {
  const { scheduleId, scheduleName, taskId } = useLocalSearchParams<{ scheduleId?: string; scheduleName?: string; taskId?: string }>();
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [loadingSchedule, setLoadingSchedule] = useState(Boolean(scheduleId));
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(dateKey(new Date()));
  const [time, setTime] = useState('09:00');
  const [endTime, setEndTime] = useState('09:30');
  const [repeat, setRepeat] = useState<Repeat>('once');
  const [days, setDays] = useState<number[]>([new Date().getDay()]);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    void scheduleService.list().then(items => {
      if (active) {
        const found = items.find(item => item.id === scheduleId) ?? null;
        setSchedule(found);
        const existing = found?.tasks.find(item => item.id === taskId);
        if (existing) {
          setTitle(existing.title);
          setDate(existing.date ?? dateKey(new Date()));
          setTime(existing.time);
          setEndTime(existing.endTime ?? addMinutes(existing.time, existing.duration));
          setRepeat(existing.repeat ?? (existing.weekdays?.length ? 'weekly' : 'once'));
          setDays(existing.weekdays?.length ? existing.weekdays : [new Date().getDay()]);
        }
      }
      if (active) setLoadingSchedule(false);
    });
    return () => { active = false; };
  }, [scheduleId, taskId]);

  const toggleDay = (day: number) => setDays(current => current.includes(day) ? current.filter(value => value !== day) : [...current, day].sort());
  const create = async () => {
    if (saved) { goBack(); return; }
    const targetName = schedule?.name ?? scheduleName?.trim();
    if (!targetName) { setError('Create a schedule before adding tasks.'); return; }
    if (!title.trim()) { setError('Enter a task name.'); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { setError('Use a date in YYYY-MM-DD format.'); return; }
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) { setError('Enter a time in 24-hour HH:MM format.'); return; }
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(endTime)) { setError('Enter an ending time in 24-hour HH:MM format.'); return; }
    if (minutes(endTime) <= minutes(time)) { setError('The ending time must be later than the starting time.'); return; }
    if (repeat === 'weekly' && days.length === 0) { setError('Choose at least one day.'); return; }
    if (repeat === 'once') {
      const [year, month, day] = date.split('-').map(Number);
      const parsedDate = new Date(year, month - 1, day);
      if (parsedDate.getFullYear() !== year || parsedDate.getMonth() !== month - 1 || parsedDate.getDate() !== day) { setError('Enter a real calendar date.'); return; }
      const reminderAt = new Date(year, month - 1, day, Number(time.slice(0, 2)), Number(time.slice(3)));
      if (reminderAt <= new Date()) { setError('Choose a date and time in the future.'); return; }
    }
    const task = {
      id: taskId ?? `task-${Date.now()}`,
      title: title.trim(),
      date,
      time,
      endTime,
      duration: minutes(endTime) - minutes(time),
      enabled: schedule?.tasks.find(item => item.id === taskId)?.enabled ?? true,
      repeat,
      weekdays: repeat === 'weekly' ? days : [],
    };
    const creatingSchedule = !schedule;
    if (taskId && schedule) {
      await scheduleService.save({ ...schedule, tasks: schedule.tasks.map(item => item.id === taskId ? task : item) });
      await notificationService.cancelTask(taskId);
      if (schedule.active) await notificationService.scheduleTask(task, schedule.name);
    } else if (schedule) {
      await scheduleService.addTask(schedule.id, task);
    } else {
      await scheduleService.save({ id: `schedule-${Date.now()}`, name: targetName, weekdays: [], tasks: [task], active: true });
    }
    setSaved(true);
    try {
      const reminderScheduled = await notificationService.scheduleTask(task, targetName);
      if (!reminderScheduled) {
        setError(Platform.OS === 'web' ? 'Task saved. Local phone reminders are available in the iOS and Android app.' : 'Task saved. Allow notifications in your phone settings to receive reminders.');
        return;
      }
    } catch {
      setError('Task saved, but the phone could not schedule its reminder. Check notification permissions.');
      return;
    }
    if (creatingSchedule) router.replace('/(tabs)/schedules' as never);
    else goBack();
  };

  return <ScreenScrollView style={s.page}>
    <Header title={taskId ? 'Edit task' : 'New task'} subtitle={schedule ? `${taskId ? 'Edit the reminder in' : 'Add a reminder to'} ${schedule.name}.` : scheduleName ? `Add the first task to ${scheduleName}.` : 'Choose a schedule folder first.'} />
    {loadingSchedule ? <Card style={s.card}><Text style={s.note}>Loading schedule…</Text></Card> : schedule || scheduleName ? <Card style={s.card}>
      <Text style={s.label}>TASK NAME</Text>
      <TextInput value={title} onChangeText={value => { setTitle(value); setError(''); }} placeholder="What do you need to remember?" placeholderTextColor={colors.muted} style={s.input} />
      <Text style={s.label}>START TIME</Text>
      <TextInput value={time} onChangeText={value => { setTime(value); setError(''); }} placeholder="09:00" placeholderTextColor={colors.muted} style={s.input} keyboardType="numbers-and-punctuation" />
      <Text style={s.label}>END TIME</Text>
      <TextInput value={endTime} onChangeText={value => { setEndTime(value); setError(''); }} placeholder="09:30" placeholderTextColor={colors.muted} style={s.input} keyboardType="numbers-and-punctuation" />
      <Text style={s.label}>REPEATS</Text>
      <View style={s.options}>
        {(['once', 'daily', 'weekly'] as const).map(option => <Pressable key={option} onPress={() => { setRepeat(option); setError(''); }} style={[s.option, repeat === option && s.optionSelected]}><Text style={[s.optionText, repeat === option && s.optionTextSelected]}>{option === 'once' ? 'Once' : option === 'daily' ? 'Daily' : 'Weekly'}</Text></Pressable>)}
      </View>
      {repeat === 'once' ? <><Text style={s.label}>DATE</Text><TextInput value={date} onChangeText={value => { setDate(value); setError(''); }} placeholder="YYYY-MM-DD" placeholderTextColor={colors.muted} style={s.input} /></>
        : repeat === 'weekly' ? <><Text style={s.label}>REPEAT ON</Text><View style={s.days}>{weekDays.map((day, index) => <Pressable key={day} onPress={() => toggleDay(index)} style={[s.day, days.includes(index) && s.daySelected]}><Text style={[s.dayText, days.includes(index) && s.dayTextSelected]}>{weekdayNames[index]}</Text></Pressable>)}</View></> : null}
      {error ? <Text style={s.error}>{error}</Text> : null}
      <Button title={saved ? 'Back to schedule' : taskId ? 'Save changes' : schedule ? 'Save task' : 'Create schedule'} onPress={() => void create()} />
    </Card> : <Card style={s.card}><Text style={s.note}>Tasks belong inside a schedule. Create a schedule folder, then add a task here.</Text><Button title="Create a schedule" onPress={() => router.replace('/(tabs)/create' as never)} /></Card>}
  </ScreenScrollView>;
}

const s = StyleSheet.create({
  page: { padding: 22, gap: 12 },
  card: { padding: 18, gap: 11 },
  label: { color: colors.muted, fontSize: 12, fontWeight: '800', letterSpacing: 1, marginTop: 4 },
  input: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 13, color: colors.text, fontSize: 15 },
  options: { flexDirection: 'row', gap: 9 },
  option: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill, paddingVertical: 10, paddingHorizontal: 18 },
  optionSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  optionText: { color: colors.text, fontSize: 14, fontWeight: '700' },
  optionTextSelected: { color: colors.white },
  days: { flexDirection: 'row', justifyContent: 'space-between', gap: 5 },
  day: { width: 37, height: 37, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.pill },
  daySelected: { backgroundColor: colors.primary },
  dayText: { color: colors.muted, fontWeight: '700', fontSize: 12 },
  dayTextSelected: { color: colors.white },
  error: { color: '#b3261e', fontSize: 13 },
  note: { color: colors.muted, fontSize: 14, lineHeight: 20 },
});

function minutes(value: string) { const [hour, minute] = value.split(':').map(Number); return hour * 60 + minute; }
function addMinutes(value: string, amount: number) { const total = (minutes(value) + amount) % (24 * 60); return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`; }
function goBack() { if (router.canGoBack()) router.back(); else router.replace('/(tabs)/schedules' as never); }
