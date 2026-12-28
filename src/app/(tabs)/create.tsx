import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput } from 'react-native';
import { ScreenScrollView } from '../../components/ScreenScrollView';
import { Button, Card, Header } from '../../components/ui';
import { colors, radius } from '../../theme/tokens';

export default function CreateSchedule() {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const continueToTask = () => {
    const cleanName = name.trim();
    if (!cleanName) { setError('Give this schedule a name first.'); return; }
    router.push({ pathname: '/task', params: { scheduleName: cleanName } } as never);
  };

  return <ScreenScrollView style={s.page}>
    <Header title="Create schedule" subtitle="Name your schedule first, then add its first task." />
    <Card style={s.card}>
      <Text style={s.label}>SCHEDULE NAME</Text>
      <TextInput value={name} onChangeText={value => { setName(value); setError(''); }} placeholder="For example, School" placeholderTextColor={colors.muted} style={s.input} returnKeyType="done" onSubmitEditing={continueToTask} />
      {error ? <Text style={s.error}>{error}</Text> : null}
      <Button title="Continue to task" onPress={continueToTask} />
    </Card>
  </ScreenScrollView>;
}

const s = StyleSheet.create({
  page: { padding: 22, gap: 12 },
  card: { padding: 18, gap: 12 },
  label: { color: colors.muted, fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  input: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 14, color: colors.text, fontSize: 16 },
  error: { color: '#b3261e', fontSize: 13 },
});
