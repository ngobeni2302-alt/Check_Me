import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ScreenScrollView } from '../../components/ScreenScrollView';
import { useSchedules } from '../../hooks/useSchedules';
import { Button, Card, Header, Toggle } from '../../components/ui';
import { colors, radius } from '../../theme/tokens';
import { weekdayNames } from '../../utils/schedule';
import { notificationService } from '../../services/notificationService';

export default function Schedules() {
  const { schedules, refresh, save, remove, removeTask } = useSchedules();
  const [openId, setOpenId] = useState<string | null>(null);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{ type: 'schedule' | 'task'; scheduleId: string; taskId?: string } | null>(null);

  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));
  const list = schedules;

  return <ScreenScrollView style={s.page}>
    <Header title="Schedules" />
    <Text style={s.intro}>Each schedule is a folder for related tasks.</Text>
    <Button title="＋  New schedule" onPress={() => router.push('/(tabs)/create' as never)} />
    {list.length ? list.map(schedule => {
      const open = openId === schedule.id;
      const confirmSchedule = pendingDelete?.type === 'schedule' && pendingDelete.scheduleId === schedule.id;
      return <Card key={schedule.id} style={s.folder}>
        <View style={s.folderHead}>
          <Pressable style={s.folderTitle} onPress={() => setOpenId(open ? null : schedule.id)} accessibilityRole="button" accessibilityLabel={`${open ? 'Close' : 'Open'} ${schedule.name} schedule`}>
            <View style={s.folderIcon}><Text style={s.folderGlyph}>▱</Text></View>
            <View style={s.folderCopy}><Text style={s.name}>{schedule.name}</Text><Text style={s.meta}>{schedule.tasks.length} {schedule.tasks.length === 1 ? 'task' : 'tasks'}</Text></View>
            <Text style={s.chevron}>{open ? '⌃' : '›'}</Text>
          </Pressable>
          <Pressable style={s.menuButton} onPress={() => setOpenMenu(openMenu === `schedule:${schedule.id}` ? null : `schedule:${schedule.id}`)} accessibilityRole="button" accessibilityLabel={`Schedule actions for ${schedule.name}`}><Text style={s.menuDots}>•••</Text></Pressable>
        </View>
        {openMenu === `schedule:${schedule.id}` ? <View style={s.actionMenu}>
          <Pressable onPress={() => { setOpenMenu(null); router.push({ pathname: '/edit-schedule', params: { scheduleId: schedule.id } } as never); }}><Text style={s.menuAction}>Edit schedule</Text></Pressable>
          <Pressable onPress={() => { setOpenMenu(null); setPendingDelete({ type: 'schedule', scheduleId: schedule.id }); }}><Text style={s.deleteText}>Delete schedule</Text></Pressable>
        </View> : null}
        {confirmSchedule ? <View style={s.confirmDelete}><Text style={s.confirmText}>Are you sure you want to delete “{schedule.name}” and all its tasks?</Text><Pressable onPress={() => setPendingDelete(null)}><Text style={s.cancelText}>Cancel</Text></Pressable><Pressable onPress={() => { setPendingDelete(null); if (openId === schedule.id) setOpenId(null); void remove(schedule.id); }}><Text style={s.deleteText}>Yes, delete</Text></Pressable></View> : null}
        {open ? <>
          <View style={s.controls}><Text style={s.meta}>Schedule active</Text><Toggle value={schedule.active} onChange={active => {
            if (active) void Promise.all(schedule.tasks.map(task => notificationService.scheduleTask(task, schedule.name)));
            else void Promise.all(schedule.tasks.map(task => notificationService.cancelTask(task.id)));
            void save({ ...schedule, active });
          }} /></View>
          {schedule.tasks.length ? schedule.tasks.map(task => {
            const confirmTask = pendingDelete?.type === 'task' && pendingDelete.scheduleId === schedule.id && pendingDelete.taskId === task.id;
            const days = task.weekdays ?? schedule.weekdays;
            const repeatLabel = task.repeat === 'once'
              ? (task.date ? `Once · ${task.date}` : 'Once')
              : task.repeat === 'daily' ? 'Daily'
              : days.length ? `Weekly · ${days.map(day => weekdayNames[day]).join(' ')}` : 'Weekly';
            return <View key={task.id} style={s.task}>
              <View style={s.taskMain}><Text style={s.taskName}>{task.title}</Text><Text style={s.taskMeta}>◷  {task.time}–{task.endTime ?? endTimeFor(task.time, task.duration)}  ·  {repeatLabel}</Text></View>
              <Pressable style={s.menuButton} onPress={() => setOpenMenu(openMenu === `task:${task.id}` ? null : `task:${task.id}`)} accessibilityRole="button" accessibilityLabel={`Task actions for ${task.title}`}><Text style={s.menuDots}>•••</Text></Pressable>
              {openMenu === `task:${task.id}` ? <View style={s.taskActions}>
                <Pressable onPress={() => { setOpenMenu(null); router.push({ pathname: '/task', params: { scheduleId: schedule.id, taskId: task.id } } as never); }}><Text style={s.menuAction}>Edit task</Text></Pressable>
                <Pressable onPress={() => { setOpenMenu(null); setPendingDelete({ type: 'task', scheduleId: schedule.id, taskId: task.id }); }}><Text style={s.deleteText}>Delete task</Text></Pressable>
              </View> : null}
              {confirmTask ? <View style={s.confirmDelete}><Text style={s.confirmText}>Are you sure you want to delete “{task.title}”?</Text><Pressable onPress={() => setPendingDelete(null)}><Text style={s.cancelText}>Cancel</Text></Pressable><Pressable onPress={() => { setPendingDelete(null); void removeTask(schedule.id, task.id); }}><Text style={s.deleteText}>Yes, delete</Text></Pressable></View> : null}
            </View>;
          }) : <Text style={s.emptyTasks}>This folder is empty. Add a task to get started.</Text>}
          <Pressable style={s.addTask} onPress={() => router.push({ pathname: '/task', params: { scheduleId: schedule.id } } as never)}><Text style={s.addTaskText}>＋  Add task to this schedule</Text></Pressable>
        </> : null}
      </Card>;
    }) : <Card><Text style={s.meta}>No schedules yet. Create a folder to start adding tasks.</Text></Card>}
  </ScreenScrollView>;
}

