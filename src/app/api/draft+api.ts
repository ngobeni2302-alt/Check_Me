import type { DraftSource, ScheduleDraft } from '../../types/draft';
import type { Task } from '../../types';

const defaultModel = 'gemini-3.5-flash-lite';
const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL?.trim() || defaultModel;
  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  if (!apiKey) return Response.json({ error: 'Gemini is not configured on the server yet.' }, { status: 503 });
  if (!/^[a-zA-Z0-9._-]+$/.test(model)) return Response.json({ error: 'GEMINI_MODEL must be a Gemini model ID.' }, { status: 500 });
  if (!supabaseUrl || !publishableKey) return Response.json({ error: 'Supabase is not configured on the server yet.' }, { status: 503 });

  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return Response.json({ error: 'Sign in before creating an AI draft.' }, { status: 401 });
  const identityResponse = await fetch(`${supabaseUrl}/auth/v1/user`, { headers: { apikey: publishableKey, Authorization: `Bearer ${token}` } });
  if (!identityResponse.ok) return Response.json({ error: 'Your session expired. Reopen the app and try again.' }, { status: 401 });

  let body: { text?: unknown; source?: unknown };
  try { body = await request.json() as { text?: unknown; source?: unknown }; }
  catch { return Response.json({ error: 'The draft request was not valid JSON.' }, { status: 400 }); }
  const text = typeof body.text === 'string' ? body.text.trim() : '';
  const source: DraftSource = body.source === 'scan' ? 'scan' : 'voice';
  if (!text) return Response.json({ error: 'Add text before creating a draft.' }, { status: 400 });
  if (text.length > 20000) return Response.json({ error: 'This input is too long. Keep it under 20,000 characters.' }, { status: 413 });

  const prompt = `Convert the following ${source === 'scan' ? 'timetable text' : 'spoken schedule transcript'} into an editable schedule draft. Do not invent tasks, dates, or times that are not present. Infer a short schedule name only when clear; otherwise use "${source === 'scan' ? 'Scanned timetable' : 'Voice schedule'}". Use 24-hour HH:MM. A task has title, time, endTime, repeat (once, daily, or weekly), date (YYYY-MM-DD or empty), and weekdays (Sunday=0 through Saturday=6). Use an endTime 30 minutes after its start when none is specified. Use repeat once when no repeat is stated and today's local date when no date is stated. For weekly repeats, include the named days; if none are specified, return an empty weekdays array. Return an empty task list when no task can be read.\n\nInput:\n${text}`;

  const geminiResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            name: { type: 'STRING' },
            tasks: { type: 'ARRAY', items: { type: 'OBJECT', properties: {
              title: { type: 'STRING' }, time: { type: 'STRING' }, endTime: { type: 'STRING' },
              repeat: { type: 'STRING', enum: ['once', 'daily', 'weekly'] }, date: { type: 'STRING' },
              weekdays: { type: 'ARRAY', items: { type: 'INTEGER' } },
            }, required: ['title', 'time', 'endTime', 'repeat', 'date', 'weekdays'] } },
          }, required: ['name', 'tasks'],
        },
        maxOutputTokens: 4096,
      },
    }),
  });
  if (!geminiResponse.ok) {
    const errorText = await geminiResponse.text();
    console.error('Gemini draft request failed', geminiResponse.status, errorText.slice(0, 500));
    return Response.json({ error: 'Gemini could not create the draft. Try again in a moment.' }, { status: 502 });
  }

  try {
    const response = await geminiResponse.json() as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
    const json = response.candidates?.[0]?.content?.parts?.map(part => part.text ?? '').join('');
    if (!json) throw new Error('Gemini returned an empty draft.');
    const generated = JSON.parse(json) as { name?: unknown; tasks?: unknown };
    const items = Array.isArray(generated.tasks) ? generated.tasks : [];
    const tasks: Task[] = items.flatMap((value, index) => {
      if (!value || typeof value !== 'object') return [];
      const item = value as Record<string, unknown>;
      const title = typeof item.title === 'string' ? item.title.trim() : '';
      if (!title) return [];
      const time = typeof item.time === 'string' && timePattern.test(item.time) ? item.time : '09:00';
      const endTime = typeof item.endTime === 'string' && timePattern.test(item.endTime) ? item.endTime : addMinutes(time, 30);
      const repeat = item.repeat === 'daily' || item.repeat === 'weekly' ? item.repeat : 'once';
      const weekdays = Array.isArray(item.weekdays) ? item.weekdays.filter((day): day is number => Number.isInteger(day) && day >= 0 && day <= 6) : [];
      const duration = (minutes(endTime) - minutes(time) + 24 * 60) % (24 * 60) || 30;
      return [{ id: `ai-task-${Date.now()}-${index}`, title, time, endTime, duration, enabled: true,
        ...(typeof item.date === 'string' && /^20\d{2}-\d{2}-\d{2}$/.test(item.date) ? { date: item.date } : {}), repeat, weekdays }];
    });
    const draft: ScheduleDraft = { source, name: typeof generated.name === 'string' && generated.name.trim() ? generated.name.trim() : source === 'scan' ? 'Scanned timetable' : 'Voice schedule', sourceText: text, tasks };
    return Response.json({ draft });
  } catch {
    return Response.json({ error: 'Gemini returned a draft that could not be read. Please try again.' }, { status: 502 });
  }
}

function minutes(value: string) { const [hour, minute] = value.split(':').map(Number); return hour * 60 + minute; }
function addMinutes(value: string, amount: number) { const total = (minutes(value) + amount) % (24 * 60); return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`; }
