import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colors } from '../theme/tokens';
export default function Layout(){return <><StatusBar style="dark"/><Stack screenOptions={{headerShown:false,contentStyle:{backgroundColor:colors.background}}}><Stack.Screen name="(tabs)"/><Stack.Screen name="voice-note" options={{presentation:'modal'}}/><Stack.Screen name="scan-timetable" options={{presentation:'modal'}}/></Stack></>;}
