import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors } from '../theme/tokens';
export default function Layout(){return <SafeAreaProvider><StatusBar style="dark"/><Stack screenOptions={{headerShown:false,contentStyle:{backgroundColor:colors.background}}}><Stack.Screen name="(tabs)"/><Stack.Screen name="voice-note" options={{presentation:'modal'}}/><Stack.Screen name="scan-timetable" options={{presentation:'modal'}}/></Stack></SafeAreaProvider>;}
