export type ReminderStatus = 'pending' | 'done' | 'skipped';
export type Task = { id: string; title: string; time: string; endTime?: string; duration: number; enabled: boolean; date?: string; repeat?: 'once' | 'daily' | 'weekly'; weekdays?: number[] };
export type Schedule = { id: string; name: string; weekdays: number[]; tasks: Task[]; active: boolean };
export type TaskOccurrence = { id: string; scheduleId: string; scheduleName: string; title: string; date: string; time: string; duration: number; status: ReminderStatus };
export type VoiceDraft = { uri: string; duration: number };
export type AppSettings = { reminders: boolean; reminderOffset: number; snoozeMinutes: number; defaultDuration: number; timezone: string; sound: string };
