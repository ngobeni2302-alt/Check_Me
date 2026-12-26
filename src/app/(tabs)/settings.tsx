import { StyleSheet, Text, View } from 'react-native';
import { Card, Header, Row, Toggle } from '../../components/ui';
import { ScreenScrollView } from '../../components/ScreenScrollView';
import { useSettings } from '../../hooks/useSettings';
import { colors } from '../../theme/tokens';

function SettingRow({icon,title,description,action}: {icon:string;title:string;description:string;action?:React.ReactNode}) { return <View style={s.row}><Text style={s.icon}>{icon}</Text><View style={s.copy}><Text style={s.title}>{title}</Text><Text style={s.description}>{description}</Text></View>{action}</View>; }
export default function Settings() {
  const { settings, update } = useSettings();
  return <ScreenScrollView style={s.page}>
    <Header subtitle="Preferences and offline sync." title="Settings" />
    <Card style={s.card}><Text style={s.label}>GENERAL</Text><SettingRow icon="♧" title="Notifications" description="Receive daily summaries and reminders" action={<Toggle value={settings.reminders} onChange={enabled => update({ reminders: enabled })}/>}/></Card>
    <Card style={s.card}><Text style={s.label}>SYNC & PREFERENCES</Text><SettingRow icon="⟳" title="Offline sync" description="Keep schedules available offline" action={<Text style={s.connected}>● Connected</Text>}/><View style={s.divider}/><SettingRow icon="♧" title="Default reminder sound" description="System default" action={<Text style={s.chevron}>›</Text>}/></Card>
    <Card style={s.card}><Text style={s.label}>ACCOUNT & DATA</Text><SettingRow icon="♙" title="Account & data" description="Manage profile and storage" action={<Text style={s.chevron}>›</Text>}/></Card>
    <Card style={s.card}><Text style={s.label}>ABOUT</Text><SettingRow icon="☆" title="About Soon." description="Version 1.2.0" action={<Text style={s.chevron}>›</Text>}/></Card>
  </ScreenScrollView>;
}
const s = StyleSheet.create({page:{paddingHorizontal:22,paddingTop:12,gap:15},card:{padding:17,gap:18},label:{fontSize:13,letterSpacing:1,fontWeight:'800',color:colors.muted},row:{flexDirection:'row',alignItems:'center',gap:14},icon:{width:32,textAlign:'center',fontSize:26,color:colors.text},copy:{flex:1,gap:3},title:{color:colors.text,fontSize:16,fontWeight:'800'},description:{color:colors.muted,fontSize:13,lineHeight:18},connected:{color:colors.primary,backgroundColor:colors.pill,paddingVertical:7,paddingHorizontal:10,borderRadius:20,overflow:'hidden',fontWeight:'700',fontSize:12},chevron:{color:'#b9a9a0',fontSize:28},divider:{height:1,backgroundColor:colors.border,marginVertical:1}});
