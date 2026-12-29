import type { ScheduleDraft, DraftSource } from '../types/draft';
import type { Task } from '../types';
import { dateKey } from './schedule';

const dayIndex: Record<string, number> = {
  sun: 0, sunday: 0, mon: 1, monday: 1, tue: 2, tues: 2, tuesday: 2,
  wed: 3, wednesday: 3, thu: 4, thur: 4, thurs: 4, thursday: 4,
  fri: 5, friday: 5, sat: 6, saturday: 6,
};

function toTime(match: RegExpMatchArray) {
  const parsed = match[0].toLowerCase().replaceAll('.', '').match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/);
  if (!parsed) return '09:00';
  let hour = Number(parsed[1]);
  const minute = Number(parsed[2] ?? 0);
  if (parsed[3] === 'pm' && hour < 12) hour += 12;
  if (parsed[3] === 'am' && hour === 12) hour = 0;
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function findWeekdays(value: string) {
  const days = new Set<number>();
  for (const [token, index] of Object.entries(dayIndex)) {
    if (new RegExp(`\\b${token}\\b`, 'i').test(value)) days.add(index);
  }
  if (/weekdays|every weekday/i.test(value)) [1, 2, 3, 4, 5].forEach(day => days.add(day));
  if (/weekends|every weekend/i.test(value)) [0, 6].forEach(day => days.add(day));
  return [...days].sort((a, b) => a - b);
}

function findDate(value: string) {
  const iso = value.match(/\b(20\d{2})-(\d{1,2})-(\d{1,2})\b/);
  if (iso) return `${iso[1]}-${iso[2].padStart(2, '0')}-${iso[3].padStart(2, '0')}`;
  const local = value.match(/\b(\d{1,2})[/.](\d{1,2})[/.](20\d{2})\b/);
  if (local) return `${local[3]}-${local[2].padStart(2, '0')}-${local[1].padStart(2, '0')}`;
  if (/\btomorrow\b/i.test(value)) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return dateKey(tomorrow);
  }
  return dateKey(new Date());
}

function titleFrom(value: string) {
  return value
    .replace(/\b(?:at|by)\s*$/i, '')
    .replace(/^(?:sun(?:day)?|mon(?:day)?|tues?day|wednes?day|thurs?day|fri(?:day)?|satur?day)\s*[:,-]\s*/i, '')
    .replace(/\b(?:remind me to|remember to)\s+/i, '')
    .replace(/\b(?:every|each)\s+(?:sun(?:day)?|mon(?:day)?|tues?day|wednes?day|thurs?day|fri(?:day)?|satur?day|weekday|weekend)s?\b/gi, '')
    .replace(/\b(?:daily|weekly|once|every day|everyday|weekdays|weekends|tomorrow|today)\b/gi, '')
    .replace(/\b20\d{2}-\d{1,2}-\d{1,2}\b|\b\d{1,2}[/.]\d{1,2}[/.]20\d{2}\b/g, '')
    .replace(/[\s,;:–—-]+$/g, '')
    .replace(/^[\s,;:–—-]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function makeTask(title: string, time: string, context: string, id: number): Task | null {
  const cleanTitle = titleFrom(title);
  if (!cleanTitle || /^(?:timetable|schedule|weekly plan|daily plan)$/i.test(cleanTitle)) return null;
  const weekdays = findWeekdays(context);
  const repeat = /\bdaily\b|\bevery day\b|\beveryday\b/i.test(context)
    ? 'daily'
    : weekdays.length || /\bweekly\b/i.test(context) ? 'weekly' : 'once';
  return {
    id: `draft-task-${Date.now()}-${id}`,
    title: cleanTitle,
    time,
    endTime: endTimeAfter(time, 30),
    date: findDate(context),
    duration: 30,
    enabled: true,
    repeat,
    weekdays: repeat === 'weekly' ? (weekdays.length ? weekdays : [new Date().getDay()]) : [],
  };
}

function endTimeAfter(value: string, duration: number) {
  const [hour, minute] = value.split(':').map(Number);
  const total = (hour * 60 + minute + duration) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export function makeScheduleDraft(text: string, source: DraftSource): ScheduleDraft {
  const cleaned = text.replace(/\r/g, '').trim();
  const lineList = cleaned.split(/[\n;]+/).map(line => line.replace(/^[•*\-\s]+/, '').trim()).filter(Boolean);
  const nameFromSpeech = cleaned.match(/(?:schedule|plan|folder)\s+(?:called|named)\s+([^,.\n]+)/i)?.[1]?.trim();
  const firstHeading = lineList.find(line => !/\b(?:[01]?\d|2[0-3]):[0-5]\d\b|\b(?:1[0-2]|0?[1-9])(?::[0-5]\d)?\s*(?:a\.?m\.?|p\.?m\.?)\b/i.test(line)
    && !findWeekdays(line).length && line.length <= 40);
  const genericHeading = /^(?:timetable|schedule|weekly plan|daily plan|reminders?)$/i;
  const name = (nameFromSpeech || (source === 'scan' && firstHeading && !genericHeading.test(firstHeading) ? firstHeading : ''))
    || (source === 'scan' ? 'Scanned timetable' : 'Voice schedule');
  const tasks: Task[] = [];
  let counter = 0;
  for (const line of lineList) {
    if (line === firstHeading || genericHeading.test(line)) continue;
    const timePattern = /\b((?:[01]?\d|2[0-3]):[0-5]\d|((?:1[0-2]|0?[1-9])(?::[0-5]\d)?\s*(?:a\.?m\.?|p\.?m\.?)))\b/gi;
    const matches = [...line.matchAll(timePattern)];
    if (!matches.length) {
      if (/^(?:sun(?:day)?|mon(?:day)?|tues?day|wednes?day|thurs?day|fri(?:day)?|satur?day)(?:\s+(?:sun(?:day)?|mon(?:day)?|tues?day|wednes?day|thurs?day|fri(?:day)?|satur?day))*$/i.test(line)) continue;
      const task = makeTask(line, '09:00', line, counter++);
      if (task) tasks.push(task);
      continue;
    }
    matches.forEach((match, index) => {
      const start = match.index ?? 0;
      const end = start + match[0].length;
      const nextStart = matches[index + 1]?.index ?? line.length;
      const before = line.slice(0, start);
      const after = line.slice(end, nextStart);
      const title = titleFrom(after) ? after : before;
      const task = makeTask(title, toTime(match), line, counter++);
      if (task) tasks.push(task);
    });
  }
  return { source, name, sourceText: cleaned, tasks };
}
