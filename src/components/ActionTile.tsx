import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme/tokens';

type ActionTileProps = { title: string; subtitle: string; icon: string; dark?: boolean; accent?: boolean; onPress: () => void };

export function ActionTile({ title, subtitle, icon, dark = false, accent = false, onPress }: ActionTileProps) {
  return (
    <Pressable onPress={onPress} style={[styles.tile, dark && styles.dark, accent && styles.accent]}>
      <View style={styles.topLine}>
        <Text style={[styles.icon, accent && styles.accentIcon]}>{icon}</Text>
        <Text style={[styles.arrow, (dark || accent) && styles.lightText]}>↗</Text>
      </View>
      <View style={styles.copy}>
        <Text style={[styles.title, (dark || accent) && styles.lightText]}>{title}</Text>
        <Text style={[styles.subtitle, dark && styles.lightSub, accent && styles.accentSub]}>{subtitle}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: { width: '48%', minHeight: 156, justifyContent: 'space-between', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: spacing.lg },
  dark: { backgroundColor: colors.dark, borderColor: colors.dark },
  accent: { backgroundColor: colors.primary, borderColor: colors.primary },
  topLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  icon: { fontSize: 25, color: colors.primary, fontWeight: '700' },
  accentIcon: { color: colors.white },
  arrow: { color: colors.muted, fontSize: 20 },
  copy: { gap: 6 },
  title: { color: colors.text, fontSize: 16, fontWeight: '800' },
  subtitle: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  lightText: { color: colors.white },
  lightSub: { color: '#d2c8be' },
  accentSub: { color: '#fff0eb' },
});
