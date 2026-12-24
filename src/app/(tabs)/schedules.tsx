import { useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { ScreenScrollView } from '../../components/ScreenScrollView';
import { useSchedules } from '../../hooks/useSchedules';
import { Card, Header, Row, Toggle } from '../../components/ui';
import { colors, radius } from '../../theme/tokens';
import { weekdayNames } from '../../utils/schedule';
export default function Schedules(){const {schedules,save}=useSchedules();const [query,setQuery]=useState('');const list=useMemo(()=>schedules.filter(s=>s.name.toLowerCase().includes(query.toLowerCase())),[schedules,query]);return <ScreenScrollView style={s.page}><Header subtitle="Your routines, all in one place" title="Schedules"/><TextInput value={query} onChangeText={setQuery} placeholder="Search schedules" placeholderTextColor={colors.muted} style={s.input}/>{list.map(item=><Card key={item.id}><Row><Text style={s.name}>{item.name}</Text><Toggle value={item.active} onChange={v=>void save({...item,active:v})}/></Row><Text style={s.meta}>{item.tasks.length} tasks · {item.weekdays.map(d=>weekdayNames[d]).join(' ')}</Text><Text style={s.chip}>Next run · {item.tasks[0]?.time ?? 'No tasks'}</Text></Card>)}</ScreenScrollView>}
const s=StyleSheet.create({page:{padding:22,gap:13,paddingBottom:30},input:{backgroundColor:colors.surface,borderColor:colors.border,borderWidth:1,borderRadius:radius.md,padding:14,fontSize:15,color:colors.text,marginBottom:3},name:{fontSize:17,fontWeight:'700',color:colors.text,flex:1},meta:{fontSize:13,color:colors.muted},chip:{alignSelf:'flex-start',backgroundColor:colors.pill,color:colors.text,paddingHorizontal:11,paddingVertical:6,borderRadius:18,overflow:'hidden',fontSize:12,fontWeight:'600'}});
