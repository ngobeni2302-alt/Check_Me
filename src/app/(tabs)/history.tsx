import { useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { ScreenScrollView } from '../../components/ScreenScrollView';
import { useSchedules } from '../../hooks/useSchedules';
import { useHistory } from '../../hooks/useHistory';
import { Card, Header, Progress } from '../../components/ui';
import { colors } from '../../theme/tokens';

export default function History() {
  const { schedules, refresh } = useSchedules();
  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));
  const { tasks, completed } = useHistory(schedules);
  const total = tasks.length || completed;
  const progress = total ? Math.round((completed / total) * 100) : 0;
  return <ScreenScrollView style={s.page}>
    <Header title="History" />
    <Text style={s.intro}>Your past schedules and completed days.</Text>
    <Card style={s.overview}><View style={s.overviewTop}><View><Text style={s.label}>WEEKLY OVERVIEW</Text><Text style={s.count}>{completed} tasks complete</Text></View><Text style={s.percent}>{progress}%</Text></View><Progress value={progress}/><Text style={s.note}>Consistency is key. Keep building productive days.</Text></Card>
    <Text style={s.section}>PAST DAYS</Text>
    <Card style={s.dayCard}><View style={s.dayHeader}><Text style={s.day}>Recent completions</Text><Text style={s.badge}>{completed} completed</Text></View>{tasks.length ? tasks.map(task => <View key={task.id} style={s.taskRow}><Text style={s.check}>✓</Text><Text style={s.task}>{task.title}</Text></View>) : <Text style={s.note}>Completed tasks will show up here.</Text>}</Card>
  </ScreenScrollView>;
}
const s = StyleSheet.create({page:{padding:22,paddingTop:0,gap:18},intro:{fontSize:13,color:colors.muted,marginTop:-16},overview:{padding:19,gap:15},overviewTop:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},label:{fontSize:12,letterSpacing:1,fontWeight:'800',color:colors.primary},count:{fontSize:18,fontWeight:'800',color:colors.text,marginTop:6},percent:{fontSize:28,fontWeight:'900',color:colors.primary},note:{fontSize:14,color:colors.muted,lineHeight:20},section:{fontSize:13,letterSpacing:1.1,fontWeight:'800',color:colors.muted,marginTop:4},dayCard:{padding:18,gap:13},dayHeader:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8,flexWrap:'wrap'},day:{fontSize:19,fontWeight:'800',color:colors.text},badge:{backgroundColor:colors.pill,color:colors.muted,paddingHorizontal:10,paddingVertical:6,borderRadius:18,overflow:'hidden',fontSize:13,fontWeight:'600'},taskRow:{flexDirection:'row',alignItems:'center',gap:10},check:{backgroundColor:colors.primary,color:colors.white,width:20,height:20,textAlign:'center',textAlignVertical:'center',borderRadius:6,overflow:'hidden',fontWeight:'800'},task:{fontSize:15,color:colors.muted,textDecorationLine:'line-through',flex:1}});