const s = StyleSheet.create({
  page: { padding: 22, paddingTop: 0, gap: 15 },
  intro: { fontSize: 13, color: colors.muted, marginTop: -30, marginBottom: 5 },
  folder: { padding: 16, gap: 14 },
  folderHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  folderTitle: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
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
  menuButton: { width: 40, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20, backgroundColor: colors.pill },
  menuDots: { fontSize: 16, letterSpacing: 1, color: colors.text, fontWeight: '800' },
  actionMenu: { flexDirection: 'row', justifyContent: 'flex-end', gap: 18, paddingVertical: 9, borderTopWidth: 1, borderTopColor: colors.border },
  taskActions: { flexDirection: 'row', gap: 14, paddingVertical: 5 },
  menuAction: { color: colors.primary, fontWeight: '700', fontSize: 13 },
  confirmDelete: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap', backgroundColor: colors.pill, borderRadius: radius.md, padding: 12, marginVertical: 5 },
  emptyTasks: { fontSize: 14, color: colors.muted, paddingVertical: 4 },
  addTask: { backgroundColor: colors.pill, borderRadius: radius.md, padding: 13, alignItems: 'center' },
  addTaskText: { color: colors.primary, fontWeight: '800', fontSize: 14 },
  deleteText: { color: '#a74336', fontWeight: '700', fontSize: 13 },
  confirmText: { color: colors.text, fontWeight: '600', fontSize: 13, flexBasis: '100%' },
  cancelText: { color: colors.muted, fontWeight: '700', fontSize: 13 },
});

function endTimeFor(time: string, duration: number) { const [hours, minutes] = time.split(':').map(Number); const total = (hours * 60 + minutes + duration) % (24 * 60); return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`; }
