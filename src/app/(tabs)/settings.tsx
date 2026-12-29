import { StyleSheet, Text, View } from 'react-native';
import { Card, Header, Toggle } from '../../components/ui';
import { ScreenScrollView } from '../../components/ScreenScrollView';
import { useSettings } from '../../hooks/useSettings';
import { colors } from '../../theme/tokens';

function SettingRow({title,description,action}: {title:string;description:string;action?:React.ReactNode}) { return <View style={s.row}><View style={s.copy}><Text style={s.title}>{title}</Text><Text style={s.description}>{description}</Text></View>{action}</View>; }
export default function Settings() {
  const { settings, update } = useSettings();
  return <ScreenScrollView style={s.page}>
    <Header title="Settings" />
    <Card style={s.card}><Text style={s.label}>NOTIFICATIONS</Text><SettingRow title="Notifications" description="Receive daily summaries and reminders" action={<Toggle value={settings.reminders} onChange={enabled => update({ reminders: enabled })}/>}/></Card>
    <Card style={s.card}><Text style={s.label}>ACCOUNT & DATA</Text><SettingRow title="Account & data" description="Manage profile and storage" action={<Text style={s.chevron}>›</Text>}/></Card>
    <Card style={s.card}><Text style={s.label}>ABOUT</Text><SettingRow title="About Check Me" description="Version 1.2.0" action={<Text style={s.chevron}>›</Text>}/></Card>
  </ScreenScrollView>;
}
const s = StyleSheet.create({page:{paddingHorizontal:22,paddingTop:0,gap:15},card:{padding:17,gap:18},label:{fontSize:13,letterSpacing:1,fontWeight:'800',color:colors.muted},row:{flexDirection:'row',alignItems:'center',gap:14},copy:{flex:1,gap:3},title:{color:colors.text,fontSize:16,fontWeight:'800'},description:{color:colors.muted,fontSize:13,lineHeight:18},chevron:{color:'#b9a9a0',fontSize:28}});
