import type { DraftInput, ScheduleDraft } from '../types/draft';
import { API_ORIGIN } from '../config/app';
import { getSupabaseUserId, supabase } from './supabaseClient';

export const aiService = {
  async createDraft(input: DraftInput): Promise<ScheduleDraft> {
    if (!input.text?.trim()) throw new Error('Add some text before creating a draft.');
    await getSupabaseUserId();
    const { data: { session }, error: sessionError } = await supabase!.auth.getSession();
    if (sessionError || !session?.access_token) throw new Error('Could not authenticate the AI request.');

    const response = await fetch(`${API_ORIGIN}/api/draft`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify({ text: input.text, source: input.source }),
    });
    const result = await response.json() as { draft?: ScheduleDraft; error?: string };
    if (!response.ok || !result.draft) throw new Error(result.error ?? 'Gemini could not create a schedule draft.');
    return result.draft;
  },
};
