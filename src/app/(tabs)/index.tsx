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
  const { tasks, nextTask } = useTodayTasks(schedules);
  return <ScreenScrollView style={s.page}>
    <View style={s.topBar}><View style={s.brand}><AppLogo/><Text style={s.eyebrow}>A LITTLE SPACE FOR YOUR DAY</Text></View><Link href={'/(tabs)/settings' as never} style={s.menu} accessibilityLabel="Open settings">···</Link></View>
    <Text style={s.date}>{new Date().toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'}).toUpperCase()}</Text>
    <Text style={s.headline}>Make room for what matters<Text style={s.dot}>.</Text></Text>
    <Text style={s.subtitle}>A calmer way to plan your day.</Text>
    <View style={s.today}><View style={s.todayHeader}><Text style={s.label}>UP NEXT</Text><Text style={s.count}>{tasks.length} tasks today</Text></View>{nextTask ? <><Text style={s.task}>{nextTask.title}</Text><Text style={s.meta}>{nextTask.time} · {nextTask.scheduleName}</Text></> : <Text style={s.meta}>Nothing scheduled soon. Enjoy the breathing room.</Text>}</View>
    <Text style={s.section}>QUICK ACCESS</Text>
    <View style={s.grid}><ActionTile dark title="New Schedule" subtitle="Brain dump and organize your plans" icon="＋" onPress={() => router.push('/(tabs)/create' as never)}/><ActionTile accent title="Scan Timetable" subtitle="Extract dates from a photo" icon="▧" onPress={() => router.push('/scan-timetable' as never)}/><ActionTile title="Voice Note" subtitle="Talk freely, sort it out later" icon="◉" onPress={() => router.push('/voice-note' as never)}/><ActionTile title="All Schedules" subtitle="See your plans and routines" icon="☷" onPress={() => router.push('/(tabs)/schedules' as never)}/></View>
  </ScreenScrollView>;
}
const s=StyleSheet.create({page:{paddingHorizontal:22,paddingTop:8,gap:15},topBar:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},brand:{alignItems:'flex-start',gap:1},eyebrow:{color:colors.muted,fontSize:9,letterSpacing:1.4,fontWeight:'700',marginLeft:4,marginTop:-4},menu:{color:colors.text,fontSize:30,lineHeight:32,paddingHorizontal:12,backgroundColor:colors.surface,borderColor:colors.border,borderWidth:1,borderRadius:radius.pill,overflow:'hidden'},date:{color:colors.muted,fontSize:12,letterSpacing:1.2,fontWeight:'800',marginTop:7},headline:{color:colors.text,fontSize:34,lineHeight:40,letterSpacing:-1.2,fontWeight:'900',maxWidth:350},dot:{color:colors.primary},subtitle:{color:colors.muted,fontSize:16,marginTop:-8},today:{backgroundColor:colors.surface,borderColor:colors.border,borderWidth:1,borderRadius:radius.lg,padding:18,gap:8,marginTop:6},todayHeader:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},label:{color:colors.primary,fontSize:12,fontWeight:'800',letterSpacing:1},count:{color:colors.primary,fontSize:13,fontWeight:'700'},task:{fontSize:19,fontWeight:'800',color:colors.text},meta:{fontSize:14,color:colors.muted,lineHeight:20},section:{fontSize:13,letterSpacing:1.1,fontWeight:'800',color:colors.muted,marginTop:5},grid:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',rowGap:12}});
