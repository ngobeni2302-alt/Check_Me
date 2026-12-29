import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, Header } from '../components/ui';
import { draftService } from '../services/draftService';
import { aiService } from '../services/aiService';
import { colors, radius } from '../theme/tokens';

export default function VoiceNote() {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState('');
  const [drafting, setDrafting] = useState(false);

  useSpeechRecognitionEvent('start', () => { setListening(true); setError(''); });
  useSpeechRecognitionEvent('end', () => setListening(false));
  useSpeechRecognitionEvent('result', event => {
    const recognized = event.results[0]?.transcript?.trim();
    if (recognized) setTranscript(recognized);
  });
  useSpeechRecognitionEvent('error', event => {
    setListening(false);
    setError(event.error === 'no-speech' ? 'I didn’t catch anything. Try again and speak clearly.' : event.message || 'Speech recognition stopped. Please try again.');
  });

  const startListening = async () => {
    setError('');
    setTranscript('');
    try {
      const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!permission.granted) { setError('Allow microphone and speech recognition access to use Voice Note.'); return; }
      ExpoSpeechRecognitionModule.start({ lang: 'en-ZA', interimResults: true, continuous: true });
    } catch {
      setError('Speech recognition is unavailable on this device. Try using the development build.');
    }
  };

  const reviewDraft = async () => {
    if (!transcript.trim()) { setError('Record a voice note before reviewing a draft.'); return; }
    setDrafting(true);
    setError('');
    try {
      draftService.set(await aiService.createDraft({ text: transcript, source: 'voice' }));
      router.push('/review-draft' as never);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Gemini could not create a draft. Please try again.');
    } finally {
      setDrafting(false);
    }
  };

  return <SafeAreaView edges={['top', 'bottom']} style={s.page}>
    <Header subtitle="Say your schedule naturally. We’ll turn it into a draft you can edit." title="Voice note" />
    <Card style={s.card}>
      <Text style={s.mic}>{listening ? '◉' : '○'}</Text>
      <Text style={s.status}>{listening ? 'Listening…' : transcript ? 'Voice note captured' : 'Ready when you are'}</Text>
      <Text style={s.hint}>For example: “Study maths every Monday at 4 pm.”</Text>
      <ScrollView style={s.transcriptBox} contentContainerStyle={s.transcriptContent}>
        <Text style={transcript ? s.transcript : s.placeholder}>{transcript || 'Your words will appear here.'}</Text>
      </ScrollView>
      {error ? <Text style={s.error}>{error}</Text> : null}
      <Pressable style={[s.button, listening && s.stopButton]} onPress={() => listening ? ExpoSpeechRecognitionModule.stop() : void startListening()}>
        <Text style={s.buttonText}>{listening ? 'Stop listening' : transcript ? 'Record again' : 'Start listening'}</Text>
      </Pressable>
    </Card>
    {transcript && !listening ? <Pressable disabled={drafting} style={[s.createButton, drafting && s.disabled]} onPress={() => void reviewDraft()}><Text style={s.createText}>{drafting ? 'Creating draft…' : 'Review schedule draft'}</Text></Pressable> : null}
  </SafeAreaView>;
}

const s = StyleSheet.create({
  page: { flex: 1, padding: 22, gap: 14, backgroundColor: colors.background },
  card: { flex: 1, alignItems: 'center', padding: 20, gap: 12 },
  mic: { color: colors.primary, fontSize: 52, lineHeight: 60 },
  status: { color: colors.text, fontSize: 18, fontWeight: '800', textAlign: 'center' },
  hint: { color: colors.muted, fontSize: 13, textAlign: 'center', lineHeight: 19 },
  transcriptBox: { alignSelf: 'stretch', flex: 1, minHeight: 140, borderRadius: radius.md, backgroundColor: colors.pill, marginTop: 8 },
  transcriptContent: { padding: 14 },
  transcript: { color: colors.text, fontSize: 15, lineHeight: 22 },
  placeholder: { color: colors.muted, fontSize: 14, lineHeight: 21 },
  error: { color: '#b3261e', fontSize: 13, lineHeight: 18, alignSelf: 'stretch' },
  button: { backgroundColor: colors.primary, borderRadius: radius.pill, paddingVertical: 15, paddingHorizontal: 22, alignSelf: 'stretch', alignItems: 'center' },
  stopButton: { backgroundColor: colors.dark },
  buttonText: { color: colors.white, fontSize: 15, fontWeight: '800' },
  createButton: { backgroundColor: colors.dark, borderRadius: radius.pill, padding: 15, alignItems: 'center' },
  createText: { color: colors.white, fontWeight: '800', fontSize: 15 },
  disabled: { opacity: 0.55 },
});
