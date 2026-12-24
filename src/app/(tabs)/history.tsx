import { StyleSheet, Text } from 'react-native';
import { ScreenScrollView } from '../../components/ScreenScrollView';
import { useSchedules } from '../../hooks/useSchedules';
import { useHistory } from '../../hooks/useHistory';
import { Card, Header, Progress, Row } from '../../components/ui';
import { colors } from '../../theme/tokens';
export default function History(){const {schedules}=useSchedules();const {tasks,completed}=useHistory(schedules);return <ScreenScrollView style={s.page}><Header subtitle="Small steps add up" title="Your history"/><Card><Text style={s.heading}>This week</Text><Progress value={64}/><Text style={s.meta}>{completed} tasks completed this week</Text></Card><Text style={s.heading}>Recent completions</Text><Card><Text style={s.date}>Today</Text>{tasks.map(task=><Row key={task.id}><Text style={s.task}>{task.title}</Text><Text style={s.meta}>{task.time}</Text></Row>)}</Card></ScreenScrollView>}
const s=StyleSheet.create({page:{padding:22,gap:14},heading:{fontSize:20,fontWeight:'800',color:colors.text},meta:{fontSize:13,color:colors.muted},date:{fontWeight:'700',color:colors.primary},task:{fontSize:15,color:colors.text,paddingVertical:8}});
