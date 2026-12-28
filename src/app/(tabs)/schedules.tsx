import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ScreenScrollView } from '../../components/ScreenScrollView';
import { useSchedules } from '../../hooks/useSchedules';
import { Button, Card, Header, Toggle } from '../../components/ui';
import { colors, radius } from '../../theme/tokens';
import { weekdayNames } from '../../utils/schedule';
import { notificationService } from '../../services/notificationService';

export default function Schedules() {
  const { schedules, refresh, save, remove, removeTask } = useSchedules();
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));
  const list = schedules.filter(item => item.name.toLowerCase().includes(query.trim().toLowerCase()));

  return <ScreenScrollView style={s.page}>
    <Header subtitle="Each schedule is a folder for related tasks." title="Schedules" />
    <Button title="＋  New schedule" onPress={() => router.push('/(tabs)/create' as never)} />
    <TextInput value={query} onChangeText={setQuery} placeholder="Search schedules" placeholderTextColor={colors.muted} style={s.input} />
    {list.length ? list.map(schedule => {
      const open = openId === schedule.id;
      const confirmSchedule = pendingDelete === `schedule:${schedule.id}`;
      return <Card key={schedule.id} style={s.folder}>
        <Pressable style={s.folderHead} onPress={() => setOpenId(open ? null : schedule.id)} accessibilityRole="button" accessibilityLabel={`${open ? 'Close' : 'Open'} ${schedule.name} schedule`}>
          <View style={s.folderIcon}><Text style={s.folderGlyph}>▱</Text></View>
          <View style={s.folderCopy}><Text style={s.name}>{schedule.name}</Text><Text style={s.meta}>{schedule.tasks.length} {schedule.tasks.length === 1 ? 'task' : 'tasks'}</Text></View>
          <Text style={s.chevron}>{open ? '⌃' : '›'}</Text>
        </Pressable>
        {open ? <>
          <View style={s.controls}><Text style={s.meta}>Schedule active</Text><Toggle value={schedule.active} onChange={active => {
            if (active) void Promise.all(schedule.tasks.map(task => notificationService.scheduleTask(task, schedule.name)));
            else void Promise.all(schedule.tasks.map(task => notificationService.cancelTask(task.id)));
            void save({ ...schedule, active });
          }} /></View>
          {schedule.tasks.length ? schedule.tasks.map(task => {
            const confirmTask = pendingDelete === `task:${schedule.id}:${task.id}`;
            const days = task.weekdays ?? schedule.weekdays;
            const repeatLabel = task.repeat === 'once'
              ? (task.date ? `Once · ${task.date}` : 'Once')
              : task.repeat === 'daily' ? 'Daily'
              : days.length ? `Weekly · ${days.map(day => weekdayNames[day]).join(' ')}` : 'Weekly';
            return <View key={task.id} style={s.task}>
              <View style={s.taskMain}><Text style={s.taskName}>{task.title}</Text><Text style={s.taskMeta}>◷  {task.time}  ·  {repeatLabel}</Text></View>
              {confirmTask ? <View style={s.confirm}><Text style={s.confirmText}>Delete this task?</Text><Pressable onPress={() => setPendingDelete(null)}><Text style={s.cancelText}>Cancel</Text></Pressable><Pressable onPress={() => { setPendingDelete(null); void removeTask(schedule.id, task.id); }}><Text style={s.deleteText}>Delete</Text></Pressable></View>
                : <Pressable style={s.removeTask} onPress={() => setPendingDelete(`task:${schedule.id}:${task.id}`)} accessibilityRole="button" accessibilityLabel={`Delete ${task.title}`}><Text style={s.removeGlyph}>×</Text></Pressable>}
            </View>;
          }) : <Text style={s.emptyTasks}>This folder is empty. Add a task to get started.</Text>}
          <Pressable style={s.addTask} onPress={() => router.push({ pathname: '/task', params: { scheduleId: schedule.id } } as never)}><Text style={s.addTaskText}>＋  Add task to this schedule</Text></Pressable>
          {confirmSchedule ? <View style={s.confirmFolder}><Text style={s.confirmText}>Delete this schedule and all its tasks?</Text><Pressable onPress={() => setPendingDelete(null)}><Text style={s.cancelText}>Cancel</Text></Pressable><Pressable onPress={() => { setPendingDelete(null); if (openId === schedule.id) setOpenId(null); void remove(schedule.id); }}><Text style={s.deleteText}>Delete schedule</Text></Pressable></View>
            : <Pressable style={s.deleteFolder} onPress={() => setPendingDelete(`schedule:${schedule.id}`)}><Text style={s.deleteText}>Delete schedule</Text></Pressable>}
        </> : null}
      </Card>;
    }) : <Card><Text style={s.meta}>{schedules.length ? 'No schedules match your search.' : 'No schedules yet. Create a folder to start adding tasks.'}</Text></Card>}
  </ScreenScrollView>;
}

const s = StyleSheet.create({
  page: { padding: 22, gap: 15 },
  input: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: radius.md, padding: 13, fontSize: 15, color: colors.text },
  folder: { padding: 16, gap: 14 },
  folderHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  folderIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.pill, alignItems: 'center', justifyContent: 'center' },
  folderGlyph: { color: colors.primary, fontSize: 27, lineHeight: 31 },
  folderCopy: { flex: 1, gap: 3 },
  name: { fontSize: 17, fontWeight: '800', color: colors.text },
  meta: { fontSize: 13, color: colors.muted },
  chevron: { fontSize: 27, color: colors.muted, paddingHorizontal: 4 },
  controls: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10 },
  task: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 7, borderTopWidth: 1, borderTopColor: colors.border },
  taskMain: { flex: 1, gap: 5 },
  taskName: { fontSize: 15, fontWeight: '700', color: colors.text },
  taskMeta: { fontSize: 12, color: colors.muted },
  removeTask: { width: 35, height: 35, alignItems: 'center', justifyContent: 'center', borderRadius: 18, backgroundColor: colors.pill },
  removeGlyph: { fontSize: 23, color: colors.muted, lineHeight: 25 },
  emptyTasks: { fontSize: 14, color: colors.muted, paddingVertical: 4 },
  addTask: { backgroundColor: colors.pill, borderRadius: radius.md, padding: 13, alignItems: 'center' },
  addTaskText: { color: colors.primary, fontWeight: '800', fontSize: 14 },
  deleteFolder: { alignSelf: 'flex-start', paddingVertical: 3 },
  deleteText: { color: '#a74336', fontWeight: '700', fontSize: 13 },
  confirm: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  confirmFolder: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10 },
  confirmText: { color: colors.text, fontWeight: '600', fontSize: 13, flexBasis: '100%' },
  cancelText: { color: colors.muted, fontWeight: '700', fontSize: 13 },
});
