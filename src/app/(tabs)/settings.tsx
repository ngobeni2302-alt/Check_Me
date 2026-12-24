import { StyleSheet, Text } from 'react-native';
import { Card, Header, Row, Toggle } from '../../components/ui';
import { ScreenScrollView } from '../../components/ScreenScrollView';
import { useSettings } from '../../hooks/useSettings';
import { colors } from '../../theme/tokens';

export default function Settings() {
  const { settings, update } = useSettings();

  return (
    <ScreenScrollView style={styles.page}>
      <Header title="Settings" />
      <Card style={styles.card}>
        <Row>
          <Text style={styles.label}>Enable notifications</Text>
          <Toggle value={settings.reminders} onChange={enabled => update({ reminders: enabled })} />
        </Row>
      </Card>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 22, paddingTop: 12 },
  card: { paddingVertical: 18 },
  label: { color: colors.text, fontSize: 16, fontWeight: '700' },
});
