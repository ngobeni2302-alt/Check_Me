import { recognizeText } from 'expo-ocr-kit';

export async function recognizeTimetable(uri: string) {
  const result = await recognizeText(uri);
  return result.text;
}
