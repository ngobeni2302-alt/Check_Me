import { StyleSheet, Text } from 'react-native';
import { ScreenScrollView } from '../../components/ScreenScrollView';
import { useSettings } from '../../hooks/useSettings';
import { Card, Header, Row, Toggle } from '../../components/ui';
import { colors } from '../../theme/tokens';
import { APP_NAME } from '../../config/app';
export default function Settings(){const {settings,update}=useSettings();const item=(label:string,value:string)=><Row key={label}><Text style={s.text}>{label}</Text><Text style={s.value}>{value}</Text></Row>;return <ScreenScrollView style={s.page}><Header subtitle="Make it work for you" title="Settings"/><Card><Row><Text style={s.text}>Reminders</Text><Toggle value={settings.reminders} onChange={v=>update({reminders:v})}/></Row>{item('Default reminder offset',`${settings.reminderOffset} min before`)}{item('Still Doing snooze',`${settings.snoozeMinutes} min`)}{item('Default task duration',`${settings.defaultDuration} min`)}{item('Notification sound',settings.sound)}{item('Timezone',settings.timezone)}</Card><Card><Text style={s.label}>Device & sync</Text>{item('Device ID','Local device')}{item('Supabase sync','Not connected')}{item('App version','1.0.0')}<Text style={s.note}>{APP_NAME} stores your schedules on this device for now.</Text></Card></ScreenScrollView>}
const s=StyleSheet.create({page:{padding:22,gap:14},text:{fontSize:14,color:colors.text},value:{fontSize:13,color:colors.muted},label:{fontSize:16,fontWeight:'800',color:colors.text},note:{fontSize:12,color:colors.muted,marginTop:5}});
