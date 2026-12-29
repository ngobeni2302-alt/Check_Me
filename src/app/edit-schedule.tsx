import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput } from 'react-native';
import { Button, Card, Header } from '../components/ui';
import { ScreenScrollView } from '../components/ScreenScrollView';
import { scheduleService } from '../services/scheduleService';
import { colors, radius } from '../theme/tokens';
import type { Schedule } from '../types';

export default function EditSchedule() {
  const { scheduleId } = useLocalSearchParams<{ scheduleId?: string }>();
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void scheduleService.list().then(items => {
      const found = items.find(item => item.id === scheduleId) ?? null;
      if (active) { setSchedule(found); setName(found?.name ?? ''); setLoading(false); }
    });
    return () => { active = false; };
  }, [scheduleId]);

  const save = async () => {
    const cleanName = name.trim();
    if (!cleanName) { setError('Enter a schedule name.'); return; }
    if (!schedule) { setError('This schedule could not be found.'); return; }
    await scheduleService.save({ ...schedule, name: cleanName });
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/schedules' as never);
  };

  return <ScreenScrollView style={s.page}>
    <Header title="Edit schedule" subtitle="Change the name of this schedule folder." />
    <Card style={s.card}>
      {loading ? <Text style={s.note}>Loading schedule…</Text> : schedule ? <>
        <Text style={s.label}>SCHEDULE NAME</Text>
        <TextInput value={name} onChangeText={value => { setName(value); setError(''); }} placeholder="For example, School" placeholderTextColor={colors.muted} style={s.input} returnKeyType="done" onSubmitEditing={() => void save()} />
        {error ? <Text style={s.error}>{error}</Text> : null}
        <Button title="Save changes" onPress={() => void save()} />
      </> : <><Text style={s.note}>This schedule is no longer available.</Text><Button title="Back to schedules" onPress={() => router.replace('/(tabs)/schedules' as never)} /></>}
    </Card>
  </ScreenScrollView>;
}

const s = StyleSheet.create({
  page: { padding: 22, gap: 12 },
  card: { padding: 18, gap: 12 },
  label: { color: colors.muted, fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  input: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 14, color: colors.text, fontSize: 16 },
  error: { color: '#b3261e', fontSize: 13 },
  note: { color: colors.muted, fontSize: 14, lineHeight: 20 },
});
