import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';
import type { Task } from '../types';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

async function ensurePermission() {
  if (Platform.OS === 'web') return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('task-reminders', {
      name: 'Task reminders',
      importance: AndroidImportance.DEFAULT,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

async function cancelForTask(taskId: string) {
  if (Platform.OS === 'web') return;
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    await Promise.all(scheduled
      .filter(item => item.content.data?.taskId === taskId)
      .map(item => Notifications.cancelScheduledNotificationAsync(item.identifier)));
  } catch {
    // A failed notification cancellation should never block task deletion.
  }
}

function timeParts(time: string) {
  const [hour, minute] = time.split(':').map(Number);
  return { hour, minute };
}

export const notificationService = {
  requestPermission: ensurePermission,
  async scheduleTask(task: Task, scheduleName: string) {
    if (!await ensurePermission()) return false;
    await cancelForTask(task.id);
    const { hour, minute } = timeParts(task.time);
    const content = {
      title: task.title,
      body: `From ${scheduleName}`,
      data: { taskId: task.id },
      sound: 'default' as const,
    };

    if (task.repeat === 'once') {
      if (!task.date) return false;
      const [year, month, day] = task.date.split('-').map(Number);
      const date = new Date(year, month - 1, day, hour, minute);
      if (date <= new Date()) return false;
      await Notifications.scheduleNotificationAsync({
        content,
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: 'task-reminders' },
      });
    } else if (task.repeat === 'daily') {
      await Notifications.scheduleNotificationAsync({
        content,
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: 'task-reminders' },
      });
    } else {
      const days = task.weekdays?.length ? task.weekdays : [];
      await Promise.all(days.map(weekday => Notifications.scheduleNotificationAsync({
        content,
        trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: weekday + 1, hour, minute, channelId: 'task-reminders' },
      })));
    }
    return true;
  },
  cancelTask: cancelForTask,
};
