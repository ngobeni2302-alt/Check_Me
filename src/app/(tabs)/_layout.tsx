import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/tokens';

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom, 10);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          height: 76 + bottom,
          paddingTop: 6,
          paddingBottom: bottom,
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '700', marginTop: 2 },
        tabBarIconStyle: { marginTop: 1 },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 25, lineHeight: 30 }}>⌂</Text> }} />
      <Tabs.Screen name="schedules" options={{ title: 'Schedules', tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 24, lineHeight: 30 }}>▤</Text> }} />
      <Tabs.Screen
        name="create"
        options={{
          title: 'Create',
          tabBarIcon: () => <Text style={{ backgroundColor: colors.primary, color: colors.white, fontSize: 27, width: 48, height: 48, lineHeight: 48, textAlign: 'center', borderRadius: 24, overflow: 'hidden' }}>＋</Text>,
        }}
      />
      <Tabs.Screen name="history" options={{ title: 'History', tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 24, lineHeight: 30 }}>◷</Text> }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 24, lineHeight: 30 }}>⚙</Text> }} />
    </Tabs>
  );
}
