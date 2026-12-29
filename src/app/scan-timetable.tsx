import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Header } from '../components/ui';
import { draftService } from '../services/draftService';
import { aiService } from '../services/aiService';
import { recognizeTimetable } from '../services/ocr';
import { colors, radius } from '../theme/tokens';

export default function ScanTimetable() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const processPhoto = async (uri: string) => {
    setImageUri(uri);
    setBusy(true);
    setError('');
    try {
      const text = await recognizeTimetable(uri);
      if (!text.trim()) throw new Error('No timetable text was found. Try a clear, well-lit photo.');
      draftService.set(await aiService.createDraft({ text, source: 'scan' }));
      router.push('/review-draft' as never);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not read that photo. Try another image.');
    } finally {
      setBusy(false);
    }
  };

  const choosePhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.9 });
    if (!result.canceled && result.assets[0]) await processPhoto(result.assets[0].uri);
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) { setError('Allow camera access to take a timetable photo.'); return; }
    const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.9 });
    if (!result.canceled && result.assets[0]) await processPhoto(result.assets[0].uri);
  };

  return <SafeAreaView edges={['top', 'bottom']} style={s.page}>
    <Header subtitle="Choose or take a timetable photo. We’ll read it and prepare a draft for you to review." title="Scan timetable" />
    <View style={s.preview}>
      {imageUri ? <Image source={{ uri: imageUri }} style={s.image} resizeMode="contain" /> : <><Text style={s.icon}>▧</Text><Text style={s.previewTitle}>Your timetable photo</Text><Text style={s.hint}>Use a clear image where the times and task names can be read.</Text></>}
    </View>
    {error ? <Text style={s.error}>{error}</Text> : null}
    <Pressable disabled={busy} style={[s.button, busy && s.disabled]} onPress={() => void choosePhoto()}><Text style={s.buttonText}>{busy ? 'Reading timetable…' : 'Choose a photo'}</Text></Pressable>
    <Pressable disabled={busy} style={[s.secondaryButton, busy && s.disabled]} onPress={() => void takePhoto()}><Text style={s.secondaryText}>Take a photo</Text></Pressable>
  </SafeAreaView>;
}

const s = StyleSheet.create({
  page: { flex: 1, padding: 22, gap: 14, backgroundColor: colors.background },
  preview: { minHeight: 260, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 16, overflow: 'hidden' },
  image: { width: '100%', height: 280 },
  icon: { fontSize: 46, color: colors.primary },
  previewTitle: { color: colors.text, fontSize: 17, fontWeight: '800' },
  hint: { color: colors.muted, fontSize: 13, textAlign: 'center', lineHeight: 19 },
  button: { backgroundColor: colors.primary, borderRadius: radius.pill, padding: 15, alignItems: 'center' },
  secondaryButton: { backgroundColor: colors.pill, borderRadius: radius.pill, padding: 15, alignItems: 'center' },
  buttonText: { color: colors.white, fontWeight: '800', fontSize: 15 },
  secondaryText: { color: colors.text, fontWeight: '800', fontSize: 15 },
  disabled: { opacity: 0.55 },
  error: { color: '#b3261e', fontSize: 13, lineHeight: 18 },
});
