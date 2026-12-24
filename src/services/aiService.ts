export type DraftInput = { text?: string; audioUri?: string; imageUri?: string };
export const aiService = { async createDraft(_input: DraftInput) { throw new Error('AI drafting is not configured.'); } };
