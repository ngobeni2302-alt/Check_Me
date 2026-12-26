import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ScreenScrollView } from '../../components/ScreenScrollView';
import { useSchedules } from '../../hooks/useSchedules';
import { Card, Header, Row, Toggle } from '../../components/ui';
import { colors, radius } from '../../theme/tokens';
import { weekdayNames } from '../../utils/schedule';

const filters = ['All', 'Today', 'Upcoming', 'Completed'] as const;
export default function Schedules() {
  const { schedules, save } = useSchedules();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<(typeof filters)[number]>('Today');
  const list = useMemo(() => schedules.filter(item => item.name.toLowerCase().includes(query.toLowerCase()) && (filter !== 'Completed' || !item.active) && (filter !== 'Upcoming' || item.active)), [schedules, query, filter]);
  return <ScreenScrollView style={s.page}>
    <Header subtitle="Manage your plans and routines." title="Schedules" />
    <Pressable style={s.newButton}><Text style={s.newText}>＋ New schedule</Text></Pressable>
    <View style={s.filters}>{filters.map(item => <Pressable key={item} onPress={() => setFilter(item)} style={[s.filter, filter === item && s.selected]}><Text style={[s.filterText, filter === item && s.selectedText]}>{item}</Text></Pressable>)}</View>
    <Text style={s.section}>{filter === 'Today' ? "TODAY'S SCHEDULES" : `${filter.toUpperCase()} SCHEDULES`}</Text>
    <TextInput value={query} onChangeText={setQuery} placeholder="Search schedules" placeholderTextColor={colors.muted} style={s.input}/>
    {list.length ? list.map(item => <Card key={item.id} style={s.card}><Row><Text style={s.name}>{item.name}</Text><Toggle value={item.active} onChange={v => void save({ ...item, active: v })}/></Row><Text style={s.meta}>{item.tasks.length} tasks · {item.weekdays.map(d => weekdayNames[d]).join(' ')}</Text>{item.tasks.map(task => <View key={task.id} style={s.task}><View style={s.checkbox}/><View style={s.taskCopy}><Text style={s.taskName}>{task.title}</Text><Text style={s.time}>◷  {task.time} · {task.duration} min</Text></View></View>)}</Card>) : <Card><Text style={s.meta}>No schedules here yet.</Text></Card>}
  </ScreenScrollView>;
}
const s = StyleSheet.create({ page:{padding:22,gap:16}, filters:{flexDirection:'row',gap:8,flexWrap:'wrap',marginTop:4}, filter:{borderWidth:1,borderColor:colors.border,borderRadius:radius.pill,paddingHorizontal:15,paddingVertical:9}, selected:{backgroundColor:colors.primary,borderColor:colors.primary},filterText:{fontSize:14,color:colors.text,fontWeight:'600'},selectedText:{color:colors.white},section:{fontSize:13,letterSpacing:1.1,fontWeight:'800',color:colors.muted,marginTop:12},input:{backgroundColor:colors.surface,borderColor:colors.border,borderWidth:1,borderRadius:radius.md,padding:13,fontSize:15,color:colors.text},card:{padding:18,gap:12},name:{fontSize:19,fontWeight:'800',color:colors.text,flex:1},meta:{fontSize:13,color:colors.muted},task:{flexDirection:'row',gap:12,alignItems:'flex-start',paddingTop:6},checkbox:{width:19,height:19,borderWidth:2,borderColor:'#cbb8ae',borderRadius:6,marginTop:2},taskCopy:{gap:8,flex:1},taskName:{fontSize:16,fontWeight:'700',color:colors.text},time:{alignSelf:'flex-start',backgroundColor:colors.pill,color:colors.muted,paddingHorizontal:10,paddingVertical:5,borderRadius:14,overflow:'hidden',fontSize:13},newButton:{alignSelf:'flex-start',backgroundColor:colors.primary,paddingHorizontal:17,paddingVertical:12,borderRadius:radius.md},newText:{color:colors.white,fontSize:15,fontWeight:'800'}});
