import { Link, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { ActionTile } from '../../components/ActionTile';
import { AppLogo } from '../../components/AppLogo';
import { ScreenScrollView } from '../../components/ScreenScrollView';
import { useSchedules } from '../../hooks/useSchedules';
import { useTodayTasks } from '../../hooks/useTodayTasks';
import { colors, radius } from '../../theme/tokens';

export default function Home() {
  const { schedules } = useSchedules();
  const { nextTask } = useTodayTasks(schedules);

  return (
    <ScreenScrollView style={styles.page}>
      <View style={styles.topBar}>
        <View style={styles.brand}>
          <AppLogo />
          <Text style={styles.eyebrow}>A LITTLE SPACE FOR YOUR DAY</Text>
        </View>
        <Link href={'/(tabs)/settings' as never} style={styles.menu} accessibilityLabel="Open settings">···</Link>
      </View>

      <Text style={styles.headline}>Make room for what matters.</Text>

      <View style={styles.statusCard}>
        {nextTask ? (
          <>
            <Text style={styles.statusLabel}>COMING UP NEXT · {nextTask.time}</Text>
            <Text style={styles.statusTitle}>{nextTask.title}</Text>
            <Text style={styles.statusMeta}>{nextTask.scheduleName} · {nextTask.duration} min</Text>
          </>
        ) : (
          <Text style={styles.emptyText}>Nothing scheduled soon. Start with a new schedule or brain dump.</Text>
        )}
      </View>

      <View style={styles.grid}>
        <ActionTile dark title="New Schedule" subtitle="Brain dump and organize your plans" icon="＋" onPress={() => router.push('/(tabs)/create' as never)} />
        <ActionTile accent title="Scan Timetable" subtitle="Use a paper plan as your brain dump" icon="▧" onPress={() => router.push('/scan-timetable' as never)} />
        <ActionTile title="Voice Note" subtitle="Record your plans and talk it out" icon="◉" onPress={() => router.push('/voice-note' as never)} />
        <ActionTile title="All Schedules" subtitle="See your plans" icon="☷" onPress={() => router.push('/(tabs)/schedules' as never)} />
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 22, paddingTop: 8, gap: 20 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { alignItems: 'flex-start', gap: 1 },
  eyebrow: { color: colors.muted, fontSize: 9, letterSpacing: 1.4, fontWeight: '700', marginLeft: 4, marginTop: -4 },
  menu: { color: colors.text, fontSize: 30, lineHeight: 32, paddingHorizontal: 12, backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: radius.pill, overflow: 'hidden' },
  headline: { color: colors.text, fontSize: 32, lineHeight: 38, letterSpacing: -0.8, fontWeight: '800', maxWidth: 330, marginTop: 3 },
  statusCard: { minHeight: 116, justifyContent: 'center', gap: 7, padding: 19, borderColor: colors.primary, borderWidth: 1.5, borderStyle: 'dashed', borderRadius: radius.lg, backgroundColor: colors.primary },
  statusLabel: { color: '#fff0eb', fontSize: 11, fontWeight: '800', letterSpacing: 0.7 },
  statusTitle: { color: colors.white, fontSize: 19, fontWeight: '800' },
  statusMeta: { color: '#fff0eb', fontSize: 13 },
  emptyText: { color: colors.white, fontSize: 15, lineHeight: 22, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
});
